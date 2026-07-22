/**
 * `dspm deep [path]` — prepare the judgement `check` cannot make.
 *
 * `check` measures the shape of compliance: a file exists, a TODO count is zero. It cannot
 * tell "hours saved per analyst per week" from "improve retention" written where a KPI
 * belongs, and a green `check` next to a criterion nobody could ever fail manufactures
 * exactly the false confidence practices.md warns about. Judging whether words are
 * measurable, or whether a hypothesis could come out false, is a language task — and dspm
 * stays zero-dependency on purpose, so it never calls out to do that judging itself (see the
 * repository CLAUDE.md). This command does the other half of the job instead: it reads the
 * project's own words and pairs each one with the guide's own rubric, cited, so the agent
 * already working in the project can do the judging and report back.
 *
 * The brief is the answer this command was asked for, so it is what emitData sends to
 * stdout — in both formats. Only the reminder that a brief is not a verdict is confined to
 * the text rendering; `--json` stays exactly the data a program asked for.
 */

import path from "node:path";
import { readdir, readFile } from "node:fs/promises";
import * as project from "../project.js";
import { accent, bold, dim, emitData, resolveFormat, sym } from "../ui.js";
import { resolveSource, loadGuides } from "../guides.js";
import { buildBrief } from "../deep.js";

const read = async (p) => { try { return await readFile(p, "utf8"); } catch { return null; } };

/** Every experiment design `dspm doc experiment [name]` may have started, oldest name first. */
async function findExperiments(root) {
  const dir = path.join(root, "Docs", "Model");
  let names;
  try { names = await readdir(dir); } catch { return []; }

  const found = [];
  for (const name of names.filter((n) => /^experiment(-.*)?\.md$/i.test(n)).sort()) {
    const text = await read(path.join(dir, name));
    if (text != null) found.push({ path: path.posix.join("Docs/Model", name), text });
  }
  return found;
}

export default async function deep(target, flags) {
  const root = path.resolve(target ?? ".");
  const format = resolveFormat(flags);

  // deep reads Docs/ directly and works even where init never ran — a project state gives
  // a nicer label, not a precondition, so a missing one is not fatal here the way it is for
  // `checklist`, which cannot say what phase it is in without it.
  let state = null;
  try { state = await project.load(root); } catch { /* fine without one */ }

  const source = await resolveSource({ guidesPath: flags.guides, projectRoot: root });
  const guides = await loadGuides(source);

  const charterMd = await read(path.join(root, "Docs", "Project", "Charter.md"));
  const experiments = await findExperiments(root);

  const brief = buildBrief({ projectName: state?.name, guides, charterMd, experiments });

  emitData(brief, format, render);
  return 0;
}

function render(brief) {
  const lines = [
    bold(`Judging brief — ${brief.items.length} item${brief.items.length === 1 ? "" : "s"} for an agent to evaluate.`),
    dim("dspm asks a question here; it does not answer one. Read each item against its own"),
    dim("criterion below and report what you find — that is the deliverable, not this text."),
    "",
  ];

  for (const item of brief.items) {
    const exists = item.source.exists !== false;
    lines.push(`${accent(sym("bullet"))} ${bold(item.subject)}  ${dim(`(${item.source.file}${exists ? "" : " — not written yet"})`)}`);
    for (const f of Object.values(item.fields)) {
      const shown = f.text ?? "(nothing recorded)";
      lines.push(`    ${dim(`${f.label}:`)} ${f.present ? shown : dim(shown)}`);
    }
    lines.push(`    ${dim(sym("branch"))} ${accent(item.criterion.cite)}`);
    lines.push(`      ${dim(item.criterion.text)}`);
    lines.push(`    ${dim("Judge:")} ${item.judge}`);
    lines.push(`    ${dim("Fails like:")} ${item.failing_example}`);
    lines.push("");
  }

  lines.push(dim(brief.disclaimer));
  return lines;
}
