/**
 * Reading the guides by section, and searching them.
 *
 * The primitive underneath `find`, `read` and `checklist` is the same: a guide is not a file
 * so much as a list of addressable sections. Every section has a heading, a slug GitHub
 * would generate for it, and possibly explicit `<a id="...">` anchors placed by the
 * repository's own tooling — all of which are ways to name the same passage.
 *
 * This exists because the guides were shortened to be loadable one at a time, and then the
 * unit anyone actually wants turned out to be smaller still: not "phases.md" but "what does
 * data preparation owe". Returning the section rather than the file is the difference
 * between an answer costing 200 tokens and 5,000.
 */

const HEADING = /^(#{2,6})\s+(.*?)\s*$/;
const ANCHOR = /<a id="([^"]+)"><\/a>/g;

export const slug = (text) =>
  text.trim().toLowerCase().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-").replace(/^-|-$/g, "");

/** Strip markdown to what a reader sees, so matches and snippets are not full of syntax. */
export const plain = (s) =>
  s.replace(/<a id="[^"]+"><\/a>/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*`_]/g, "")
    .trim();

/**
 * Split a guide into its addressable sections.
 *
 * A section runs from its heading to the next heading of any level — nesting is not
 * collapsed, because `### Scrum` is the answer to a Scrum question and folding it into
 * `## Agile frameworks` would hand back four times as much text as was asked for.
 */
export function sections(markdown, guideId) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const found = [];
  let current = null;

  for (const line of lines) {
    const h = HEADING.exec(line);
    if (h) {
      if (current) found.push(current);
      current = {
        guide: guideId,
        level: h[1].length,
        heading: h[2],
        anchors: [slug(h[2])],
        body: [],
      };
      continue;
    }
    if (!current) continue;               // frontmatter and any preamble
    for (const m of line.matchAll(ANCHOR)) current.anchors.push(m[1]);
    if (!/^\s*<a id="[^"]+"><\/a>\s*$/.test(line)) current.body.push(line);
  }
  if (current) found.push(current);

  return found.map((s) => ({
    ...s,
    // The first anchor is the one to cite: a heading's own slug is stable and readable,
    // and an explicit anchor only exists where the heading does not name the concept.
    anchor: s.anchors[0],
    text: plain(s.body.join("\n")).replace(/\n{3,}/g, "\n\n").trim(),
  }));
}

/** Every section of every guide, in one list. */
export function index(guides) {
  return Object.entries(guides)
    .filter(([name]) => name.endsWith(".md") && name !== "README.md")
    .flatMap(([name, text]) => sections(text, name.replace(/\.md$/, "")));
}

const STOP = new Set([
  "the", "a", "an", "and", "or", "but", "of", "to", "in", "on", "for", "with", "is", "are",
  "be", "do", "does", "how", "what", "when", "where", "which", "who", "why", "i", "we", "you",
  "it", "at", "by", "from", "as", "that", "this", "should", "can", "my", "me",
]);

/**
 * Query terms, each as a word-start pattern over a crude stem.
 *
 * Without this, "when do I stop *preparing* data" does not match the section headed "Data
 * *Preparation*" — the one section that answers it — and the search returns its second-best
 * result while looking like it worked. Truncating a long word to five characters covers the
 * endings that actually differ in this corpus: preparing/preparation, modelling/modeling,
 * deploy/deployment, stakeholder/stakeholders. Anchoring at a word start keeps "model" out
 * of "remodel".
 */
const terms = (q) =>
  q.toLowerCase().split(/[^\w-]+/)
    .filter((w) => w.length > 2 && !STOP.has(w))
    .map((w) => {
      const stem = w.length > 6 ? w.slice(0, 5) : w;
      return { word: w, re: new RegExp(`\\b${stem.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "g") };
    });

/**
 * Score a section against the query.
 *
 * A hit in the heading counts for much more than one in the body: a section titled "Data
 * Preparation" is about data preparation, whereas a section that mentions it in passing is
 * not the answer. Sections that match more distinct terms rank above sections that repeat
 * one term, which is what stops a long section winning purely by being long.
 */
function score(section, wanted) {
  const heading = section.heading.toLowerCase();
  const body = section.text.toLowerCase();
  let points = 0;
  let matched = 0;
  let inHeadings = 0;

  for (const { re } of wanted) {
    const inHeading = new RegExp(re.source).test(heading);
    const hits = (body.match(re) ?? []).length;
    if (!inHeading && !hits) continue;
    matched += 1;
    if (inHeading) inHeadings += 1;
    points += (inHeading ? 25 : 0) + Math.min(hits, 5);
  }
  if (matched === 0) return { points: 0, relevant: false };

  /**
   * Relevance, not just a non-zero score.
   *
   * A search that always returns something is a search that lies. Asking about Kubernetes
   * ingress otherwise returns CRISP-DM, because "controller" and "tuning" brush against
   * "version control" and "hyperparameter tuning" — five plausible-looking results for a
   * subject the corpus does not cover at all.
   *
   * So a section has to either be *titled* with something asked about, or contain every
   * term. One incidental word in a long section is not an answer.
   */
  const relevant = inHeadings > 0 || matched === wanted.length;
  return {
    points: points + (matched === wanted.length ? 20 : 0) + matched * 3,
    relevant,
  };
}

/** The sentence that earned the match, with a little context around it. */
function snippet(section, wanted, width = 240) {
  // Prose only. A table row is unreadable out of context — "| Role | Owns the call on |" is
  // not a snippet — and so are list markers and the leftovers of a heading.
  const prose = section.text
    .split("\n")
    .filter((l) => !/^\s*[|>#-]/.test(l) && l.trim())
    .join(" ");

  const sentences = prose.split(/(?<=[.!?])\s+/).filter((s) => s.trim().length > 30);
  let best = sentences[0] ?? prose;
  let bestHits = -1;
  for (const s of sentences) {
    const low = s.toLowerCase();
    const hits = wanted.filter(({ re }) => new RegExp(re.source).test(low)).length;
    if (hits > bestHits) { best = s; bestHits = hits; }
  }
  best = (best ?? "").replace(/\s+/g, " ").trim();
  return best.length > width ? `${best.slice(0, width - 1)}…` : best;
}

export function find(guides, query, { limit = 5 } = {}) {
  const wanted = terms(query);
  if (!wanted.length) return [];
  return index(guides)
    .map((s) => ({ section: s, ...score(s, wanted) }))
    .filter((r) => r.relevant)
    .sort((a, b) => b.points - a.points)
    .slice(0, limit)
    .map(({ section, points }) => ({
      guide: section.guide,
      anchor: section.anchor,
      heading: section.heading,
      cite: `${section.guide}.md#${section.anchor}`,
      snippet: snippet(section, wanted),
      score: points,
    }));
}

const norm = (s) => s.toLowerCase().replace(/[^a-z]/g, "");

/**
 * What a phase owes, read out of `phases.md`.
 *
 * Every phase section there ends in a **Done when:** line, which is the whole reason this
 * is mechanisable: the guide already states the closing criterion in a consistent place, so
 * the tool can hand it back instead of a person remembering to look. The items above it are
 * what the phase produces.
 *
 * Returns null rather than guessing when the project's process model names a phase the
 * guide does not cover — TDSP's "Customer Acceptance" has no section, and inventing one
 * would be the tool asserting something the corpus never said.
 */
export function phaseBrief(phasesMd, phaseName) {
  const all = sections(phasesMd, "phases");
  const wanted = norm(phaseName);
  const section = all.find((s) => norm(s.heading) === wanted)
    ?? all.find((s) => norm(s.heading).startsWith(wanted))
    ?? all.find((s) => wanted.startsWith(norm(s.heading)) && s.heading.length > 6);
  if (!section) return null;

  const doneWhen = /\*\*Done when:\*\*\s*([\s\S]*?)(?:\n\n|$)/.exec(section.body.join("\n"));

  /**
   * Numbered items and bold-led bullets are how this guide states deliverables. They wrap
   * across lines, so a continuation has to be joined back on: taking only the first line
   * turns "a KPI such as time saved per user per session" into "a KPI such as", which reads
   * as a truncated thought rather than a deliverable.
   */
  const ITEM = /^\s*(\d+\.|[-*])\s+\*\*/;
  const produces = [];
  let building = null;
  for (const raw of section.body) {
    if (ITEM.test(raw)) {
      if (building) produces.push(building);
      building = plain(raw).replace(/^\s*(\d+\.|[-*])\s*/, "").trim();
    } else if (building && /^\s+\S/.test(raw)) {
      building = `${building} ${plain(raw)}`.replace(/\s+/g, " ").trim();
    } else if (building) {
      produces.push(building);
      building = null;
    }
  }
  if (building) produces.push(building);

  return {
    phase: section.heading,
    guide: "phases",
    anchor: section.anchor,
    cite: `phases.md#${section.anchor}`,
    produces,
    doneWhen: doneWhen ? plain(doneWhen[1]).replace(/\s+/g, " ").trim() : null,
  };
}

/**
 * Resolve `phases`, `phases.md`, `phases#modeling` or `phases.md#modeling` to a section or
 * a whole guide. Being forgiving here is the point: the citation format the guides use
 * internally should be paste-able straight back into the tool.
 */
export function read(guides, reference) {
  const [rawFile, anchor] = String(reference).split("#");
  const id = rawFile.replace(/\.md$/, "");
  const text = guides[`${id}.md`];
  if (!text) {
    const known = Object.keys(guides).filter((k) => k.endsWith(".md") && k !== "README.md");
    throw new Error(`No guide called ${id}. Try one of: ${known.map((k) => k.replace(/\.md$/, "")).join(", ")}`);
  }
  if (!anchor) return { guide: id, anchor: null, heading: null, text: plain(text) };

  const section = sections(text, id).find((s) => s.anchors.includes(anchor));
  if (!section) {
    throw new Error(`${id}.md has no section #${anchor}. Run \`dspm find\` to locate one.`);
  }
  return {
    guide: id,
    anchor: section.anchor,
    heading: section.heading,
    text: section.text,
  };
}
