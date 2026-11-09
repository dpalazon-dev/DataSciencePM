#!/usr/bin/env python3
"""Give every ontology concept a stable anchor on the section that discusses it.

The guides are written in a prescriptive voice, headings included — `## Appoint a product
owner`, not `## Product Owner`. That is the right voice for the audience, but it means the
heading slug is a sentence, so cross-guide links written against concept names all miss.
GitHub does not error on a bad anchor; it silently lands the reader at the top of the file.

So concepts get an explicit HTML anchor. Three rules decide where, and the first two exist
because the original version of this script got them wrong and nothing caught it:

1. **A heading that already yields the slug wins.** `## CRISP-DM` produces `#crisp-dm` on
   its own. Emitting `<a id="crisp-dm">` as well defines the id twice, and the *first*
   definition in the file is the one a browser resolves — so the duplicate silently
   captured every inbound link and parked it wherever it happened to sit.

2. **Placement follows where the concept is discussed, not where it is first named.** The
   first mention of any prominent concept is a bullet in `At a glance`, which is a summary
   of the whole guide and tells a reader nothing about that concept in particular. The
   owning section is the one that mentions it most; `At a glance` and `Sources` are never
   eligible, because landing a reader in the bibliography is worse than a dead link — it
   looks like it worked.

3. **Anchors are regenerated, not accumulated.** Every managed anchor is stripped before
   placement, so this script is idempotent and a changed guide re-homes its anchors instead
   of keeping a stale one that still resolves.

A concept no eligible section mentions gets no anchor and is reported. That is a coverage
gap in the prose — the guide is silent about something MAPPING.md says it covers — and
papering over it with an anchor in the bibliography is how the gap stayed invisible.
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
    "data-governance",
]
HEADING = re.compile(r"^(#{2,6})\s+(.*?)\s*$")
ANCHOR = re.compile(r'^<a id="([^"]+)"></a>\s*$')
FENCE = re.compile(r"^\s*(```|~~~)")

# Sections that summarise or cite the whole guide rather than discussing one concept.
INELIGIBLE = {"at-a-glance", "sources"}


def slug(text: str) -> str:
    s = re.sub(r"[^\w\s-]", "", text.strip().lower())
    return re.sub(r"\s+", "-", s).strip("-")


def plain(line: str) -> str:
    """Line as a reader sees it: link labels kept, link targets and emphasis dropped.

    Without this, `[Kanban](methodology.md#kanban) board` does not match the concept
    "Kanban Board" — the URL sits in the middle of the phrase — and the concept is
    reported as undiscussed in the one section that is entirely about it.
    """
    line = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", line)
    return line.replace("**", "").replace("*", "").replace("`", "")


def mention(concept: str) -> re.Pattern[str]:
    """Match a concept name allowing prose's hyphen/space variation.

    Guides write "work-in-progress limit" and "minimum viable product"; the ontology
    labels them "Work In Progress Limit" and "Minimum Viable Product (MVP)". Those are
    the same words, so treat any run of spaces or hyphens as interchangeable.
    """
    bare = re.sub(r"\s*\([^)]*\)", "", concept).strip() or concept
    parts = []
    for word in re.split(r"[\s-]+", bare):
        if not word:
            continue
        # -ise/-ize are the same word. The ontology labels are American
        # ("Centralized Data Science Team"), the guides are mostly British; neither
        # spelling should be able to hide a concept from its own anchor.
        parts.append(re.sub(r"is(e|ed|es|ing|ation)\b", r"i[sz]\1",
                            re.sub(r"iz(e|ed|es|ing|ation)\b", r"i[sz]\1",
                                   re.escape(word)), flags=re.IGNORECASE))
    # Trailing "s" optional: prose says "black box models", the label says "Black Box Model".
    return re.compile(r"\b" + r"[-\s]+".join(parts) + r"s?\b", re.IGNORECASE)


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


def strip_anchors(lines: list[str]) -> list[str]:
    """Drop every managed anchor, then collapse the blank runs they leave behind."""
    kept = [l for l in lines if not ANCHOR.match(l)]
    out: list[str] = []
    in_fence = False
    for line in kept:
        if FENCE.match(line):
            in_fence = not in_fence
        if not in_fence and not line.strip() and out and not out[-1].strip():
            continue
        out.append(line)
    return out


def sections(lines: list[str]) -> list[tuple[int, str, range]]:
    """(heading index, heading text, body line range) for every ## .. ###### section."""
    heads = [(i, HEADING.match(l).group(2)) for i, l in enumerate(lines) if HEADING.match(l)]
    out = []
    for n, (idx, text) in enumerate(heads):
        end = heads[n + 1][0] if n + 1 < len(heads) else len(lines)
        # The heading counts as part of its own section: a section titled after a concept
        # is the section about it, even when the body never repeats the full phrase.
        out.append((idx, text, range(idx, end)))
    return out


def main() -> int:
    mapping = load_mapping()
    total_added, total_dropped, gaps = 0, 0, []

    for guide in GUIDES:
        path = KNOWLEDGE / f"{guide}.md"
        lines = strip_anchors(path.read_text(encoding="utf-8").split("\n"))

        secs = sections(lines)
        if not secs:
            continue
        heading_slugs = {slug(text) for _, text, _ in secs}

        want: dict[int, list[str]] = {}
        redundant, missing = 0, []
        for concept in mapping[guide]:
            target = slug(concept)

            # Rule 1: a heading already provides this anchor.
            if target in heading_slugs:
                redundant += 1
                continue

            pattern = mention(concept)

            # Rule 2: the section that discusses it most, never a summary or the sources.
            # A section *titled* after the concept outranks one that merely says it more
            # often — "Appoint a product owner" is the home of Product Owner, even though
            # the table of product-role variants repeats the words more times.
            best, best_score = None, (0, 0)
            for idx, text, body in secs:
                if slug(text) in INELIGIBLE:
                    continue
                score = (len(pattern.findall(plain(text))),
                         sum(len(pattern.findall(plain(lines[i]))) for i in body))
                if score > best_score:
                    best, best_score = idx, score
            if best is None:
                missing.append(concept)
                continue
            want.setdefault(best, []).append(target)

        for idx in sorted(want, reverse=True):
            tags = [f'<a id="{a}"></a>' for a in dict.fromkeys(want[idx])]
            lines[idx + 1:idx + 1] = [""] + tags

        added = sum(len(v) for v in want.values())
        path.write_text("\n".join(lines), encoding="utf-8")
        total_added += added
        total_dropped += redundant
        gaps += [(guide, c) for c in missing]
        print(f"  {guide:26s} {added:>3} anchors placed, "
              f"{redundant:>2} left to headings"
              + (f", {len(missing)} not discussed" if missing else ""))

    print(f"\n[add_concept_anchors] {total_added} anchors placed; "
          f"{total_dropped} concepts already addressable by their heading")
    if gaps:
        print(f"[add_concept_anchors] {len(gaps)} concepts no eligible section discusses:")
        for guide, concept in gaps:
            print(f"    {guide:26s} {concept}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
