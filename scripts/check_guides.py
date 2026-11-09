#!/usr/bin/env python3
"""Check the seven guides: links, anchors, length, concept coverage.

The guides were written in parallel, so every cross-guide anchor was a guess at a
sibling's heading text. A wrong anchor does not fail loudly — GitHub silently lands the
reader at the top of the file — so it has to be checked, not assumed.

Also verifies that each guide actually mentions the concepts MAPPING.md assigns it. A
concept in the mapping but absent from the prose is a coverage gap; the mapping exists so
that gap is visible rather than invisible.
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

# One matcher, two consumers. When this file kept its own simpler version, normalising
# "Centralized" to "Centralised" in one guide made three concepts look uncovered that
# were covered — the checker reported a defect it had itself invented.
sys.path.insert(0, str(Path(__file__).resolve().parent))
from add_concept_anchors import INELIGIBLE, mention, plain  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
KNOWLEDGE = ROOT / "knowledge"

GUIDES = [
    "methodology", "phases", "project-structure",
    "roles-and-collaboration", "practices", "ai-assisted-delivery",
    "data-governance",
]

LINK = re.compile(r"\[([^\]]*)\]\(([^)]+)\)")
HEADING = re.compile(r"^(#{1,6})\s+(.*?)\s*$", re.MULTILINE)
FRONTMATTER = re.compile(r"\A---\n(.*?)\n---\n", re.DOTALL)
# Explicit anchors carry the concept names; headings carry the prescriptive voice.
# Both are addressable, so both count.
EXPLICIT_ANCHOR = re.compile(r'<a id="([^"]+)"></a>')


def github_slug(heading: str) -> str:
    """GitHub's anchor rule: lowercase, drop punctuation, spaces to hyphens."""
    s = heading.strip().lower()
    s = re.sub(r"[^\w\s-]", "", s, flags=re.UNICODE)
    s = re.sub(r"\s+", "-", s)
    return s.strip("-")


def main() -> int:
    texts, anchors, front, defined = {}, {}, {}, {}
    missing_files = []
    for g in GUIDES:
        p = KNOWLEDGE / f"{g}.md"
        if not p.exists():
            missing_files.append(g)
            continue
        t = p.read_text(encoding="utf-8")
        texts[g] = t
        # Every id the file defines, in document order, with where it sits. Order matters:
        # when an id is defined twice, a browser resolves the *first* one, so a stray
        # duplicate near the top silently captures every inbound link.
        seen: dict[str, int] = {}
        section = "(top)"
        defs: list[tuple[str, int, str, str]] = []
        for n, line in enumerate(t.split("\n"), 1):
            h = HEADING.match(line)
            if h:
                section = h.group(2)
                base = github_slug(section)
                k = seen.get(base, 0)
                defs.append((base if k == 0 else f"{base}-{k}", n, "heading", section))
                seen[base] = k + 1
            for a in EXPLICIT_ANCHOR.findall(line):
                defs.append((a, n, "anchor", section))
        defined[g] = defs
        anchors[g] = {d[0] for d in defs}
        m = FRONTMATTER.search(t)
        front[g] = m.group(1) if m else ""

    if missing_files:
        print(f"MISSING GUIDES: {missing_files}", file=sys.stderr)
        return 1

    problems = 0

    print("=== LENGTH ===")
    for g in GUIDES:
        body = FRONTMATTER.sub("", texts[g])
        body = EXPLICIT_ANCHOR.sub("", body)  # markup, not prose
        words = len(body.split())
        flag = "  OVER CAP" if words > 2500 else ""
        if words > 2500:
            problems += 1
        print(f"  {g:26s} {words:>5} words{flag}")

    print("\n=== FRONTMATTER ===")
    for g in GUIDES:
        fields = dict(
            re.findall(r"^(\w+):\s*(.*)$", front[g], re.MULTILINE)
        )
        need = ["id", "title", "summary", "applies_to", "concepts", "sources", "maturity"]
        absent = [k for k in need if k not in fields]
        gid = fields.get("id", "")
        ok = not absent and gid == g
        if not ok:
            problems += 1
        print(f"  {g:26s} {'ok' if ok else 'MISSING ' + str(absent) or ''}"
              + ("" if gid == g else f"  id mismatch: {gid!r}"))

    print("\n=== ANCHOR HEALTH ===")
    # Existence is not correctness. Both failures below leave every link resolving, so
    # the previous version of this script reported a clean run while 35 of 57 cross-guide
    # references landed on a summary block or in the bibliography.
    health = 0
    for g in GUIDES:
        first: dict[str, tuple[int, str, str]] = {}
        for aid, line, kind, section in defined[g]:
            if aid in first:
                w_line, w_kind, w_sec = first[aid]
                print(f"  {g}.md: #{aid} defined twice — "
                      f"L{w_line} ({w_kind} in {w_sec!r}) wins over "
                      f"L{line} ({kind} in {section!r})")
                health += 1
            else:
                first[aid] = (line, kind, section)
        for aid, (line, kind, section) in first.items():
            if kind == "anchor" and github_slug(section) in INELIGIBLE:
                print(f"  {g}.md: #{aid} sits in {section!r} (L{line}) — "
                      f"a reader following it lands on a summary, not on the subject")
                health += 1
    problems += health
    if health == 0:
        print("  every anchor is unique and sits on a section that discusses it")

    print("\n=== INTERNAL LINKS ===")
    broken = 0
    for g in GUIDES:
        for label, target in LINK.findall(texts[g]):
            if target.startswith(("http://", "https://", "mailto:")):
                continue
            file_part, _, anchor = target.partition("#")
            if file_part and not file_part.endswith(".md"):
                print(f"  {g}: odd target {target!r}")
                problems += 1
                broken += 1
                continue
            dest = g if not file_part else file_part[:-3]
            if dest not in anchors:
                print(f"  {g}: links to unknown guide {file_part!r}  [{label}]")
                problems += 1
                broken += 1
                continue
            if anchor and anchor not in anchors[dest]:
                near = [a for a in anchors[dest] if anchor.split("-")[0] in a][:3]
                print(f"  {g}: BROKEN #{anchor} in {dest}.md  [{label}]"
                      + (f"   did you mean: {', '.join(near)}" if near else ""))
                problems += 1
                broken += 1
    if broken == 0:
        print("  all internal links resolve")

    print("\n=== CONCEPT COVERAGE ===")
    mapping = (KNOWLEDGE / "MAPPING.md").read_text(encoding="utf-8")
    current, assigned = None, {g: [] for g in GUIDES}
    for line in mapping.splitlines():
        m = re.match(r"^## `(.+)\.md`", line)
        if m:
            current = m.group(1)
            continue
        m = re.match(r"^\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*(\d+)\s*\|$", line)
        if m and current in assigned and m.group(1) != "Concept":
            assigned[current].append(m.group(1))
    for g in GUIDES:
        body = [plain(l) for l in texts[g].split("\n")]
        absent = [c for c in assigned[g]
                  if not any(mention(c).search(l) for l in body)]
        pct = 100 * (len(assigned[g]) - len(absent)) / max(1, len(assigned[g]))
        print(f"  {g:26s} {len(assigned[g])-len(absent):>3}/{len(assigned[g]):<3} "
              f"({pct:.0f}%)" + (f"  absent: {', '.join(absent[:6])}" if absent else ""))
    # Deliberately not a failure. Most of what is absent are the container nodes the
    # ontology invented to group things and that no article names — the round-4 cleanup
    # NOTES.md describes. Failing on it would keep the checker red for a defect that
    # lives in the graph, not in the prose.
    print("  (informational: most absences are the ontology's container nodes)")

    print(f"\n{'PROBLEMS: ' + str(problems) if problems else 'ALL CHECKS PASS'}")
    return 1 if problems else 0


if __name__ == "__main__":
    raise SystemExit(main())
