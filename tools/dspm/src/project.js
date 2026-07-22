/**
 * `.claude/dspm/project.md` — the decisions taken at setup, and the phase the project is in.
 *
 * This file is what makes the scaffold live rather than static. Without it `dspm sync` would
 * have nothing to re-render from and `dspm phase` nothing to move, so re-running the tool
 * would mean re-answering the interview. It is dspm's state, which is why it sits beside the
 * guides in `.claude/dspm/` and not in `Docs/`, where the project's own documents live.
 */

import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { MODELS, FRAMEWORKS } from "./guides.js";

export const projectFile = (root) => path.join(root, ".claude", "dspm", "project.md");

/** Only ids are persisted. Labels are looked up, so they can never drift from the id. */
const FIELDS = [
  "name", "model", "framework", "language", "stack", "target", "template",
  "phase", "created", "guides_source", "guides_version",
];
const NOTES = "## Notes";

export const modelLabel = (id) => MODELS.find((m) => m.value === id)?.label ?? id;
export const frameworkLabel = (id) => FRAMEWORKS.find((f) => f.value === id)?.label ?? id;

/** Today, in the machine's own timezone. toISOString() is UTC and slides a day at night. */
export function today() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

const HISTORY = "## History";

/**
 * Table cells are escaped/unescaped around a literal `|`, the one character that would
 * otherwise be mistaken for a column boundary. A reason is free text someone typed under
 * `dspm phase`, so it is the one field that has to survive round-tripping unpredictable input.
 */
const escapeCell = (s) => String(s).replace(/\|/g, "\\|").replace(/\r?\n/g, " ").trim();
const unescapeCell = (s) => s.trim().replace(/\\\|/g, "|");

/**
 * phases.md: "Loop back deliberately and record which phase you re-entered and why;
 * unrecorded loops are how projects drift." `dspm phase` used to print that line and leave the
 * recording to a human. This table is what makes the tool do the recording instead — one row
 * per move, appended by `dspm phase` and never edited by hand.
 */
function renderHistory(history = []) {
  if (!history.length) {
    return `${HISTORY}\n\nNo phase moves yet. \`dspm phase <name>\` appends a row here.`;
  }
  const rows = history.map((h) =>
    `| ${h.when} | ${escapeCell(h.from)} | ${escapeCell(h.to)} | ${h.decision} | ${escapeCell(h.reason)} |`);
  return `${HISTORY}\n\n| When | From | To | Decision | Why |\n| --- | --- | --- | --- | --- |\n`
    + rows.join("\n");
}

/**
 * The inverse of renderHistory. Only a row whose first cell is a date can be a history entry —
 * that is what lets the header and the `---` separator row pass through unmatched without a
 * special case for either. Splitting on an unescaped `|` (not preceded by `\`) is what keeps a
 * reason containing its own `|` from being read as an extra column.
 */
function parseHistory(text) {
  const history = [];
  for (const line of text.split(/\r?\n/)) {
    if (!/^\|\s*\d{4}-\d{2}-\d{2}\s*\|/.test(line)) continue;
    const cells = line.split(/(?<!\\)\|/).slice(1, -1).map(unescapeCell);
    if (cells.length !== 5) continue;
    const [when, from, to, decision, reason] = cells;
    history.push({ when, from, to, decision, reason });
  }
  return history;
}

export function render(state, notes = "") {
  const front = FIELDS.filter((k) => state[k] != null).map((k) => `${k}: ${state[k]}`).join("\n");
  return `---
${front}
---

# ${state.name}

Setup decisions recorded by \`dspm\`. Edit \`phase\` with \`dspm phase <name>\` rather than by
hand, then run \`dspm sync\` to re-render the router block in \`CLAUDE.md\`.

| Decision | Value | Change it with |
| --- | --- | --- |
| Process model | ${modelLabel(state.model)} | re-run \`dspm init\` |
| Coordination framework | ${frameworkLabel(state.framework)} | re-run \`dspm init\` |
| Language | ${state.language ?? "—"} | re-run \`dspm init\` |
| Delivers | ${state.target ?? "—"} | re-run \`dspm init\` |
| Current phase | ${state.phase} | \`dspm phase <name>\` |
| Guides version | ${state.guides_version ?? "—"} | \`dspm sync\` |

## Phases

${state.phases.map((p) => `${p === state.phase ? "- [x]" : "- [ ]"} ${p}`).join("\n")}

${renderHistory(state.history)}

${NOTES}

${notes || "<!-- Anything the team wants to keep next to the setup decisions. dspm does not touch this. -->"}
`;
}

/**
 * Everything above `## Notes` is regenerated; everything below is carried across verbatim.
 * The file says dspm does not touch the notes, so it must not — a re-render that quietly
 * ate them would make the promise a lie and `dspm phase` a destructive command.
 */
export async function save(root, state) {
  const file = projectFile(root);
  let notes = "";
  try {
    const previous = await readFile(file, "utf8");
    const at = previous.indexOf(NOTES);
    if (at !== -1) notes = previous.slice(at + NOTES.length).trim();
  } catch { /* first write */ }

  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, render({ created: today(), ...state }, notes), "utf8");
  return file;
}

/** Read back what init recorded. Frontmatter is the contract; the prose below is for humans. */
export async function load(root) {
  let text;
  try {
    text = await readFile(projectFile(root), "utf8");
  } catch {
    // Whichever of the two reads better: a relative path climbing out of cwd with ".."
    // is longer and harder to read than just saying where the file should be.
    const abs = projectFile(root);
    const rel = path.relative(process.cwd(), abs);
    const shown = rel && !rel.startsWith("..") ? rel : abs;
    throw new Error(`No dspm project here. Expected ${shown} — run \`dspm init\` first.`);
  }
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  if (!m) throw new Error("project.md has no frontmatter — it may have been hand-edited past repair.");

  const state = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = /^(\w+):\s*(.*)$/.exec(line);
    if (kv) state[kv[1]] = kv[2].trim();
  }
  const phases = [...text.matchAll(/^- \[[ x]\] (.+)$/gm)].map((x) => x[1].trim());
  const history = parseHistory(text);
  return { ...state, phases, history };
}
