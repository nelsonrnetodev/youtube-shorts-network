"""The network database (SQLite, standard library only).

One file, data/network.db (gitignored), holds the operating state of all channels:
ideas, scripts, assets and their licences, videos moving through the pipeline, QA
results, uploads and metrics. Strategy stays in YAML (channels/<id>/config); the
database only references channels by id.

    from core.db import connect
    con = connect()          # creates and migrates the file if needed
"""
from __future__ import annotations

import os
import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DEFAULT_PATH = ROOT / "data" / "network.db"

SCHEMA_VERSION = 1

SCHEMA = """
CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT);

CREATE TABLE IF NOT EXISTS channels (
    id            TEXT PRIMARY KEY,          -- ch09-horror
    name          TEXT NOT NULL,
    handle        TEXT,
    youtube_channel_id TEXT,                 -- UC..., filled after OAuth
    wave          INTEGER NOT NULL,
    tier          TEXT NOT NULL DEFAULT 'test' CHECK (tier IN ('test','grow','scale','paused')),
    launched_on   TEXT,                      -- YYYY-MM-DD
    updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS ideas (
    id         INTEGER PRIMARY KEY,
    channel_id TEXT NOT NULL REFERENCES channels(id),
    title      TEXT NOT NULL,
    pillar     TEXT,
    format     TEXT,
    angle      TEXT,
    source     TEXT NOT NULL DEFAULT 'manual',   -- config | manual | research
    status     TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','in_production','used','dropped')),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE (channel_id, title)
);

CREATE TABLE IF NOT EXISTS assets (
    id            INTEGER PRIMARY KEY,
    channel_id    TEXT REFERENCES channels(id),  -- NULL = usable by any channel
    kind          TEXT NOT NULL CHECK (kind IN ('music','sfx','image','video','3d','font','voice','other')),
    path          TEXT,
    source        TEXT NOT NULL,                 -- who made it / where it came from
    url           TEXT,
    license       TEXT NOT NULL,                 -- e.g. own-work, YouTube Audio Library, CC0, NASA media guidelines
    attribution   TEXT,                          -- required credit line, if any
    content_id_claim INTEGER NOT NULL DEFAULT 0, -- 1 if the track/asset is known to trigger Content ID
    notes         TEXT,
    created_at    TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE (path)
);

CREATE TABLE IF NOT EXISTS videos (
    id             INTEGER PRIMARY KEY,
    channel_id     TEXT NOT NULL REFERENCES channels(id),
    idea_id        INTEGER REFERENCES ideas(id),
    script_path    TEXT NOT NULL UNIQUE,
    render_path    TEXT,
    thumbnail_path TEXT,
    title          TEXT NOT NULL,
    format         TEXT,
    hook           TEXT,
    series_name    TEXT,
    series_episode INTEGER,
    duration_s     REAL,
    status         TEXT NOT NULL DEFAULT 'scripted' CHECK (status IN
                   ('scripted','produced','qa_failed','qa_passed','approved','scheduled','published','rejected')),
    qa_signed_by   TEXT,
    qa_signed_at   TEXT,
    approved_sha   TEXT,                    -- sha256 of script + render at sign-off; upload refuses if changed
    publish_at     TEXT,                    -- UTC ISO-8601
    youtube_id     TEXT,
    created_at     TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at     TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS video_assets (
    video_id INTEGER NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
    asset_id INTEGER NOT NULL REFERENCES assets(id),
    PRIMARY KEY (video_id, asset_id)
);

CREATE TABLE IF NOT EXISTS qa_runs (
    id        INTEGER PRIMARY KEY,
    video_id  INTEGER NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
    passed    INTEGER NOT NULL,
    results   TEXT NOT NULL,                -- JSON list of {check, ok, blocking, detail}
    ran_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS uploads (
    id         INTEGER PRIMARY KEY,
    video_id   INTEGER NOT NULL REFERENCES videos(id),
    mode       TEXT NOT NULL CHECK (mode IN ('dry_run','live')),
    request    TEXT NOT NULL,               -- JSON body sent (or that would be sent)
    response   TEXT,
    ok         INTEGER NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Daily metrics, one row per channel/day/(video or '' for the channel total).
CREATE TABLE IF NOT EXISTS metrics_daily (
    channel_id   TEXT NOT NULL REFERENCES channels(id),
    day          TEXT NOT NULL,
    youtube_id   TEXT NOT NULL DEFAULT '',
    source       TEXT NOT NULL,             -- analytics_api | studio_csv
    views        INTEGER,
    engaged_views INTEGER,
    minutes_watched REAL,
    average_view_pct REAL,
    viewed_vs_swiped_pct REAL,              -- Studio only (not in the Analytics API)
    subscribers_gained INTEGER,
    subscribers_lost INTEGER,
    likes        INTEGER,
    comments     INTEGER,
    shares       INTEGER,
    estimated_revenue REAL,
    PRIMARY KEY (channel_id, day, youtube_id, source)
);

-- One YouTube playlist per Series (created on first live upload of that series).
CREATE TABLE IF NOT EXISTS playlists (
    channel_id  TEXT NOT NULL REFERENCES channels(id),
    series_name TEXT NOT NULL,
    playlist_id TEXT NOT NULL,
    PRIMARY KEY (channel_id, series_name)
);

CREATE TABLE IF NOT EXISTS events (
    id         INTEGER PRIMARY KEY,
    channel_id TEXT,
    video_id   INTEGER,
    kind       TEXT NOT NULL,
    detail     TEXT,
    at         TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_videos_channel_status ON videos(channel_id, status);
CREATE INDEX IF NOT EXISTS idx_metrics_channel_day ON metrics_daily(channel_id, day);
"""


def db_path() -> Path:
    return Path(os.environ.get("NETWORK_DB", DEFAULT_PATH))


def connect(path: Path | str | None = None) -> sqlite3.Connection:
    p = Path(path) if path else db_path()
    if str(p) != ":memory:":
        p.parent.mkdir(parents=True, exist_ok=True)
    con = sqlite3.connect(p)
    con.row_factory = sqlite3.Row
    con.execute("PRAGMA foreign_keys = ON")
    con.executescript(SCHEMA)
    con.execute("INSERT OR IGNORE INTO meta(key, value) VALUES ('schema_version', ?)", (str(SCHEMA_VERSION),))
    con.commit()
    return con


def log(con: sqlite3.Connection, kind: str, detail: str = "", channel_id: str | None = None, video_id: int | None = None) -> None:
    con.execute("INSERT INTO events(channel_id, video_id, kind, detail) VALUES (?,?,?,?)", (channel_id, video_id, kind, detail))


def sync_channels(con: sqlite3.Connection) -> int:
    """Upsert channels and their config ideas from the YAML source of truth."""
    import yaml

    from core.channels.channel_config import channel_dirs, load

    n = 0
    for d in channel_dirs():
        cfg = load(d)
        brand_file = d / "brand" / "brand.yaml"
        brand = yaml.safe_load(brand_file.read_text(encoding="utf-8")) if brand_file.exists() else {}
        name = brand.get("name") or cfg.get("working_name") or cfg["codename"]
        yt = brand.get("youtube") or {}
        handle = yt.get("handle") or (brand.get("handle") or {}).get("preferred") or cfg.get("handle")
        con.execute(
            """INSERT INTO channels(id, name, handle, youtube_channel_id, wave) VALUES (?,?,?,?,?)
               ON CONFLICT(id) DO UPDATE SET name=excluded.name, handle=excluded.handle,
               youtube_channel_id=COALESCE(excluded.youtube_channel_id, channels.youtube_channel_id),
               wave=excluded.wave, updated_at=datetime('now')""",
            (cfg["id"], name, handle, yt.get("channel_id"), cfg["wave"]),
        )
        for idea in cfg["ideas"]:
            con.execute(
                "INSERT OR IGNORE INTO ideas(channel_id, title, pillar, format, angle, source) VALUES (?,?,?,?,?, 'config')",
                (cfg["id"], idea["title"], idea["pillar"], idea["format"], idea["angle"]),
            )
        n += 1
    assets_file = ROOT / "production" / "assets.yaml"
    if assets_file.exists():
        for a in yaml.safe_load(assets_file.read_text(encoding="utf-8")) or []:
            con.execute(
                """INSERT INTO assets(kind, path, source, url, license, attribution) VALUES (?,?,?,?,?,?)
                   ON CONFLICT(path) DO UPDATE SET kind=excluded.kind, source=excluded.source, url=excluded.url,
                   license=excluded.license, attribution=excluded.attribution""",
                (a["kind"], a["path"], a["source"], a.get("url"), a["license"], a.get("attribution")))
    con.commit()
    return n
