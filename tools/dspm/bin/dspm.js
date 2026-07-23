#!/usr/bin/env node
/**
 * dspm — scaffold a data science project and install the guides its CLAUDE.md routes to.
 *
 * Three commands and five flags, deliberately. The decisions live in the guided setup, not
 * in a flag surface someone has to read `--help` to navigate; the flags exist so a
 * non-interactive caller — an agent, a script, CI — can answer the same questions.
 */

import { parseArgs } from "node:util";
import * as ask from "../src/ask.js";
import { PALETTE, accent, bold, canvasWidth, dim, emit, ink, pad, wrap } from "../src/ui.js";
import { banner, heading } from "../src/art.js";
import { VERSION } from "../src/version.js";
import init from "../src/commands/init.js";
import sync from "../src/commands/sync.js";
import phase from "../src/commands/phase.js";
import find from "../src/commands/find.js";
import read from "../src/commands/read.js";
import check from "../src/commands/check.js";
import checklist from "../src/commands/checklist.js";
import doc from "../src/commands/doc.js";
import deep from "../src/commands/deep.js";

/**
 * Help as data rather than as one string, so it can be drawn.
 *
 * The string version was already a table — two columns, aligned by counting spaces by hand.
 * Making the columns real means the terminal's width decides the gutter instead of whoever
 * last edited the text, and it means a command name can be coloured without an escape
 * sequence appearing in the middle of a paragraph.
 */
const COMMANDS = [
  ["init", "[path]", "interview, then scaffold the project and install the guides"],
  ["sync", "[path]", "refresh the guides and re-render the CLAUDE.md router block"],
  ["phase", "[name]", "show the phases, or move to one"],
  ["find", "<question>", "find the passage that answers it, cited by anchor"],
  ["read", "<ref>", "print a guide, or one section: read phases.md#modeling"],
  ["check", "[path]", "audit the project against the guides; exits 1 on an error"],
  ["checklist", "[phase]", "what the phase owes, and what closes it"],
  ["doc", "[type] [name]", "start a document the guides prescribe"],
  ["deep", "[path]", "prepare a judging brief: what check cannot measure by counting"],
];

const FLAGS = [
  ["Options for init", [
    ["--name <name>", "project name"],
    ["--model <id>", "crisp-dm | crisp-ml-q | tdsp | domino"],
    ["--framework <id>", "data-driven-scrum | scrum | kanban | none"],
    ["--team <id>", "solo | small | multi — who is doing the work"],
    ["--data <id>", "have | extract | collect | none"],
    ["--sensitivity <id>", "none | personal | regulated"],
    ["--deliverable <id>", "answer | analysis | dataset | dashboard | pipeline | api | handover"],
    ["--replaces <id>", "manual | judgement | rules | model | vendor | nothing"],
    ["--delivery <id>", "continuous | gated | unsettled"],
  ]],
  ["Overrides for what init would otherwise derive", [
    ["--model, --framework, --template, --target, --language", ""],
    ["--stack <id>", "analysis | classical-ml | deep-learning | nlp-llm | forecasting "
      + "| data-engineering | serving | mlops | minimal — by role, not by library"],
  ]],
  ["Options for phase", [
    ["--reason <text>", "why the phase moved; recorded in project.md"],
  ]],
  ["Options for find, read and deep", [
    ["--format text|json", "output format; --json is shorthand for --format json"],
    ["--limit <n>", "how many results find returns (default 5)"],
  ]],
  ["Options for check", [
    ["--all", "show passing rules too, not only failures"],
    ["", "rules are configured per project in .dspmrc.json"],
  ]],
  ["Anywhere", [
    ["--guides <path>", "use guides from here instead of a clone or GitHub"],
    ["--yes", "take defaults and ask nothing, even on a terminal"],
    ["--help, --version", ""],
  ]],
];

/** Paragraphs, wrapped to the terminal at render time rather than to 80 columns by hand. */
const CLOSING = [
  "Status goes to stderr and data to stdout, so `dspm find X --json | jq` is clean.",
  "Run it with no terminal attached and it asks nothing: pass --name/--model/--framework "
  + "and the charter is written as a template for a human to fill in.",
];

/**
 * Help goes to stdout, which is why the banner is asked about stdout: `dspm --help | less`
 * gets the words and none of the pixel art, and `dspm --help` on a terminal gets both.
 */
function help() {
  const out = [...banner({ version: VERSION, tagline: "data science project scaffolding", stream: process.stdout })];

  /**
   * One two-column row, wrapped rather than allowed to run past the edge.
   *
   * The old help was written to fit eighty columns and several lines missed by ten. Wrapping
   * here rather than trimming the prose is the version that survives the next flag being
   * added, and the second line lands under the first column's text instead of at the margin,
   * so a two-line description still reads as one entry.
   */
  const row = (label, what, labelWidth) => {
    const room = Math.max(24, canvasWidth() - labelWidth - 5);
    const [first = "", ...rest] = what ? wrap(what, room) : [];
    const gap = " ".repeat(labelWidth + 5);
    return [
      `  ${pad(label, labelWidth)}   ${dim(first)}`.trimEnd(),
      ...rest.map((l) => `${gap}${dim(l)}`),
    ];
  };

  const w = Math.max(...COMMANDS.map(([name, args]) => name.length + args.length + 1));
  out.push(...heading("Commands"));
  for (const [name, args, what] of COMMANDS) {
    out.push(...row(`${ink(PALETTE.spring)(bold(name))} ${dim(args)}`, what, w));
  }

  for (const [group, rows] of FLAGS) {
    out.push(...heading(group, { color: PALETTE.iris }));
    // Measured over the flags that fit the column, so one long line — the list of override
    // flags, which has no description anyway — cannot push every other row's text off the
    // right-hand side.
    const fits = rows.map(([flag]) => flag.length).filter((n) => n <= 22);
    const fw = fits.length ? Math.max(...fits) : 22;
    for (const [flag, what] of rows) {
      if (!what) out.push(`  ${accent(flag)}`);
      else if (flag.length > fw) out.push(`  ${accent(flag)}`, ...row("", what, fw));
      else out.push(...row(accent(flag), what, fw));
    }
  }

  out.push("", ...CLOSING.flatMap((p) => [...wrap(p, canvasWidth()).map(dim), ""]));
  return `${out.join("\n")}\n`;
}

const OPTIONS = {
  name: { type: "string" },
  model: { type: "string" },
  framework: { type: "string" },
  template: { type: "string" },
  team: { type: "string" },
  data: { type: "string" },
  sensitivity: { type: "string" },
  deliverable: { type: "string" },
  replaces: { type: "string" },
  delivery: { type: "string" },
  reason: { type: "string" },
  language: { type: "string" },
  stack: { type: "string" },
  target: { type: "string" },
  guides: { type: "string" },
  format: { type: "string" },
  json: { type: "boolean", default: false },
  limit: { type: "string" },
  all: { type: "boolean", default: false },
  force: { type: "boolean", default: false },
  yes: { type: "boolean", default: false },
  help: { type: "boolean", short: "h", default: false },
  version: { type: "boolean", short: "v", default: false },
};

async function main() {
  let parsed;
  try {
    parsed = parseArgs({ args: process.argv.slice(2), options: OPTIONS, allowPositionals: true });
  } catch (err) {
    process.stderr.write(`dspm: ${err.message}\n\nRun \`dspm --help\`.\n`);
    return 2;
  }
  const { values: flags, positionals } = parsed;

  // Help and version are the answer to a question, not status, so they go to stdout —
  // `dspm --help | less` and `dspm --version` in a script both expect to find them there.
  if (flags.version) { emit(`dspm ${VERSION}`); return 0; }
  const [command, ...rest] = positionals;
  if (flags.help || !command) { process.stdout.write(help()); return command ? 0 : 1; }

  switch (command) {
    case "init":  return init(rest[0], flags);
    case "sync":  return sync(rest[0], flags);
    // These take their subject as the argument, so the project is always the cwd.
    case "phase": return phase(rest.join(" ") || null, ".", flags);
    case "find":  return find(rest.join(" ") || null, ".", flags);
    case "read":  return read(rest[0] || null, ".", flags);
    case "check": return check(rest[0], flags);
    case "checklist": return checklist(rest.join(" ") || null, ".", flags);
    case "doc":   return doc(rest[0], rest.slice(1).join(" ") || null, ".", flags);
    case "deep":  return deep(rest[0], flags);
    default:
      process.stderr.write(`dspm: unknown command '${command}'\n\nRun \`dspm --help\`.\n`);
      return 2;
  }
}

try {
  process.exitCode = await main();
} catch (err) {
  process.stderr.write(`\ndspm: ${err.message}\n`);
  process.exitCode = 1;
} finally {
  ask.closeInput();
}
