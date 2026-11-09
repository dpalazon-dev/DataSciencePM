/**
 * The skill dspm installs at `.claude/skills/data-science-pm/SKILL.md`.
 *
 * This is where the routing table belongs. The best-practices guide is direct about it:
 * "CLAUDE.md is loaded every session, so only include things that apply broadly. For domain
 * knowledge or workflows that are only relevant sometimes, use skills instead. Claude loads
 * them on demand without bloating every conversation." Six guides on running a data science
 * project are exactly that — relevant when the question comes up, dead weight otherwise.
 *
 * So the split is by *when the knowledge is needed*, not by topic:
 *
 * - **CLAUDE.md** keeps what is true of every turn in this project: which method it runs,
 *   which phase it is in, and the two rules whose violation cannot be undone.
 * - **This skill** carries the routing — which guide answers which question — and loads
 *   only when a data science project question is actually being asked.
 *
 * The guides themselves stay in `.claude/dspm/`, not inside the skill directory, because
 * dspm owns that folder and keeps `project.md` beside them. The skill is a thin entry point
 * to files it does not own.
 *
 * The same split applies to the CLI. CLAUDE.md names `find`/`read`/`check` in one line so an
 * agent knows there is something to look for; it does not explain them, because "how to
 * search the guides" is exactly the kind of only-sometimes-relevant knowledge this file
 * exists to hold. So the runnable examples live here, not there — the "Ask before you read"
 * section below, which an agent copies rather than reconstructs from a description.
 */

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

export const SKILL_DIR = ".claude/skills/data-science-pm";

/**
 * The description is the whole discoverability mechanism — it is what Claude matches a
 * prompt against to decide the skill is relevant. So it names the questions it answers
 * rather than describing itself, and it says the words someone would actually use.
 */
const DESCRIPTION =
  "Running a data science or machine learning project: choosing a life cycle such as " +
  "CRISP-DM or TDSP, what each phase must produce and when it is finished, how to lay out " +
  "the repository and which documents to keep, which roles the team needs and who owns " +
  "what, success metrics, risk and ethics questions, slicing delivery and MVPs, and " +
  "running AI or GenAI work. Use when planning, structuring, reviewing or unblocking data " +
  "science work, or when a project decision has no obvious owner.";

export function renderSkill({ routing, guideDir, model_label, phase }) {
  const rows = routing.map((r) => `| \`${guideDir}/${r.file}\` | ${r.when} |`).join("\n");

  return `---
name: data-science-pm
description: ${DESCRIPTION}
---

# Data science project management

Six guides, distilled from 79 crawled articles and structured by an induced ontology. This
project runs **${model_label}** and is currently in **${phase}**; the decisions behind that
are in \`${guideDir}/project.md\`.

## Which one to read

**Read one, not seven.** Each is ~2,500 words and they are written to be loaded individually.

| Read | When you are… |
| --- | --- |
${rows}

## Ask before you read

A whole guide is 2,500 words; most questions cost 200. Search before opening one:

\`\`\`
$ dspm find "when do I stop preparing data"
phases.md#data-preparation
  Data Preparation
  Preparation errors propagate: bad data here becomes wrong insight later.
\`\`\`

Query terms are stemmed, so "prepar**ing**" still reaches a section headed "Data
Prepar**ation**". What \`find\` prints as a citation is exactly what \`read\` takes as an
argument — a section, not the file:

\`\`\`
$ dspm read phases.md#data-preparation
\`\`\`

Two more before treating an answer as final:

\`\`\`
$ dspm check       # audit the project against the guides; exits 1 on an error
$ dspm checklist   # what the current phase owes, and what closes it
\`\`\`

All four read this project's installed guides in \`${guideDir}/\`, not a clone elsewhere, so a
citation always resolves to text the project actually has.

## How to cite them

Concepts are addressable by anchor, so point at the idea rather than the file:
\`${guideDir}/methodology.md#crisp-dm\`, \`${guideDir}/practices.md#minimum-viable-product-mvp\`.
Every guide opens with an **At a glance** block carrying its operative advice — someone who
reads only that block should still act correctly.

Sections are as long as the evidence behind them. CRISP-DM has 28 source articles and earns
paragraphs; KDDS has 2 and earns a clause. A short section is not an oversight.

## What they will not do

They describe how to run the project, not how to write the model. For library or framework
questions, read the code. Where a guide's advice conflicts with something this project has
already decided in \`${guideDir}/project.md\`, the project's decision wins — the guides are
defaults, not policy.
`;
}

export async function install(root, { routing, guideDir, model_label, phase }) {
  const dir = path.join(root, SKILL_DIR);
  await mkdir(dir, { recursive: true });
  await writeFile(
    path.join(dir, "SKILL.md"),
    renderSkill({ routing, guideDir, model_label, phase }),
    "utf8",
  );
  return `${SKILL_DIR}/SKILL.md`;
}
