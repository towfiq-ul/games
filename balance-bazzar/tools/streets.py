#!/usr/bin/env python3
"""Copies the streets of the game into js/streets.js. Run it again when the game's streets change:
python3 tools/streets.py <the game's repository>"""
import json
import sys
from pathlib import Path

streets = json.loads((Path(sys.argv[1]) / "game/data/streets.json").read_text())
lines = []
for s in streets:
    # a stall: [seconds, lane, "stall", good]; trouble: [seconds, lane, kind, way of the push]; rain: [seconds, -1, "rain", 0]
    things = [[t["at"], t.get("lane", -1), t["kind"], t.get("good", t.get("dir", 0))] for t in s["things"]]
    lines.append(json.dumps({"hour": s.get("hour", (s["id"] - 1) % 6), "stars": s["stars"], "things": things}, separators=(",", ":")))
out = Path(__file__).resolve().parent.parent / "js/streets.js"
out.write_text("// Made by tools/streets.py from the game's data/streets.json. Do not change it here.\nconst STREETS = [\n  " + ",\n  ".join(lines) + ",\n];\n")
print(len(lines), "streets")
