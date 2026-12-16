"""OAuth 2.0 for the YouTube Data and Analytics APIs (standard library only).

One Google Cloud project (one OAuth client) and one refresh token PER CHANNEL. Two ways to
get a refresh token (it goes into a secret, never into the repository or a chat):
- Google OAuth 2.0 Playground (developers.google.com/oauthplayground) with "Use your own OAuth
  credentials": client type "Web application", redirect URI https://developers.google.com/oauthplayground.
  This is the owner's path (no terminal); see docs/architecture/oauth-setup.md.
- `python -m core.cli auth <channel>` (loopback redirect, needs a "Desktop app" client).
`python -m core.cli auth-check` then proves that each token belongs to the right channel.

    YT_CLIENT_ID, YT_CLIENT_SECRET          shared OAuth client ("Desktop app" type)
    YT_<CHANNEL>_REFRESH_TOKEN              e.g. YT_CH09_HORROR_REFRESH_TOKEN

Scopes are the smallest set that the pipeline uses.
"""
from __future__ import annotations

import json
import os
import secrets
import urllib.parse
import urllib.request

AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth"
TOKEN_URL = "https://oauth2.googleapis.com/token"
REDIRECT = "http://127.0.0.1:8765/"
SCOPES = [
    "https://www.googleapis.com/auth/youtube.upload",          # videos.insert
    "https://www.googleapis.com/auth/youtube",                 # thumbnails.set, playlists
    "https://www.googleapis.com/auth/yt-analytics.readonly",   # Analytics reports
    "https://www.googleapis.com/auth/yt-analytics-monetary.readonly",  # estimatedRevenue (after YPP)
]


class AuthError(RuntimeError):
    pass


def env_name(channel_id: str) -> str:
    return "YT_" + channel_id.upper().replace("-", "_") + "_REFRESH_TOKEN"


def client() -> tuple[str, str]:
    cid, sec = os.environ.get("YT_CLIENT_ID"), os.environ.get("YT_CLIENT_SECRET")
    if not cid or not sec:
        raise AuthError("YT_CLIENT_ID / YT_CLIENT_SECRET are not set")
    return cid, sec


def has_token(channel_id: str) -> bool:
    return bool(os.environ.get(env_name(channel_id)))


def consent_url(state: str | None = None) -> tuple[str, str]:
    cid, _ = client()
    state = state or secrets.token_urlsafe(16)
    q = {"client_id": cid, "redirect_uri": REDIRECT, "response_type": "code", "scope": " ".join(SCOPES),
         "access_type": "offline", "prompt": "consent", "state": state}
    return AUTH_URL + "?" + urllib.parse.urlencode(q), state


def _post(data: dict) -> dict:
    req = urllib.request.Request(TOKEN_URL, data=urllib.parse.urlencode(data).encode(), method="POST",
                                 headers={"Content-Type": "application/x-www-form-urlencoded"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        body = e.read().decode(errors="replace")[:300]
        raise AuthError(f"token endpoint {e.code}: {body}") from None


def exchange_code(code: str) -> str:
    """Code from the consent redirect -> refresh token (returned once; store it as a secret)."""
    cid, sec = client()
    tok = _post({"code": code, "client_id": cid, "client_secret": sec, "redirect_uri": REDIRECT,
                 "grant_type": "authorization_code"})
    if "refresh_token" not in tok:
        raise AuthError("no refresh_token in the response (consent must use prompt=consent)")
    return tok["refresh_token"]


def access_token(channel_id: str) -> str:
    rt = os.environ.get(env_name(channel_id))
    if not rt:
        raise AuthError(f"{env_name(channel_id)} is not set; run `python -m core.cli auth {channel_id}`")
    cid, sec = client()
    return _post({"refresh_token": rt, "client_id": cid, "client_secret": sec, "grant_type": "refresh_token"})["access_token"]


def whoami(token: str, get=None) -> list[str]:
    """Channel ids the access token can act for (channels.list mine=true, 1 quota unit)."""
    url = "https://www.googleapis.com/youtube/v3/channels?part=id&mine=true"
    if get is None:
        def get(u):
            req = urllib.request.Request(u, headers={"Authorization": f"Bearer {token}"})
            try:
                with urllib.request.urlopen(req, timeout=30) as r:
                    return json.loads(r.read())
            except urllib.error.HTTPError as e:
                raise AuthError(f"channels.list {e.code}: {e.read().decode(errors='replace')[:200]}") from None
    return [i["id"] for i in get(url).get("items", [])]


def check(channel_id: str, expected: str | None, token_for=None, who=None) -> tuple[str, str]:
    """('ok'|'missing'|'mismatch'|'error', detail). Never returns or prints a secret."""
    if not has_token(channel_id):
        return "missing", f"{env_name(channel_id)} not set"
    try:
        tok = (token_for or access_token)(channel_id)
        ids = (who or whoami)(tok)
    except AuthError as e:
        return "error", str(e)
    if expected and expected in ids:
        return "ok", expected
    return "mismatch", f"token is for {ids or 'no channel'}, expected {expected}"
