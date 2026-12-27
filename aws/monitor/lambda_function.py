"""Monitor dos sites da Studio On (Lambda studio-on-monitor, disparada a cada 10 minutos).

Testa todos os sites de uma vez, confirma cada falha antes de avisar e guarda na tabela
studio-on-monitor (chave id + sk):
  state/current        situação atual de cada site
  day/AAAA-MM-DD       resumo do dia, para a disponibilidade
  incident/<início>#…  quedas, com início e fim
  run/<horário>        detalhe de cada rodada, apagado sozinho depois de 30 dias
"""

import json
import os
import socket
import ssl
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from urllib.parse import urlsplit

import boto3

TABLE = "studio-on-monitor"
SITES_TABLE = "studio-on-sites"
TOPIC_ARN = os.environ.get("ALERT_TOPIC_ARN", "")
PANEL_URL = "https://studioondesign.com.br/#/admin/plataformas"

# Produtos próprios. A chave é o nome usado no painel (src/lib/platforms.ts).
PRODUCTS = [
    ("TendiDesk", "TendiDesk", "https://tendidesk.com.br"),
    ("ShopConect", "ShopConect", "https://shopconect.com.br"),
    ("On Connect", "On Connect", "https://onconnect.tendidesk.com.br/"),
    ("Studio On Design", "Studio On Design", "https://studioondesign.com.br"),
]

TIMEOUT = 10
CONFIRM_WAITS = (15, 20)  # segundos antes de cada nova tentativa de um site que falhou
RUN_DAYS = 30
CERT_WARN_DAYS = 14
DOMAIN_WARN_DAYS = 30
BRT = timezone(timedelta(hours=-3))
# O site respondeu, mas pediu login ou recusou o robô: está no ar.
RESTRICTED = {401, 403, 429}

dynamodb = boto3.resource("dynamodb")


def _iso(dt):
    return dt.astimezone(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")


def _targets():
    targets = list(PRODUCTS)
    table = dynamodb.Table(SITES_TABLE)
    page = table.scan()
    items = page.get("Items", [])
    while page.get("LastEvaluatedKey"):
        page = table.scan(ExclusiveStartKey=page["LastEvaluatedKey"])
        items += page.get("Items", [])
    for s in items:
        if str(s.get("url") or "").startswith(("https://", "http://")):
            targets.append((f"site:{s['id']}", s.get("name") or s["url"], s["url"]))
    return targets


def _probe(url):
    """Abre a página uma vez. Devolve (no ar?, código HTTP ou None, ms, motivo da falha)."""
    start = time.monotonic()
    ms = lambda: int((time.monotonic() - start) * 1000)
    req = urllib.request.Request(url, headers={"User-Agent": "StudioOn-Monitor/1.0", "Accept": "text/html,*/*"})
    try:
        with urllib.request.urlopen(req, timeout=TIMEOUT) as resp:
            resp.read(1024)
            return True, resp.status, ms(), None
    except urllib.error.HTTPError as err:
        return err.code in RESTRICTED, err.code, ms(), None if err.code in RESTRICTED else f"erro {err.code}"
    except Exception as err:
        reason = getattr(err, "reason", err)
        if isinstance(reason, ssl.SSLError):
            text = "problema no certificado de segurança (SSL)"
        elif isinstance(reason, (TimeoutError, socket.timeout)):
            text = f"não respondeu em {TIMEOUT} segundos"
        elif isinstance(reason, socket.gaierror):
            text = "domínio não encontrado"
        else:
            text = "não aceitou a conexão"
        return False, None, ms(), text


def _cert_expiry(url):
    parts = urlsplit(url)
    if parts.scheme != "https":
        return None
    try:
        with socket.create_connection((parts.hostname, parts.port or 443), timeout=5) as sock:
            with ssl.create_default_context().wrap_socket(sock, server_hostname=parts.hostname) as tls:
                return _iso(datetime.fromtimestamp(ssl.cert_time_to_seconds(tls.getpeercert()["notAfter"]), timezone.utc))
    except Exception:
        return None


def _domain_expiry(url):
    """Vencimento do domínio, só para .br (consulta pública do Registro.br)."""
    host = (urlsplit(url).hostname or "").lower()
    if not host.endswith(".br"):
        return None
    labels = host.split(".")
    domain = ".".join(labels[-3:]) if len(labels) > 2 else host
    try:
        with urllib.request.urlopen(f"https://rdap.registro.br/domain/{domain}", timeout=8) as resp:
            events = json.loads(resp.read().decode("utf-8")).get("events", [])
        return next((e["eventDate"] for e in events if e.get("eventAction") == "expiration"), None)
    except Exception:
        return None


def _parallel(fn, urls):
    urls = list(urls)
    if not urls:
        return []
    with ThreadPoolExecutor(max_workers=10) as pool:
        return list(pool.map(fn, urls))


def _check_all(targets):
    results = {t[0]: r for t, r in zip(targets, _parallel(_probe, [t[2] for t in targets]))}
    for wait in CONFIRM_WAITS:
        failed = [t for t in targets if not results[t[0]][0]]
        if not failed:
            break
        time.sleep(wait)
        results.update({t[0]: r for t, r in zip(failed, _parallel(_probe, [t[2] for t in failed]))})
    return results


def _duration(start, end):
    minutes = max(1, round((end - datetime.fromisoformat(start.replace("Z", "+00:00"))).total_seconds() / 60))
    if minutes < 60:
        return f"{minutes} min"
    hours, rest = divmod(minutes, 60)
    return f"{hours} h {rest} min" if hours < 48 else f"{hours // 24} dias"


def _notify(subject, text):
    """Falha no envio não pode derrubar o monitor. O SNS só aceita assunto sem acento."""
    if not TOPIC_ARN:
        return False
    try:
        boto3.client("sns").publish(TopicArn=TOPIC_ARN, Subject=subject.encode("ascii", "ignore").decode()[:99], Message=f"{text}\n\nPainel: {PANEL_URL}")
        return True
    except Exception as err:
        print(f"aviso não enviado: {type(err).__name__}")
        return False


def _expiry_warnings(site, now):
    """Avisa uma vez por vencimento (a data avisada fica guardada; renovou, a data muda)."""
    for field, days, what in (
        ("cert_expires", CERT_WARN_DAYS, "certificado de segurança (SSL)"),
        ("domain_expires", DOMAIN_WARN_DAYS, "domínio"),
    ):
        value = site.get(field)
        if not value or site.get(f"{field}_warned") == value:
            continue
        left = (datetime.fromisoformat(value.replace("Z", "+00:00")) - now).days
        if left <= days:
            text = f"O {what} de {site['name']} vence em {max(left, 0)} dias.\n{site['url']}"
            if _notify(f"[Studio On] Vencimento proximo: {site['name']}", text):
                site[f"{field}_warned"] = value


def lambda_handler(event, context):
    now = datetime.now(timezone.utc)
    now_iso = _iso(now)
    table = dynamodb.Table(TABLE)
    targets = _targets()
    results = _check_all(targets)

    # Tudo fora ao mesmo tempo é problema de rede do monitor, não dos sites.
    if len(targets) > 2 and not any(r[0] for r in results.values()):
        print("rodada descartada: nenhum site respondeu")
        return {"discarded": True}

    state = table.get_item(Key={"id": "state", "sk": "current"}).get("Item") or {}
    previous = state.get("sites", {})
    today = now.astimezone(BRT).date().isoformat()

    # Vencimentos: uma vez por dia por site (e quando o endereço muda).
    due = [t for t in targets if (previous.get(t[0]) or {}).get("expiry_day") != today or previous[t[0]].get("url") != t[2]]
    urls = [t[2] for t in due]
    expiries = {t[0]: (c, d) for t, c, d in zip(due, _parallel(_cert_expiry, urls), _parallel(_domain_expiry, urls))}

    sites = {}
    for key, name, url in targets:
        up, code, ms, reason = results[key]
        old = previous.get(key) or {}
        same_url = old.get("url") == url
        site = {**old} if same_url else {}
        site.update({"name": name, "url": url, "up": up, "code": code, "ms": ms, "reason": reason})
        if key in expiries:
            cert, domain = expiries[key]
            site["cert_expires"] = cert or site.get("cert_expires")
            site["domain_expires"] = domain or site.get("domain_expires")
            site["expiry_day"] = today

        if not same_url or old.get("up") != up:
            site["since"] = now_iso
            incident = old.get("incident")
            if incident and (up or not same_url):
                table.update_item(
                    Key={"id": "incident", "sk": incident},
                    UpdateExpression="SET ended_at = :e",
                    ExpressionAttributeValues={":e": now_iso},
                )
                site.pop("incident", None)
                if same_url:
                    _notify(f"[Studio On] Voltou: {name}", f"{name} voltou ao ar depois de {_duration(old['since'], now)}.\n{url}")
            if not up:
                site["incident"] = f"{now_iso}#{key}"
                table.put_item(Item={"id": "incident", "sk": site["incident"], "site": key, "name": name, "url": url,
                                     "reason": reason, "started_at": now_iso, "ended_at": None})
                hour = now.astimezone(BRT).strftime("%d/%m às %H:%M")
                _notify(f"[Studio On] Fora do ar: {name}", f"{name} está fora do ar desde {hour}: {reason}.\n{url}")
        _expiry_warnings(site, now)
        sites[key] = site

    # Site retirado do painel: encerra a queda que estava aberta.
    for key, old in previous.items():
        if key not in sites and old.get("incident"):
            table.update_item(Key={"id": "incident", "sk": old["incident"]}, UpdateExpression="SET ended_at = :e",
                              ExpressionAttributeValues={":e": now_iso})

    table.put_item(Item={"id": "state", "sk": "current", "checked_at": now_iso, "sites": sites})

    day = table.get_item(Key={"id": "day", "sk": today}).get("Item") or {"id": "day", "sk": today, "sites": {}}
    for key, site in sites.items():
        d = day["sites"].setdefault(key, {"n": 0, "ok": 0, "ms": 0})
        d["n"] += 1
        if site["up"]:
            d["ok"] += 1
            d["ms"] += site["ms"]
    table.put_item(Item=day)

    table.put_item(Item={"id": "run", "sk": now_iso, "expires_at": int(now.timestamp()) + RUN_DAYS * 86400,
                         "sites": {k: {"up": s["up"], "code": s["code"], "ms": s["ms"]} for k, s in sites.items()}})
    down = [s["name"] for s in sites.values() if not s["up"]]
    print(json.dumps({"testados": len(sites), "fora": down}, ensure_ascii=False))
    return {"checked": len(sites), "down": len(down)}
