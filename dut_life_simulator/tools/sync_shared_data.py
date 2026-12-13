#!/usr/bin/env python3
"""Đồng bộ shared_data/*.json (bao gồm storylets/majors/*.json) sang frontend/js/shared_story_bundle.js (v26.5)."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SHARED = ROOT / "shared_data"
OUT = ROOT / "frontend" / "js" / "shared_story_bundle.js"


def _load(name, default):
    p = SHARED / name
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else default


def build_bundle():
    origins = _load("origins.json", [])
    npc_pool = _load("npc_pool.json", {})
    world_eras = _load("world_eras.json", [])
    endings = _load("endings.json", [])
    achievements = _load("achievements.json", [])
    seed_challenges = _load("seed_challenges.json", [])
    storylets = []
    story_dir = SHARED / "storylets"
    if story_dir.exists():
        for p in sorted(story_dir.rglob("*.json")):
            items = json.loads(p.read_text(encoding="utf-8"))
            if isinstance(items, list):
                storylets.extend(items)
    payload = {
        "version": "26.5",
        "origins": origins,
        "world_eras": world_eras,
        "npc_pool": npc_pool,
        "endings": endings,
        "achievements": achievements,
        "seed_challenges": seed_challenges,
        "storylets": storylets,
    }
    js_code = (
        "/* AUTO-GENERATED from shared_data/*.json — Do not edit directly; run tools/sync_shared_data.py */\n"
        "window.DUT_SHARED_DATA = "
        + json.dumps(payload, ensure_ascii=False, indent=2)
        + ";\n"
    )
    OUT.write_text(js_code, encoding="utf-8")
    print(
        f"[sync_shared_data] v26.5 synced {len(origins)} origins, {len(world_eras)} eras, "
        f"{len(endings)} endings, {len(achievements)} achievements & {len(storylets)} storylets -> {OUT}"
    )


if __name__ == "__main__":
    build_bundle()
