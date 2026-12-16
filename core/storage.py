"""Durable state for a pipeline that runs in short-lived cloud machines.

Only what cannot be rebuilt for free is kept, and it is kept in git (state/, committed):
  state/network.sql                  the operational database as SQL text
  state/narration/<key>.raw.mp3|json the paid narration takes (data/narration/ cache) — about 1 MB per Short
  state/renders/<ch>/<slug>.narration.json   what each render was made from (voice, inputs_sha)

Renders are NOT stored: a render is rebuilt from its inputs (script + narration take + template
code), which costs nothing because the take is cached. The sign-off fingerprint covers those
inputs (flow.fingerprint), so a rebuilt render keeps its approval, and any change to the script,
voice or template voids it.

    python -m core.cli state save   # DB -> state/network.sql, cache -> state/narration, sidecars -> state/renders
    python -m core.cli state load   # the reverse; never overwrites a newer local DB unless --force

When narration volume grows, move state/narration to object storage (proposal P-23).
"""
from __future__ import annotations

import shutil
import sqlite3
from pathlib import Path

from core.channels.channel_config import ROOT
from core.db import db_path

STATE = ROOT / "state"
SQL = STATE / "network.sql"
MIRRORS = [  # (local glob, state folder relative to ROOT, local folder relative to ROOT)
    ("data/narration/*.raw.mp3", "state/narration", "data/narration"),
    ("data/narration/*.json", "state/narration", "data/narration"),
    ("renders/ch*/*.narration.json", "state/renders", "renders"),
]


def dump_db(db: Path | None = None) -> Path:
    STATE.mkdir(parents=True, exist_ok=True)
    con = sqlite3.connect(db or db_path())
    SQL.write_text("\n".join(con.iterdump()) + "\n", encoding="utf-8")
    con.close()
    return SQL


def restore_db(db: Path | None = None, *, force: bool = False) -> bool:
    db = Path(db or db_path())
    if not SQL.exists() or (db.exists() and not force):
        return False
    if db.exists():
        db.unlink()
    db.parent.mkdir(parents=True, exist_ok=True)
    con = sqlite3.connect(db)
    con.executescript(SQL.read_text(encoding="utf-8"))
    con.close()
    return True


def _same(a: Path, b: Path) -> bool:
    return b.exists() and a.stat().st_size == b.stat().st_size and a.read_bytes() == b.read_bytes()


def _published_takes() -> set[str]:
    """Narration takes whose video is already on YouTube: no rebuild will need them again, so
    they are not kept in git (20 Shorts a day would add ~20 MB a day otherwise).
    OWNER ORDER 2026-12-16: keep every narration take, so nothing is pruned."""
    return set()
    import json
    db = db_path()
    if not Path(db).exists():
        return set()
    con = sqlite3.connect(db)
    scripts = {r[0] for r in con.execute("SELECT script_path FROM videos WHERE status='published'")}
    con.close()
    out = set()
    for side in ROOT.glob("renders/ch*/*.narration.json"):
        try:
            d = json.loads(side.read_text(encoding="utf-8"))
        except ValueError:
            continue
        if d.get("script") in scripts and d.get("cache"):
            out.add(Path(d["cache"]).name)
    return out


def save() -> dict:
    dump_db()
    copied, pruned = 0, 0
    done = _published_takes()
    for name in done:
        st = STATE / "narration" / name
        if st.exists():
            st.unlink()
            pruned += 1
    for pattern, state_dir, local_dir in MIRRORS:
        for p in ROOT.glob(pattern):
            if p.name in done:
                continue
            dest = ROOT / state_dir / p.relative_to(ROOT / local_dir)
            if not _same(p, dest):
                dest.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(p, dest)
                copied += 1
    return {"db": SQL.relative_to(ROOT).as_posix(), "files_copied": copied, "takes_pruned": pruned}


def load(*, force: bool = False) -> dict:
    restored = restore_db(force=force)
    copied = 0
    for pattern, state_dir, local_dir in MIRRORS:
        src_glob = pattern.replace(local_dir, state_dir, 1)
        for p in ROOT.glob(src_glob):
            dest = ROOT / local_dir / p.relative_to(ROOT / state_dir)
            if not dest.exists():
                dest.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(p, dest)
                copied += 1
    return {"db_restored": restored, "files_restored": copied}
