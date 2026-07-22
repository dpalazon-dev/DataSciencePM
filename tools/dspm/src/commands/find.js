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
import { accent, bold, dim, emitData, resolveFormat } from "../ui.js";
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

  emitData(results, format, (rows) =>
    rows.flatMap((r) => [
      `${accent(r.cite)}`,
      `  ${bold(r.heading)}`,
      `  ${dim(r.snippet)}`,
      "",
    ]).slice(0, -1));
  return 0;
}
