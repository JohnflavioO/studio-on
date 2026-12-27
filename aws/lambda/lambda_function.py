import base64
import json
import os
import re
import unicodedata
import uuid
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from decimal import Decimal

import boto3
from boto3.dynamodb.conditions import Key

dynamodb = boto3.resource("dynamodb")
TABLES = {
    "proposals": "studio-on-propostas",
    "receipts": "studio-on-recibos",
    "client-sites": "studio-on-sites",
    "clients": "studio-on-clientes",
}
API_KEY = os.environ.get("STUDIO_ON_API_KEY", "")

# Login do painel (Amazon Cognito). Os dois valores são públicos: o site usa os mesmos no navegador.
COGNITO_POOL_ID = os.environ.get("COGNITO_POOL_ID", "us-east-2_ekkUxz8bF")
COGNITO_CLIENT_ID = os.environ.get("COGNITO_CLIENT_ID", "4tub35ufv22ndta3i21di81hqi")
COGNITO_URL = f"https://cognito-idp.{COGNITO_POOL_ID.split('_')[0]}.amazonaws.com"

# A x-api-key vai no código do site, então não protege nada sozinha: toda rota exige alguém
# logado no painel. As exceções são /public-proposal (uma proposta pelo link, e a contagem de
# visitas dela) e a leitura de /site-settings.
# Propostas, recibos e fichas de clientes ainda são separados por empresa: cada um só vê e mexe nos da sua.
COMPANY_SCOPED = {"proposals", "receipts", "clients"}

# Campos que a página pública da proposta mostra. Nada além disso sai sem login.
PUBLIC_PROPOSAL_FIELDS = (
    "id", "slug", "client_name", "service_type", "short_summary", "project_objective",
    "detailed_description", "additional_notes", "observations", "project_images", "items",
    "setup_fee", "monthly_fee", "stripe_link", "whatsapp_link", "created_at",
)
LOGIN_CACHE_SECONDS = 300
_login_cache = {}

# Eventos que a página pública da proposta registra, e o contador de cada um.
PROPOSAL_EVENTS = {"view": "view_count", "click_whatsapp": "whatsapp_clicks", "click_stripe": "stripe_clicks"}

CONFIG_TABLE = "studio-on-config"
MONITOR_TABLE = "studio-on-monitor"
SITE_SETTINGS_FIELDS = ("header_scripts", "footer_scripts")

IMAGES_BUCKET = "studio-on-proposal-images"
IMAGES_REGION = "us-east-2"
IMAGE_MAX_BYTES = 10 * 1024 * 1024
IMAGE_TYPES = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif"}

# Atividade dos repositórios. O token (fine-grained, só leitura) fica apenas na variável de ambiente.
GITHUB_TOKEN = os.environ.get("GITHUB_TOKEN", "").strip()
GITHUB_OWNER = os.environ.get("GITHUB_OWNER", "JohnflavioO")
GITHUB_CACHE_SECONDS = 600
GITHUB_REFRESH_SECONDS = 60  # intervalo mínimo mesmo clicando em "Atualizar"
_github_cache = {}

CLIENT_STATUS = {"active", "paused", "ended"}

SITE_STAGES = {"active", "migration"}
SITE_STEPS = {"Infraestrutura", "Layout", "Conteúdo", "Links", "Domínio e Deploy"}
SITE_STEP_STATUS = {"feito", "andamento", "pendente"}


def _jsonable(value):
    if isinstance(value, Decimal):
        return float(value)
    if isinstance(value, dict):
        return {k: _jsonable(v) for k, v in value.items()}
    if isinstance(value, list):
        return [_jsonable(v) for v in value]
    return value


def _response(status, body=None):
    return {
        "statusCode": status,
        "headers": {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Headers": "x-api-key, content-type, authorization",
            "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
        },
        "body": json.dumps(body if body is not None else {}, ensure_ascii=False),
    }


def _json_body(event):
    """Corpo da requisição como dict (números em Decimal), ou None se não for um objeto JSON."""
    try:
        raw = event.get("body") or "{}"
        if event.get("isBase64Encoded"):
            raw = base64.b64decode(raw).decode("utf-8")
        body = json.loads(raw, parse_float=Decimal, parse_int=Decimal)
    except (ValueError, TypeError):
        return None
    return body if isinstance(body, dict) else None


def _now():
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


# --- Login do painel ---------------------------------------------------------


def _token_claims(token):
    """Lê o conteúdo do token SEM conferir a assinatura: sozinho não prova nada."""
    try:
        part = token.split(".")[1]
        claims = json.loads(base64.urlsafe_b64decode(part + "=" * (-len(part) % 4)))
        return claims if isinstance(claims, dict) else {}
    except (IndexError, ValueError):
        return {}


def _cognito_login(token, claims):
    """O Cognito confere assinatura, validade e revogação; aqui conferimos se o token é do nosso painel."""
    if claims.get("iss") != f"{COGNITO_URL}/{COGNITO_POOL_ID}" or claims.get("client_id") != COGNITO_CLIENT_ID or claims.get("token_use") != "access":
        return None
    req = urllib.request.Request(
        COGNITO_URL,
        data=json.dumps({"AccessToken": token}).encode("utf-8"),
        headers={
            "Content-Type": "application/x-amz-json-1.1",
            "X-Amz-Target": "AWSCognitoIdentityProviderService.GetUser",
        },
    )
    with urllib.request.urlopen(req, timeout=5) as resp:
        user = json.loads(resp.read().decode("utf-8"))
    attrs = {a["Name"]: a.get("Value") for a in user.get("UserAttributes", [])}
    return {"company_id": attrs.get("custom:company_id"), "email": attrs.get("email"), "name": attrs.get("name")}


def _login(headers):
    """Confere o token do painel. Devolve {"company_id": ...} de quem tem acesso, senão None."""
    auth = headers.get("authorization", "")
    if not auth.lower().startswith("bearer "):
        return None
    token = auth[7:].strip()
    if not token:
        return None
    now = datetime.now(timezone.utc).timestamp()
    cached = _login_cache.get(token)
    if cached and cached[0] > now:
        return cached[1]
    try:
        login = _cognito_login(token, _token_claims(token))
    except (urllib.error.URLError, ValueError, TimeoutError, OSError):
        return None
    if not login:
        return None
    if len(_login_cache) > 200:
        _login_cache.clear()
    _login_cache[token] = (now + LOGIN_CACHE_SECONDS, login)
    return login


# --- Proposta pública --------------------------------------------------------


def _scan(table):
    """Lê a tabela inteira (o DynamoDB devolve no máximo 1 MB por vez)."""
    page = table.scan()
    items = page.get("Items", [])
    while page.get("LastEvaluatedKey"):
        page = table.scan(ExclusiveStartKey=page["LastEvaluatedKey"])
        items.extend(page.get("Items", []))
    return items


def _proposal_by_slug(slug):
    """Uma única proposta, achada pelo endereço exato do link."""
    slug = unicodedata.normalize("NFC", slug) if isinstance(slug, str) else ""
    if slug:
        for item in _scan(dynamodb.Table(TABLES["proposals"])):
            if unicodedata.normalize("NFC", str(item.get("slug") or "")) == slug:
                return item
    return None


def _public_proposal(params):
    item = _proposal_by_slug(params.get("slug"))
    if not item:
        return _response(404, {"error": "proposta não encontrada"})
    return _response(200, _jsonable({k: item[k] for k in PUBLIC_PROPOSAL_FIELDS if k in item}))


def _public_proposal_event(body):
    """Conta visitas e cliques do cliente na própria proposta."""
    counter = PROPOSAL_EVENTS.get(str(body.get("type")))
    if not counter:
        return _response(400, {"error": "evento desconhecido"})
    item = _proposal_by_slug(body.get("slug"))
    if not item:
        return _response(404, {"error": "proposta não encontrada"})
    dynamodb.Table(TABLES["proposals"]).update_item(
        Key={"id": item["id"]},
        UpdateExpression="ADD #c :one SET #l = :now",
        ConditionExpression="attribute_exists(id)",
        ExpressionAttributeNames={"#c": counter, "#l": f"last_{counter}_at"},
        ExpressionAttributeValues={":one": 1, ":now": _now()},
    )
    return _response(200, {"ok": True})


# --- Configurações do site e imagens -----------------------------------------


def _site_settings(method, body=None):
    """Scripts que o site carrega. A leitura é pública porque o próprio site precisa deles."""
    table = dynamodb.Table(CONFIG_TABLE)
    if method == "GET":
        item = table.get_item(Key={"id": "site"}).get("Item") or {}
        return _response(200, {k: item.get(k) or "" for k in SITE_SETTINGS_FIELDS})
    item = table.get_item(Key={"id": "site"}).get("Item") or {"id": "site"}
    for key in SITE_SETTINGS_FIELDS:
        if key in body:
            if not isinstance(body[key], str) or len(body[key]) > 50_000:
                return _response(400, {"error": f"{key} inválido"})
            item[key] = body[key]
    item["updated_at"] = _now()
    table.put_item(Item=item)
    return _response(200, {k: item.get(k) or "" for k in SITE_SETTINGS_FIELDS})


def _image_upload(body):
    """Autoriza o navegador a enviar uma imagem direto ao S3, por 5 minutos."""
    content_type = body.get("content_type")
    ext = IMAGE_TYPES.get(content_type) if isinstance(content_type, str) else None
    if not ext:
        return _response(400, {"error": "envie uma imagem JPG, PNG, WebP ou GIF"})
    key = f"{uuid.uuid4().hex}.{ext}"
    host = f"{IMAGES_BUCKET}.s3.{IMAGES_REGION}.amazonaws.com"
    s3 = boto3.client("s3", region_name=IMAGES_REGION, endpoint_url=f"https://s3.{IMAGES_REGION}.amazonaws.com")
    post = s3.generate_presigned_post(
        IMAGES_BUCKET,
        key,
        Fields={"Content-Type": content_type},
        Conditions=[{"Content-Type": content_type}, ["content-length-range", 1, IMAGE_MAX_BYTES]],
        ExpiresIn=300,
    )
    return _response(200, {"url": f"https://{host}/", "fields": post["fields"], "public_url": f"https://{host}/{key}"})


# --- GitHub ------------------------------------------------------------------


def _github_get(path):
    req = urllib.request.Request(
        f"https://api.github.com{path}",
        headers={
            "Accept": "application/vnd.github+json",
            "Authorization": f"Bearer {GITHUB_TOKEN}",
            "User-Agent": "studio-on-api",
        },
    )
    with urllib.request.urlopen(req, timeout=6) as resp:
        return json.loads(resp.read().decode("utf-8"))


def _github_activity(params):
    """Commits, PRs abertos e última execução de um repositório da Studio On, com cache em memória."""
    repo = params.get("repo") or ""
    if not re.fullmatch(re.escape(GITHUB_OWNER) + r"/[A-Za-z0-9_-][A-Za-z0-9._-]{0,99}", repo, re.IGNORECASE):
        return _response(400, {"error": "repositório não permitido"})
    if not GITHUB_TOKEN:
        return _response(503, {"error": "GITHUB_TOKEN não configurado"})

    key = repo.lower()
    now = datetime.now(timezone.utc).timestamp()
    cached = _github_cache.get(key)
    max_age = GITHUB_REFRESH_SECONDS if params.get("refresh") == "1" else GITHUB_CACHE_SECONDS
    if cached and now - cached["fetched_at"] < max_age:
        return _response(200, cached)

    paths = ("commits?per_page=30", "pulls?state=open&per_page=50", "actions/runs?per_page=1")
    try:
        with ThreadPoolExecutor(max_workers=3) as pool:
            commits, pulls, runs = pool.map(lambda p: _github_get(f"/repos/{repo}/{p}"), paths)
    except (urllib.error.URLError, ValueError, OSError) as err:
        # Só o código HTTP no log: nunca o token.
        print(f"github {repo}: {getattr(err, 'code', type(err).__name__)}")
        if cached:
            return _response(200, cached)
        return _response(502, {"error": f"GitHub respondeu {getattr(err, 'code', 'com erro')}"})

    data = {"commits": commits, "pulls": len(pulls), "runs": runs.get("workflow_runs", [])[:1], "fetched_at": now}
    # Guarda só o que o painel usa.
    data["commits"] = [
        {
            "sha": c["sha"],
            "html_url": c["html_url"],
            "commit": {"message": c["commit"]["message"].split("\n")[0], "author": c["commit"].get("author")},
            "author": {"login": c["author"]["login"]} if (c.get("author") or {}).get("login") else None,
        }
        for c in commits
    ]
    for c in data["commits"]:
        if c["commit"]["author"]:
            c["commit"]["author"] = {k: c["commit"]["author"].get(k) for k in ("name", "date")}
    data["runs"] = [{k: r.get(k) for k in ("name", "status", "conclusion", "html_url", "created_at")} for r in data["runs"]]
    _github_cache[key] = data
    return _response(200, data)


# --- Monitoramento -----------------------------------------------------------


def _monitor():
    """Situação atual, disponibilidade de 30 dias e últimas quedas, gravadas pela Lambda studio-on-monitor."""
    table = dynamodb.Table(MONITOR_TABLE)
    state = table.get_item(Key={"id": "state", "sk": "current"}).get("Item") or {}
    latest = lambda kind, limit: table.query(
        KeyConditionExpression=Key("id").eq(kind), ScanIndexForward=False, Limit=limit
    ).get("Items", [])
    totals = {}
    for day in latest("day", 30):
        for key, d in day["sites"].items():
            t = totals.setdefault(key, {"n": 0, "ok": 0, "ms": 0})
            for field in t:
                t[field] += d[field]
    fields = ("name", "url", "up", "code", "ms", "reason", "since", "cert_expires", "domain_expires")
    sites = {}
    for key, site in state.get("sites", {}).items():
        t = totals.get(key)
        sites[key] = {f: site.get(f) for f in fields}
        sites[key]["uptime_30d"] = float(t["ok"]) / float(t["n"]) * 100 if t and t["n"] else None
        sites[key]["avg_ms_30d"] = round(float(t["ms"]) / float(t["ok"])) if t and t["ok"] else None
    incidents = [
        {f: i.get(f) for f in ("sk", "site", "name", "url", "reason", "started_at", "ended_at")} for i in latest("incident", 20)
    ]
    return _response(200, _jsonable({"checked_at": state.get("checked_at"), "sites": sites, "incidents": incidents}))


# --- Sites de clientes -------------------------------------------------------


def _text(value, limit):
    if value is None:
        return None
    if not isinstance(value, str):
        raise ValueError("texto inválido")
    value = value.strip()
    if len(value) > limit:
        raise ValueError(f"texto passa de {limit} caracteres")
    return value or None


def _clean_site(body, partial):
    """Aceita só os campos conhecidos de um site, com tipo e tamanho conferidos."""
    out = {}
    if "name" in body or not partial:
        name = _text(body.get("name"), 120)
        if not name:
            raise ValueError("name é obrigatório")
        out["name"] = name
    for key, limit in (("segment", 120), ("url", 300), ("repo", 200), ("note", 300)):
        if key in body:
            out[key] = _text(body[key], limit)
    if out.get("url") and not out["url"].startswith(("https://", "http://")):
        raise ValueError("url precisa começar com https://")
    if "private_repo" in body:
        if not isinstance(body["private_repo"], bool):
            raise ValueError("private_repo inválido")
        out["private_repo"] = body["private_repo"]
    if "hosting" in body:
        hosting = body["hosting"] or []
        if not isinstance(hosting, list) or len(hosting) > 10:
            raise ValueError("hosting inválido")
        out["hosting"] = [h for h in (_text(h, 40) for h in hosting) if h]
    if "stage" in body or not partial:
        stage = body.get("stage", "active")
        if stage not in SITE_STAGES:
            raise ValueError("stage inválido")
        out["stage"] = stage
    if "steps" in body:
        steps = body["steps"] or {}
        if not isinstance(steps, dict) or any(k not in SITE_STEPS or v not in SITE_STEP_STATUS for k, v in steps.items()):
            raise ValueError("steps inválido")
        out["steps"] = steps
    if "sort_order" in body:
        order = body["sort_order"]
        if not isinstance(order, Decimal) or order != order.to_integral_value():
            raise ValueError("sort_order inválido")
        out["sort_order"] = int(order)
    if "client_id" in body:
        out["client_id"] = _text(body["client_id"], 60)
    if not partial:
        for key in ("segment", "url", "repo", "note"):
            out.setdefault(key, None)
        out.setdefault("private_repo", False)
        out.setdefault("hosting", [])
        out.setdefault("steps", {})
        out.setdefault("sort_order", 0)
    return out


# --- Fichas de clientes ------------------------------------------------------

CLIENT_TEXT_FIELDS = {
    "company_name": 160, "contact_name": 120, "email": 160, "phone": 40, "document": 30, "city": 80, "state": 40,
    "domain": 200, "registrar": 80, "plan_name": 120, "notes": 3000,
}


def _clean_client(body, partial):
    """Aceita só os campos conhecidos da ficha, com tipo e tamanho conferidos."""
    out = {}
    if "name" in body or not partial:
        out["name"] = _text(body.get("name"), 120)
        if not out["name"]:
            raise ValueError("name é obrigatório")
    for key, limit in CLIENT_TEXT_FIELDS.items():
        if key in body or not partial:
            out[key] = _text(body.get(key), limit)
    if "status" in body or not partial:
        out["status"] = body.get("status", "active")
        if not isinstance(out["status"], str) or out["status"] not in CLIENT_STATUS:
            raise ValueError("status inválido")
    if "monthly_fee" in body or not partial:
        fee = body.get("monthly_fee")
        if fee is not None and (not isinstance(fee, Decimal) or not 0 <= fee <= 1_000_000):
            raise ValueError("monthly_fee inválido")
        out["monthly_fee"] = fee
    if "due_day" in body or not partial:
        day = body.get("due_day")
        if day is not None and (not isinstance(day, Decimal) or day != day.to_integral_value() or not 1 <= day <= 31):
            raise ValueError("due_day precisa ser um dia de 1 a 31")
        out["due_day"] = None if day is None else int(day)
    if "since" in body or not partial:
        since = _text(body.get("since"), 10)
        if since and not re.fullmatch(r"\d{4}-\d{2}-\d{2}", since):
            raise ValueError("since precisa ser uma data")
        out["since"] = since
    return out


def lambda_handler(event, context):
    method = (event.get("requestContext", {}).get("http", {}).get("method") or event.get("httpMethod") or "").upper()
    if method == "OPTIONS":
        return _response(200, {})

    headers = {k.lower(): v for k, v in (event.get("headers") or {}).items()}
    if not API_KEY or headers.get("x-api-key") != API_KEY:
        return _response(401, {"error": "não autorizado"})

    path = (event.get("rawPath") or event.get("path") or "").strip("/")
    parts = [p for p in path.split("/") if p]
    resource = parts[0] if parts else ""
    item_id = parts[1] if len(parts) > 1 else None
    if resource == "public-proposal":
        if method == "GET":
            return _public_proposal(event.get("queryStringParameters") or {})
        if method == "POST":
            body = _json_body(event)
            return _public_proposal_event(body) if body is not None else _response(400, {"error": "corpo JSON inválido"})
        return _response(405, {"error": "método não permitido"})
    if resource == "site-settings" and method == "GET":
        return _site_settings("GET")

    table_name = TABLES.get(resource)
    if not table_name and resource not in ("github", "me", "monitor", "site-settings", "uploads"):
        return _response(404, {"error": "rota desconhecida"})
    login = _login(headers)
    if not login:
        return _response(401, {"error": "faça login no painel"})
    scoped = resource in COMPANY_SCOPED
    company_id = login["company_id"]
    if scoped and not company_id:
        return _response(403, {"error": "usuário sem empresa vinculada"})
    if resource == "me":
        if method != "GET":
            return _response(405, {"error": "método não permitido"})
        return _response(200, login)
    if resource == "monitor":
        if method != "GET":
            return _response(405, {"error": "método não permitido"})
        return _monitor()
    if resource in ("site-settings", "uploads"):
        body = _json_body(event)
        if body is None:
            return _response(400, {"error": "corpo JSON inválido"})
        if resource == "site-settings" and method == "PUT":
            return _site_settings("PUT", body)
        if resource == "uploads" and method == "POST":
            return _image_upload(body)
        return _response(405, {"error": "método não permitido"})
    if resource == "github":
        if method != "GET":
            return _response(405, {"error": "método não permitido"})
        return _github_activity(event.get("queryStringParameters") or {})
    table = dynamodb.Table(table_name)

    def find(key):
        """Registro pelo id; o de outra empresa conta como inexistente."""
        item = table.get_item(Key={"id": key}).get("Item")
        return item if item and (not scoped or item.get("company_id") == company_id) else None

    # --- Leitura ---
    if method == "GET":
        if item_id:
            item = find(item_id)
            return _response(200, _jsonable(item)) if item else _response(404, {"error": "não encontrado"})
        items = _scan(table)
        if scoped:
            items = [i for i in items if i.get("company_id") == company_id]
        items.sort(key=lambda x: x.get("created_at", ""), reverse=True)
        return _response(200, _jsonable(items))

    # --- Escrita: corpo JSON com números como Decimal ---
    body = _json_body(event)
    if body is None:
        return _response(400, {"error": "corpo precisa ser um objeto JSON"})

    if resource == "client-sites" and method in ("POST", "PUT"):
        try:
            body = _clean_site(body, partial=(method == "PUT"))
        except ValueError as err:
            return _response(400, {"error": str(err)})
        body["updated_at"] = _now()
        if method == "POST":
            body["id"] = str(uuid.uuid4())

    if resource == "clients" and method in ("POST", "PUT"):
        try:
            body = _clean_client(body, partial=(method == "PUT"))
        except ValueError as err:
            return _response(400, {"error": str(err)})
        body["updated_at"] = _now()

    if scoped:
        body["company_id"] = company_id
        if method == "POST":
            body.pop("id", None)  # o id é sempre da API: não dá para sobrescrever outro registro

    if method == "POST":
        if resource == "proposals" and not body.get("client_name"):
            return _response(400, {"error": "client_name é obrigatório"})
        if resource == "receipts" and not body.get("client_name"):
            return _response(400, {"error": "client_name é obrigatório"})
        body.setdefault("id", str(uuid.uuid4()))
        body.setdefault("created_at", _now())
        if resource == "receipts":
            body.setdefault("updated_at", _now())
            if not body.get("receipt_number"):
                # Próximo número sequencial: REC-0006, REC-0007...
                nums = []
                for it in _scan(table):
                    rn = str(it.get("receipt_number", ""))
                    if rn.startswith("REC-") and rn[4:].isdigit():
                        nums.append(int(rn[4:]))
                body["receipt_number"] = f"REC-{max(nums, default=0) + 1:04d}"
        table.put_item(Item=body)
        return _response(201, _jsonable(body))

    if not item_id:
        return _response(400, {"error": "id é obrigatório na URL"})

    if method == "PUT":
        existing = find(item_id)
        if not existing:
            return _response(404, {"error": "não encontrado"})
        existing.update(body)
        existing["id"] = item_id
        if resource == "receipts":
            existing["updated_at"] = _now()
        table.put_item(Item=existing)
        return _response(200, _jsonable(existing))

    if method == "DELETE":
        existing = find(item_id)
        if not existing:
            return _response(404, {"error": "não encontrado"})
        table.delete_item(Key={"id": item_id})
        return _response(200, {"deleted": True, "id": item_id})

    return _response(405, {"error": "método não permitido"})
