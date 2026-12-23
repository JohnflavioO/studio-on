import json
import os
import re
import uuid
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from decimal import Decimal

import boto3

dynamodb = boto3.resource("dynamodb")
TABLES = {
    "proposals": "studio-on-propostas",
    "receipts": "studio-on-recibos",
    "client-sites": "studio-on-sites",
}
API_KEY = os.environ.get("STUDIO_ON_API_KEY", "")

# Login do painel (Supabase Auth). Os dois valores são públicos: os mesmos que o site usa no navegador.
SUPABASE_URL = os.environ.get("SUPABASE_URL", "https://iteutzzjejlsrkaiugvh.supabase.co").rstrip("/")
SUPABASE_PUBLISHABLE_KEY = os.environ.get("SUPABASE_PUBLISHABLE_KEY", "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml0ZXV0enpqZWpsc3JrYWl1Z3ZoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzcwMzE0OTEsImV4cCI6MjA5MjYwNzQ5MX0.LkLMVvp2CSoGAETtUd6-eDmxqvTQT3A2-vqnv_dd_5Y")

# Rotas que, além da x-api-key, exigem alguém logado e aprovado no painel.
LOGIN_REQUIRED = {"client-sites", "github"}
LOGIN_CACHE_SECONDS = 300
_login_cache = {}

# Atividade dos repositórios. O token (fine-grained, só leitura) fica apenas na variável de ambiente.
GITHUB_TOKEN = os.environ.get("GITHUB_TOKEN", "").strip()
GITHUB_OWNER = os.environ.get("GITHUB_OWNER", "JohnflavioO")
GITHUB_CACHE_SECONDS = 600
GITHUB_REFRESH_SECONDS = 60  # intervalo mínimo mesmo clicando em "Atualizar"
_github_cache = {}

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


def _now():
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


# --- Login do painel ---------------------------------------------------------


def _supabase_get(path, token):
    req = urllib.request.Request(
        f"{SUPABASE_URL}{path}",
        headers={"apikey": SUPABASE_PUBLISHABLE_KEY, "Authorization": f"Bearer {token}"},
    )
    with urllib.request.urlopen(req, timeout=5) as resp:
        return json.loads(resp.read().decode("utf-8") or "null")


def _logged_in_and_approved(headers):
    """Confere no Supabase se o token é de um usuário logado e com cadastro aprovado."""
    auth = headers.get("authorization", "")
    if not auth.lower().startswith("bearer "):
        return False
    token = auth[7:].strip()
    if not token:
        return False
    now = datetime.now(timezone.utc).timestamp()
    if _login_cache.get(token, 0) > now:
        return True
    try:
        user = _supabase_get("/auth/v1/user", token)
        user_id = (user or {}).get("id")
        if not user_id:
            return False
        rows = _supabase_get(f"/rest/v1/profiles?select=is_approved&id=eq.{user_id}", token)
        if not rows or rows[0].get("is_approved") is not True:
            return False
    except (urllib.error.URLError, ValueError, TimeoutError, OSError):
        return False
    if len(_login_cache) > 200:
        _login_cache.clear()
    _login_cache[token] = now + LOGIN_CACHE_SECONDS
    return True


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
    if not partial:
        for key in ("segment", "url", "repo", "note"):
            out.setdefault(key, None)
        out.setdefault("private_repo", False)
        out.setdefault("hosting", [])
        out.setdefault("steps", {})
        out.setdefault("sort_order", 0)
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
    table_name = TABLES.get(resource)
    if not table_name and resource != "github":
        return _response(404, {"error": "rota desconhecida, use /proposals, /receipts, /client-sites ou /github"})
    if resource in LOGIN_REQUIRED and not _logged_in_and_approved(headers):
        return _response(401, {"error": "faça login no painel"})
    if resource == "github":
        if method != "GET":
            return _response(405, {"error": "método não permitido"})
        return _github_activity(event.get("queryStringParameters") or {})
    table = dynamodb.Table(table_name)

    # --- Leitura ---
    if method == "GET":
        if item_id:
            item = table.get_item(Key={"id": item_id}).get("Item")
            return _response(200, _jsonable(item)) if item else _response(404, {"error": "não encontrado"})
        items = table.scan().get("Items", [])
        items.sort(key=lambda x: x.get("created_at", ""), reverse=True)
        return _response(200, _jsonable(items))

    # --- Escrita: corpo JSON com números como Decimal ---
    try:
        body = json.loads(event.get("body") or "{}", parse_float=Decimal, parse_int=Decimal)
    except Exception:
        return _response(400, {"error": "corpo JSON inválido"})
    if not isinstance(body, dict):
        return _response(400, {"error": "corpo precisa ser um objeto JSON"})

    if resource == "client-sites" and method in ("POST", "PUT"):
        try:
            body = _clean_site(body, partial=(method == "PUT"))
        except ValueError as err:
            return _response(400, {"error": str(err)})
        body["updated_at"] = _now()
        if method == "POST":
            body["id"] = str(uuid.uuid4())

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
                for it in table.scan().get("Items", []):
                    rn = str(it.get("receipt_number", ""))
                    if rn.startswith("REC-") and rn[4:].isdigit():
                        nums.append(int(rn[4:]))
                body["receipt_number"] = f"REC-{max(nums, default=0) + 1:04d}"
        table.put_item(Item=body)
        return _response(201, _jsonable(body))

    if not item_id:
        return _response(400, {"error": "id é obrigatório na URL"})

    if method == "PUT":
        existing = table.get_item(Key={"id": item_id}).get("Item")
        if not existing:
            return _response(404, {"error": "não encontrado"})
        existing.update(body)
        existing["id"] = item_id
        if resource == "receipts":
            existing["updated_at"] = _now()
        table.put_item(Item=existing)
        return _response(200, _jsonable(existing))

    if method == "DELETE":
        existing = table.get_item(Key={"id": item_id}).get("Item")
        if not existing:
            return _response(404, {"error": "não encontrado"})
        table.delete_item(Key={"id": item_id})
        return _response(200, {"deleted": True, "id": item_id})

    return _response(405, {"error": "método não permitido"})
