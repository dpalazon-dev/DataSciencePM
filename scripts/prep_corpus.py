#!/usr/bin/env python3
"""Turn the Apify crawl exports into the filtered corpus the ontology was induced from.

    python scripts/prep_corpus.py <export.csv> [<export.csv> ...] [--out DIR]

Each export is a CSV with `url` and `markdown` columns. This writes one `.md` per surviving
document plus a `manifest.json` recording provenance, character counts and what was trimmed.

The corpus is **input, not content**: it is not committed. This script is, because the
filtering decisions in it are the reproducible part, and reconstructing them from prose in
NOTES.md would be error-prone. Every rule below cost a diagnosis:

- **Navigation and legal noise.** About a third of the primary crawl is category, author, tag
  and blog archives plus terms-of-service and privacy boilerplate. Left in, it poisons
  induction.
- **Root-level archive pages.** `/agile/`, `/team/`, `/life-cycle/` and friends are WordPress
  category listings that happen to sit at the site root, so the path filter misses them.
  They are excluded at aggregation instead — see ontology/subgraphs_excluded/README.md — and
  are kept here because the exclusion is a graph-level decision with its own record.
- **A vendor product blurb.** The IBM SPSS Modeler page describes a product feature, not the
  domain.
- **Bibliography tails.** Citation lists introduce phantom concepts from paper titles and
  author names. Two different shapes: a heading, and Wikipedia's headingless numbered list.
- **The third export is allowlisted, not filtered.** It mixes 194 rows of GitHub repository
  web UI with vendor and community blogs, most of it outside the decided scope of project
  management, methodologies, life cycles and frameworks. With material that heterogeneous,
  enumerating what enters is safer than enumerating what leaves.
"""

from __future__ import annotations

import argparse
import csv
import json
import re
from pathlib import Path
from urllib.parse import urlparse

# Only these URLs are taken from an export that is not a datascience-pm.com crawl and is not
# the small authoritative-sources export. Everything else in such a file is dropped.
ALLOWLIST = {
    "https://ml-ops.org/",
    "https://ml-ops.org/content/motivation",
    "https://ml-ops.org/content/phase-zero",
    "https://ml-ops.org/content/end-to-end-ml-workflow",
    "https://ml-ops.org/content/three-levels-of-ml-software",
    "https://ml-ops.org/content/mlops-principles",
    "https://ml-ops.org/content/crisp-ml",
    "https://ml-ops.org/content/mlops-stack-canvas",
    "https://ml-ops.org/content/model-governance",
    "https://github.com/Azure/Azure-TDSP-ProjectTemplate",
}
ALLOWLIST_NORM = {u.rstrip("/") for u in ALLOWLIST}

JUNK_PATH = re.compile(
    r"^/$|^/about/|^/author/|^/category/|^/tag/|^/blog/|^/videos/|^/channel/"
    r"|privacy-policy|terms-of-service"
)
JUNK_URL = re.compile(r"ibm\.com/docs/en/spss-modeler")

# A references section closing a document is a first-order heading. ml-ops.org uses
# "##### Further reading" as a per-section box, and treating that as the tail ate half an
# article — so the level is constrained, and so is the position.
REF_TAIL = re.compile(
    r"^#{1,3}\s*(References|External links|Further reading|Notes|Citations|Bibliography)\s*$",
    re.MULTILINE | re.IGNORECASE,
)
REF_TAIL_MIN_POS = 0.60
# Apify flattens Wikipedia and leaves the reference list without a heading. The reliable
# marker is the "#cite_ref-" backlink, which appears only inside the list itself; in-body
# citations use "#cite_note-". "See also" is deliberately kept — it is relation signal.
CITE_TAIL = re.compile(r"^.*#cite_ref-", re.MULTILINE)

PRIMARY_HOST = "datascience-pm.com"


def slug_for(url: str) -> str:
    u = urlparse(url)
    if PRIMARY_HOST in u.netloc:
        return u.path.strip("/").replace("/", "-") or "index"
    host = u.netloc.replace("www.", "").split(".")[0]
    tail = [s for s in u.path.strip("/").split("/") if s]
    return f"ext-{host}-{tail[-1] if tail else 'index'}".lower()[:80]


def trim_tail(md: str) -> tuple[str, int]:
    original = len(md)
    cuts = []
    if m := REF_TAIL.search(md):
        if m.start() >= REF_TAIL_MIN_POS * original:
            cuts.append(m.start())
    if m := CITE_TAIL.search(md):
        cuts.append(m.start())
    if cuts:
        md = md[: min(cuts)].rstrip()
    return md, original - len(md)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("exports", nargs="+", type=Path, help="Apify CSV exports")
    ap.add_argument("--out", type=Path,
                    default=Path(__file__).resolve().parent.parent / ".corpus",
                    help="output directory (default: .corpus/ at the repo root, git-ignored)")
    args = ap.parse_args()

    csv.field_size_limit(10_000_000)
    docs_dir = args.out / "docs"
    docs_dir.mkdir(parents=True, exist_ok=True)
    for f in docs_dir.glob("*.md"):
        f.unlink()

    manifest: list[dict] = []
    dropped = 0

    for path in args.exports:
        with path.open(encoding="utf-8-sig", newline="") as fh:
            rows = list(csv.DictReader(fh))
        hosts = {urlparse(r["url"]).netloc for r in rows}
        # An export that is neither the primary crawl nor a handful of curated sources is
        # taken by allowlist only.
        allowlisted = len(rows) > 50 and not any(PRIMARY_HOST in h for h in hosts)
        kind = ("primary" if any(PRIMARY_HOST in h for h in hosts)
                else "methodology" if allowlisted else "supplementary")

        for row in rows:
            url = row["url"].strip()
            if allowlisted and url.rstrip("/") not in ALLOWLIST_NORM:
                dropped += 1
                continue
            if JUNK_PATH.search(urlparse(url).path) or JUNK_URL.search(url):
                dropped += 1
                continue
            md, trimmed = trim_tail(row["markdown"])
            slug = slug_for(url)
            (docs_dir / f"{slug}.md").write_text(md, encoding="utf-8")
            manifest.append({
                "doc_id": slug, "source": url, "chars": len(md),
                "corpus": kind, "ref_tail_trimmed": trimmed,
            })

    (args.out / "manifest.json").write_text(
        json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")

    by_kind: dict[str, list[dict]] = {}
    for m in manifest:
        by_kind.setdefault(m["corpus"], []).append(m)
    for kind, items in sorted(by_kind.items()):
        print(f"  {kind:14s} {len(items):>3} docs  {sum(i['chars'] for i in items):>9,} chars")
    print(f"  {'TOTAL':14s} {len(manifest):>3} docs  "
          f"{sum(m['chars'] for m in manifest):>9,} chars   ({dropped} dropped)")
    for m in manifest:
        if m["ref_tail_trimmed"]:
            print(f"    trimmed bibliography: {m['doc_id']} (-{m['ref_tail_trimmed']:,})")
    print(f"\n[prep_corpus] {args.out}")


if __name__ == "__main__":
    main()
