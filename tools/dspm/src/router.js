/**
 * The block dspm writes into a project's CLAUDE.md.
 *
 * It is a **router, not a dump**. Pasting the six guides would be roughly 30k tokens and
 * would spend a project's context before any work started — which is the whole reason the
 * guides were held to 2,500 words each. So the block says *when to read which file*, and
 * the agent loads one on demand.
 *
 * It is delimited so re-running the installer replaces it instead of appending a second
 * copy, and so nothing the project wrote around it is ever touched.
 */

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export const START = "<!-- dspm:start -->";
export const END = "<!-- dspm:end -->";

export function renderBlock({ routing, model_label, framework_label, phase, guideDir }) {
  const rows = routing
    .map((r) => `| \`${guideDir}/${r.file}\` | ${r.when} |`)
    .join("\n");

  return `${START}
## Data science project guides

This project follows **${model_label}**${framework_label && framework_label !== "None for now" ? ` with **${framework_label}**` : ""}.
Current phase: **${phase}**. Setup decisions are in \`.claude/dspm/project.md\`.

Read the guide that fits the task. **Do not read all six** — each is ~2,500 words and they
are meant to be loaded one at a time.

| Read | When you are… |
| --- | --- |
${rows}

Concepts are addressable by anchor, so prefer \`${guideDir}/methodology.md#crisp-dm\` over
citing a whole file when you mean one idea.

Two rules from \`project-structure.md\` are not negotiable in this repository:
\`Sample_Data/\` holds small samples only — never real raw or processed data — and \`tests/\`
is a first-class top-level folder.
${END}`;
}

/**
 * Insert or replace the block, leaving everything else alone.
 * Returns what happened, because "created a CLAUDE.md" and "edited yours" deserve different
 * things said to the user.
 */
export async function write(claudeMdPath, block, { projectName }) {
  let existing = null;
  try {
    existing = await readFile(claudeMdPath, "utf8");
  } catch { /* no CLAUDE.md yet */ }

  if (existing == null) {
    const scaffolded = `# ${projectName}

<!-- Written by \`dspm init\`. Everything outside the dspm markers is yours to edit; dspm
     will not touch it. Describe the project, its conventions, and how to run things here. -->

${block}
`;
    await writeFile(claudeMdPath, scaffolded, "utf8");
    return "created";
  }

  const start = existing.indexOf(START);
  const end = existing.indexOf(END);

  if (start !== -1 && end !== -1 && end > start) {
    const next = existing.slice(0, start) + block + existing.slice(end + END.length);
    if (next === existing) return "unchanged";
    await writeFile(claudeMdPath, next, "utf8");
    return "replaced";
  }

  // One marker without the other means someone edited the block by hand and cut it in half.
  // Appending would duplicate it and replacing would need a guess about where it ends.
  if (start !== -1 || end !== -1) {
    throw new Error(
      `${path.basename(claudeMdPath)} has one dspm marker but not the other. Repair it by ` +
      `hand — refusing to guess where the block ends.`,
    );
  }

  await writeFile(claudeMdPath, `${existing.replace(/\s*$/, "")}\n\n${block}\n`, "utf8");
  return "appended";
}
