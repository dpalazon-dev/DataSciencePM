/**
 * `dspm find <question>` — locate the passage that answers it.
 *
 * The command that changes what the repository is for. Until now the guides were installed
 * and whoever wanted them read a whole one; this returns the section, cited by anchor, so
 * the answer costs a paragraph instead of 2,500 words. That matters most for the consumer
 * the guides were written for — an agent working inside a project, whose context is the
 * scarce resource.
 *
 * Results are the answer to the question asked, so they go to stdout. Everything about
 * *how* the search went stays on stderr, which is what keeps `--json | jq` clean.
 */

import * as ask from "../ask.js";
import { PALETTE, accent, bold, canvasWidth, dim, emitData, ink, resolveFormat, wrap } from "../ui.js";
import { quote } from "../art.js";
import { resolveSource, loadGuides } from "../guides.js";
import { find as search } from "../search.js";

export default async function find(query, target, flags) {
  if (!query) throw new Error('Nothing to search for. Try: dspm find "when to stop data preparation"');

  const format = resolveFormat(flags);
  const limit = Number.parseInt(flags.limit ?? "5", 10);
  if (!Number.isInteger(limit) || limit < 1) throw new Error(`--limit must be a positive number`);

  const source = await resolveSource({ guidesPath: flags.guides, projectRoot: target });
  const guides = await loadGuides(source);
  const results = search(guides, query, { limit });

  if (!results.length) {
    // Not an error: "the guides do not cover this" is a real and useful answer, and the
    // corpus is one website plus five external sources, not everything ever written.
    ask.warn(`Nothing in the guides matches ${JSON.stringify(query)}.`);
    ask.under("They cover process, phases, structure, roles, practices and AI delivery.");
    emitData([], format, () => []);
    return 0;
  }

  // A result is a heading, the citation to quote it by, and the passage — in that order, and
  // visibly one block. The passage sits behind a gutter and is wrapped by us: left to the
  // terminal it would wrap back to column zero, and three results would run together into one
  // grey paragraph with the citations floating loose above it.
  emitData(results, format, (rows) =>
    rows.flatMap((r, i) => [
      `${ink(PALETTE.spring)(`${i + 1}`.padStart(2))} ${bold(r.heading)}`,
      `   ${accent(r.cite)}`,
      ...quote(wrap(r.snippet, canvasWidth() - 8).map(dim), { indent: "   " }),
      "",
    ]).slice(0, -1));
  return 0;
}
