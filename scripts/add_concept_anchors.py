#!/usr/bin/env python3
"""Give every ontology concept a stable anchor inside its guide.

The guides are written in a prescriptive voice, headings included — `## Appoint a product
owner`, not `## Product Owner`. That is the right voice for the audience, but it means the
heading slug is a sentence, so cross-guide links written against concept names all miss.
GitHub does not error on a bad anchor; it silently lands the reader at the top of the file.

Rather than flatten the headings back to noun phrases, this inserts an explicit HTML anchor
at the heading of the section where each concept is actually discussed. Prose keeps its
voice, and `practices.md#minimum-viable-product-mvp` resolves.

Placement: the concept's first mention in its owning guide, anchored at the enclosing
heading. A concept the guide never names gets no anchor and is reported — that is a
coverage gap, not something to paper over.
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
KNOWLEDGE = ROOT / "knowledge"

GUIDES = [
    "methodology", "phases", "project-structure",
    "roles-and-collaboration", "practices", "ai-assisted-delivery",
]
HEADING = re.compile(r"^(#{2,6})\s+(.*?)\s*$")
ANCHOR = re.compile(r'^<a id="([^"]+)"></a>\s*$')


def slug(text: str) -> str:
    s = re.sub(r"[^\w\s-]", "", text.strip().lower())
    return re.sub(r"\s+", "-", s).strip("-")


def load_mapping() -> dict[str, list[str]]:
    text = (KNOWLEDGE / "MAPPING.md").read_text(encoding="utf-8")
    out: dict[str, list[str]] = {g: [] for g in GUIDES}
    current = None
    for line in text.splitlines():
        m = re.match(r"^## `(.+)\.md`", line)
        if m:
            current = m.group(1)
            continue
        m = re.match(r"^\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*(\d+)\s*\|$", line)
        if m and current in out and m.group(1) != "Concept":
            out[current].append(m.group(1))
    return out


def main() -> int:
    mapping = load_mapping()
    total_added, total_missing = 0, []

    for guide in GUIDES:
        path = KNOWLEDGE / f"{guide}.md"
        lines = path.read_text(encoding="utf-8").split("\n")

        existing = {m.group(1) for line in lines if (m := ANCHOR.match(line))}
        heading_at = [i for i, l in enumerate(lines) if HEADING.match(l)]
        if not heading_at:
            continue

        # concept -> index of the heading that opens the section naming it first
        want: dict[int, list[str]] = {}
        missing: list[str] = []
        for concept in mapping[guide]:
            target = slug(concept)
            if target in existing:
                continue
            bare = re.sub(r"\s*\([^)]*\)", "", concept).strip()
            pattern = re.compile(
                rf"\b{re.escape(bare)}\b" if bare else re.escape(concept), re.IGNORECASE
            )
            hit = next((i for i, l in enumerate(lines)
                        if not HEADING.match(l) and pattern.search(l)), None)
            if hit is None:
                missing.append(concept)
                continue
            owner = max((h for h in heading_at if h < hit), default=heading_at[0])
            want.setdefault(owner, []).append(target)

        # insert from the bottom so earlier indices stay valid
        added = 0
        for idx in sorted(want, reverse=True):
            tags = [f'<a id="{a}"></a>' for a in dict.fromkeys(want[idx])]
            lines[idx + 1:idx + 1] = [""] + tags
            added += len(tags)

        if added:
            path.write_text("\n".join(lines), encoding="utf-8")
        total_added += added
        total_missing += [(guide, c) for c in missing]
        print(f"  {guide:26s} +{added:>3} anchors"
              + (f"   {len(missing)} concepts never named" if missing else ""))

    print(f"\n[add_concept_anchors] {total_added} anchors added")
    if total_missing:
        print(f"[add_concept_anchors] {len(total_missing)} concepts have no mention to anchor:")
        for guide, concept in total_missing:
            print(f"    {guide:26s} {concept}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
