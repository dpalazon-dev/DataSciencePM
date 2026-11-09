#!/usr/bin/env python3
"""Which ontology concepts each guide must cover.

Reads  ontology/ontology.json, ontology/subgraphs/
Writes knowledge/MAPPING.md

The six guides are cut by the decisions a project has to make, not by the six branches of
the taxonomy, so the branch-to-guide mapping is many-to-many and has to be written down.
Assignment is declared at level 2; each node's subtree follows it.

The point of generating this rather than writing it by hand is the check at the end: every
concept lands in exactly one guide, or the script fails. That is what stops a concept being
silently dropped when a guide is rewritten.
"""

from __future__ import annotations

import collections
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ONT = ROOT / "ontology"
OUT = ROOT / "knowledge" / "MAPPING.md"

GUIDES = {
    "methodology": "Choosing and running a data science life cycle",
    "phases": "What to do and produce in each phase",
    "project-structure": "Folder layout, artefacts, documentation, reproducibility",
    "roles-and-collaboration": "Who does what, team structure, ceremonies",
    "practices": "Metrics, risk, quality, maturity",
    "ai-assisted-delivery": "AI and GenAI projects, working with AI assistants",
    "data-governance": "Who decides about data, and the policy, quality and privacy bar",
}

# Level-2 concept -> guide. Subtrees follow their level-2 ancestor.
ASSIGN = {
    # methodology
    "Process Models": "methodology",
    "Life Cycle Concepts": "methodology",
    "Hybrid Approaches": "methodology",
    "Data Science Life Cycle": "methodology",
    "Machine Learning Life Cycle": "methodology",
    "Agile Frameworks": "methodology",
    "Agile Data Science": "methodology",
    "Team Process Categories": "methodology",
    "Coordination Framework": "methodology",
    "Process Maturity": "methodology",
    # phases
    "Process Model Phases": "phases",
    "Scrum Events": "phases",
    "Data Driven Scrum Events": "phases",
    "Data Driven Scrum Activities": "phases",
    "Iteration Practices": "phases",
    # project-structure
    "Project Deliverables": "project-structure",
    "Documentation Templates": "project-structure",
    "Data Science Documentation": "project-structure",
    "Documentation": "project-structure",
    "Reproducibility": "project-structure",
    "Project Planning": "project-structure",
    "Data Architecture": "project-structure",
    "Scrum Artifacts": "project-structure",
    "Agile Artifacts": "project-structure",
    "Data Driven Scrum Artifacts": "project-structure",
    "Product Management Artifacts": "project-structure",
    "Data Science Tools": "project-structure",
    # roles-and-collaboration
    "Data Science Roles": "roles-and-collaboration",
    "Product Management Roles": "roles-and-collaboration",
    "Scrum Roles": "roles-and-collaboration",
    "Data Driven Scrum Roles": "roles-and-collaboration",
    "Management Roles": "roles-and-collaboration",
    "Project Roles": "roles-and-collaboration",
    "Project Management Roles": "roles-and-collaboration",
    "Team Structure": "roles-and-collaboration",
    "Data Science Team": "roles-and-collaboration",
    "Professional Fields": "roles-and-collaboration",
    "Project Management Certifications": "roles-and-collaboration",
    "Team Coordination": "roles-and-collaboration",
    "Team Practices": "roles-and-collaboration",
    "AI Roles": "roles-and-collaboration",
    # practices
    "Data Science Ethics": "practices",
    "Project Management Practices": "practices",
    "Data Science Metrics": "practices",
    "Project Metrics": "practices",
    "Project Risk": "practices",
    "Project Risk Management": "practices",
    "Quality Assurance": "practices",
    "Delivery Strategies": "practices",
    "Analysis Techniques": "practices",
    "Project Outcomes": "practices",
    "Project Types": "practices",
    "Agile Practices": "practices",
    "Kanban Practices": "practices",
    "Product Management Practices": "practices",
    "Analytics Frameworks": "practices",
    # ai-assisted-delivery
    "Machine Learning Operations (MLOps)": "ai-assisted-delivery",
    "Generative AI Techniques": "ai-assisted-delivery",
    "Generative AI Project Management": "ai-assisted-delivery",
    "Responsible AI": "ai-assisted-delivery",
    "AI Ethics": "ai-assisted-delivery",
    "Model Evaluation": "ai-assisted-delivery",
    "Model Types": "ai-assisted-delivery",
    "Model Operations": "ai-assisted-delivery",
    "Model Development": "ai-assisted-delivery",
    "Machine Learning": "ai-assisted-delivery",
    "Data Science": "ai-assisted-delivery",
    "Big Data": "ai-assisted-delivery",
    "Big Data Characteristics": "ai-assisted-delivery",
    "Analytics Types": "ai-assisted-delivery",
    "Analytics Techniques": "ai-assisted-delivery",
    # methodology (added with the DMBOK ingest)
    "Agile": "methodology",
    "Delivery Lifecycle": "methodology",
    # practices (added with the DMBOK ingest)
    "Maturity": "practices",
    "Project Governance": "practices",
    "Quality Techniques": "practices",
    "Success Metrics": "practices",
    # roles-and-collaboration — roles and the change management that installs them.
    # Governance ROLES live here, with every other role; governance ACTIVITIES live in
    # data-governance. Splitting on role-vs-activity keeps the existing convention
    # (Data Science Roles, AI Roles, Scrum Roles are all already here).
    "Data Governance Roles": "roles-and-collaboration",
    "Data Management Roles": "roles-and-collaboration",
    "Operating Models": "roles-and-collaboration",
    "Organizational Change": "roles-and-collaboration",
    "Change Models": "roles-and-collaboration",
    "Change Practices": "roles-and-collaboration",
    "Critical Success Factors": "roles-and-collaboration",
    "Adoption": "roles-and-collaboration",
    # data-governance — the seventh guide. Justified on SCHEMA.md's criterion (a question
    # the project must answer with no home), not merely because the graph grew a branch:
    # nothing in the other six says who decides about data, what policy binds it, what
    # quality bar it must clear, or what privacy law applies.
    "Governance Activities": "data-governance",
    "Governance Artifacts": "data-governance",
    "Governance Bodies": "data-governance",
    "Governance Concepts": "data-governance",
    "Frameworks": "data-governance",
    "Data Stewardship": "data-governance",
    "Data Policy": "data-governance",
    "Data Standards": "data-governance",
    "Data Quality": "data-governance",
    "Data Quality Dimensions": "data-governance",
    "Data Privacy": "data-governance",
    "Data Ethics": "data-governance",
    "Data Management": "data-governance",
    "Data Practices": "data-governance",
}

# Concepts that survive only as relation endpoints: their is-a evidence was split across
# genuinely different parents and was left unmerged rather than forced. They are still real
# concepts the corpus asserts, so they get a home explicitly instead of vanishing.
ORPHAN_ASSIGN = {
    "People Management": "roles-and-collaboration",
    "Software Engineer": "roles-and-collaboration",
}


def main() -> None:
    ont = json.loads((ONT / "ontology.json").read_text(encoding="utf-8"))
    aliases = json.loads((ONT / "aliases.json").read_text(encoding="utf-8"))
    canon = lambda s: aliases.get(s, s)
    root = ont["root"]

    kids = collections.defaultdict(list)
    weight = {}
    for e in ont["edges"]:
        kids[e["parent"]].append(e["child"])
        weight[(e["parent"], e["child"])] = e["weight"]

    backing = collections.defaultdict(set)
    source_url = {}
    for f in sorted((ONT / "subgraphs").glob("*.json")):
        d = json.loads(f.read_text(encoding="utf-8"))
        source_url[d["doc_id"]] = d["source"]
        for p in d["paths"]:
            for n in p:
                backing[canon(n)].add(d["doc_id"])

    branches = kids[root]
    unmapped = [m for b in branches for m in kids[b] if m not in ASSIGN]
    unknown = [k for k in ASSIGN if not any(k in kids[b] for b in branches)]
    if unmapped or unknown:
        for m in sorted(set(unmapped)):
            print(f"UNMAPPED level-2 concept: {m}", file=sys.stderr)
        for k in sorted(unknown):
            print(f"ASSIGN names a concept that is not level-2: {k}", file=sys.stderr)
        raise SystemExit("mapping is incomplete — fix ASSIGN and re-run")

    def subtree(n, seen=None):
        seen = seen or set()
        out = [n]
        for c in kids.get(n, []):
            if c not in seen:
                seen.add(c)
                out += subtree(c, seen)
        return out

    guide_concepts: dict[str, list[tuple[str, str, int]]] = {g: [] for g in GUIDES}
    owner: dict[str, str] = {}
    duplicated: list[str] = []
    for branch in branches:
        for mid in kids[branch]:
            guide = ASSIGN[mid]
            for concept in subtree(mid):
                if concept in owner:
                    if owner[concept] != guide:
                        duplicated.append(concept)
                    continue
                owner[concept] = guide
                guide_concepts[guide].append((concept, mid, weight.get((branch, mid), 0)))

    for concept, guide in ORPHAN_ASSIGN.items():
        if concept in owner or concept not in ont["nodes"]:
            continue
        owner[concept] = guide
        guide_concepts[guide].append((concept, "off-backbone", 0))

    all_concepts = {n for n in ont["nodes"] if n != root and n not in branches}
    missing = sorted(all_concepts - set(owner))

    lines = [
        "# Guide coverage map",
        "",
        "Generated by `scripts/build_guide_mapping.py`. Do not edit by hand.",
        "",
        "Which ontology concepts each guide is responsible for. The six guides are cut by",
        "the decisions a project must make, so the mapping from the taxonomy's six branches",
        "is many-to-many. A concept absent from its guide is a gap; a section with no",
        "concept behind it is invention.",
        "",
    ]
    for gid, purpose in GUIDES.items():
        items = sorted(guide_concepts[gid], key=lambda t: (-t[2], t[1], t[0]))
        docs = set()
        for concept, _, _ in items:
            docs |= backing.get(concept, set())
        lines += [
            f"## `{gid}.md`",
            "",
            f"{purpose}",
            "",
            f"**{len(items)} concepts · {len(docs)} source articles**",
            "",
            "| Concept | Under | Articles |",
            "| --- | --- | --- |",
        ]
        for concept, mid, _ in items:
            lines.append(f"| {concept} | {mid} | {len(backing.get(concept, set()))} |")
        lines.append("")

    OUT.write_text("\n".join(lines), encoding="utf-8")

    print(f"[build_guide_mapping] {len(owner)} concepts across {len(GUIDES)} guides")
    for gid in GUIDES:
        items = guide_concepts[gid]
        docs = set()
        for concept, _, _ in items:
            docs |= backing.get(concept, set())
        print(f"  {gid:26s} {len(items):>3} concepts  {len(docs):>3} articles")
    if duplicated:
        print(f"  NOTE multi-parent concepts claimed by one guide only: "
              f"{len(set(duplicated))} ({', '.join(sorted(set(duplicated))[:4])}…)")
    if missing:
        raise SystemExit(f"concepts with no guide: {missing}")
    print(f"[build_guide_mapping] every concept assigned; written to {OUT}")


if __name__ == "__main__":
    main()
