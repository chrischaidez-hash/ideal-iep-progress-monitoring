#!/usr/bin/env python3
"""Convert the Wave 1 Python pack sources into playable JSON seed data."""

from __future__ import annotations

import importlib.util
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE_DIR = Path(__file__).resolve().parent / "source"
SOURCES = [
    SOURCE_DIR / "packs_part1.py",
    SOURCE_DIR / "packs_part2.py",
    SOURCE_DIR / "packs_part3.py",
]

DOMAIN_GROUP = {
    "Reading Comprehension": "Reading & ELA",
    "Reading / Vocabulary": "Reading & ELA",
    "Writing": "Writing",
    "Writing / Mechanics": "Writing",
    "Math": "Math",
    "SEL / Responsible Decision Making": "SEL",
}


def load_module(path: Path, name: str):
    spec = importlib.util.spec_from_file_location(name, path)
    if spec is None or spec.loader is None:
        raise RuntimeError(f"Cannot load {path}")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def mastery_percent(criteria: str) -> int:
    match = re.search(r"(\d+)\s*%", criteria)
    return int(match.group(1)) if match else 80


def mastery_window(criteria: str) -> tuple[int, int]:
    match = re.search(r"(\d+)\s*(?:of|out of)\s*(\d+)", criteria, re.I)
    if match:
        return int(match.group(1)), int(match.group(2))
    return 4, 5


def skill_target(pack_id: str, catalog: dict) -> str:
    for goal in catalog.get("wave_1_generated_goals", []):
        if goal.get("pack_id") == pack_id:
            return goal.get("skill_target") or ""
    return ""


def description_for(pack_id: str, manifest: dict) -> str:
    for pack in manifest.get("packs", []):
        if pack.get("pack_id") == pack_id:
            text = pack.get("description") or ""
            return text.split("\n\n")[0]
    return ""


def normalize_probe(pack_id: str, index: int, probe: dict) -> dict:
    items = []
    mc = probe["mc"]
    items.append(
        {
            "id": "mc",
            "type": "mc",
            "prompt": mc["q"],
            "options": mc["options"],
            "answerIndex": mc["ans"],
            "points": 1,
        }
    )
    for i, tf in enumerate(probe["tf"], start=1):
        items.append(
            {
                "id": f"tf{i}",
                "type": "tf",
                "prompt": tf["stmt"],
                "answerBool": bool(tf["ans"]),
                "points": 1,
            }
        )
    for i, fill in enumerate(probe["fill"], start=1):
        answer = fill["ans"]
        accepted = [answer]
        # PM-13 Probe 1 stores "8" for the simplified sum 3/8 + 2/8.
        # The same probe's multiple-choice key and rubric both require 5/8.
        if pack_id == "PM-13" and index == 1 and i == 2 and answer == "8":
            answer = "5/8"
            accepted = ["5/8", "5/8 mile"]
        blanks = len(re.findall(r"_{3,}", fill["prompt"]))
        items.append(
            {
                "id": f"fill{i}",
                "type": "fill",
                "prompt": fill["prompt"],
                "answer": answer,
                "acceptedAnswers": accepted,
                "blankCount": max(1, blanks),
                "points": 1,
            }
        )
    oe = probe["open_ended"]
    items.append(
        {
            "id": "oe",
            "type": "oe",
            "prompt": oe["q"],
            "scaffold": oe.get("scaffold") or "",
            "rubric": oe["rubric"],
            "points": 1,
        }
    )
    return {
        "id": f"{pack_id}-{index:02d}",
        "packId": pack_id,
        "number": index,
        "title": probe["title"],
        "directions": probe.get("directions") or "",
        "stimulusLabel": probe.get("stimulus_label") or "Stimulus",
        "stimulus": probe.get("stimulus") or "",
        "wordBank": probe.get("word_bank") or [],
        "items": items,
    }


def main() -> None:
    catalog = json.loads((ROOT / "data" / "goals_catalog.json").read_text())
    manifest = json.loads((ROOT / "data" / "manifest.json").read_text())
    packs = []
    for i, source in enumerate(SOURCES, start=1):
        module = load_module(source, f"packs_part{i}")
        getter = getattr(module, f"get_part{i}_packs")
        packs.extend(getter())

    converted = []
    probe_count = 0
    for pack in packs:
        need, of = mastery_window(pack["criteria"])
        probes = [
            normalize_probe(pack["pack_id"], index, probe)
            for index, probe in enumerate(pack["probes"], start=1)
        ]
        probe_count += len(probes)
        converted.append(
            {
                "packId": pack["pack_id"],
                "shortTitle": pack["short_title"],
                "tptTitle": pack["tpt_title"],
                "domain": pack["domain"],
                "domainGroup": DOMAIN_GROUP.get(pack["domain"], pack["domain"]),
                "gradeBand": pack["grade_band"],
                "criteria": pack["criteria"],
                "masteryPercent": mastery_percent(pack["criteria"]),
                "masteryNeed": need,
                "masteryOf": of,
                "accommodations": pack.get("accommodations") or "",
                "deidentifiedGoal": pack["deidentified_goal"],
                "skillTarget": skill_target(pack["pack_id"], catalog),
                "description": description_for(pack["pack_id"], manifest),
                "subjects": pack.get("tpt_subjects") or [],
                "keywords": pack.get("seo_keywords") or "",
                "wave": 1,
                "source": "builtin",
                "probes": probes,
            }
        )

    if len(converted) != 15 or probe_count != 150:
        raise SystemExit(f"Expected 15 packs and 150 probes, got {len(converted)} and {probe_count}")

    for pack in converted:
        if len(pack["probes"]) != 10:
            raise SystemExit(f"{pack['packId']} does not have 10 probes")
        for probe in pack["probes"]:
            types = {item["type"] for item in probe["items"]}
            if types != {"mc", "tf", "fill", "oe"}:
                raise SystemExit(f"{probe['id']} is missing a question type: {types}")

    out = ROOT / "data" / "wave1-packs.json"
    out.write_text(json.dumps(converted, indent=2, ensure_ascii=False) + "\n")
    wave2 = catalog.get("wave_2_queued_goal_categories", [])
    (ROOT / "data" / "wave2-queue.json").write_text(json.dumps(wave2, indent=2) + "\n")
    print(f"Wrote {len(converted)} packs and {probe_count} probes to {out}")


if __name__ == "__main__":
    main()
