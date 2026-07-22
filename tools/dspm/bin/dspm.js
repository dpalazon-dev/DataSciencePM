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
import { emit } from "../src/ui.js";
import init from "../src/commands/init.js";
import sync from "../src/commands/sync.js";
import phase from "../src/commands/phase.js";

const HELP = `dspm — data science project scaffolding

  dspm init [path]      interview, then scaffold the project and install the guides
  dspm sync [path]      refresh the guides and re-render the CLAUDE.md router block
  dspm phase [name]     show the phases, or move to one

Options for init
  --name <name>         project name
  --model <id>          crisp-dm | crisp-ml-q | tdsp | domino
  --framework <id>      data-driven-scrum | scrum | kanban | none
  --language <id>       python | r | python-r | sql-bi
  --stack <id>          sklearn | pytorch | tensorflow | undecided
  --target <id>         report | batch | service | dashboard
Anywhere
  --guides <path>       use guides from here instead of a clone or GitHub
  --yes                 take defaults and ask nothing, even on a terminal
  --help, --version

Run it with no terminal attached and it asks nothing: pass --name/--model/--framework and
the charter is written as a template for a human to fill in.
`;

const OPTIONS = {
  name: { type: "string" },
  model: { type: "string" },
  framework: { type: "string" },
  language: { type: "string" },
  stack: { type: "string" },
  target: { type: "string" },
  guides: { type: "string" },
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
  if (flags.version) { emit("dspm 0.1.0"); return 0; }
  const [command, ...rest] = positionals;
  if (flags.help || !command) { process.stdout.write(HELP); return command ? 0 : 1; }

  switch (command) {
    case "init":  return init(rest[0], flags);
    case "sync":  return sync(rest[0], flags);
    // `dspm phase` takes the phase name as its argument, so the target directory is the cwd.
    case "phase": return phase(rest.join(" ") || null, ".", flags);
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
