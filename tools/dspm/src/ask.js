/**
 * The smallest prompt layer that does the job, over node:readline/promises.
 *
 * No dependency, deliberately: the CLI has to be runnable straight from a clone with no
 * install step, and a scaffolding tool that makes you install a package before it can make
 * a folder has misjudged its own weight.
 *
 * Every prompt here is a no-op when stdin is not a TTY. That is not a fallback path bolted
 * on afterwards — dspm will often be run by an agent inside a project, so non-interactive
 * is a first-class mode and every question must have an answer that arrives from a flag.
 */

import * as readline from "node:readline/promises";

export const isInteractive = () => driver.interactive();

const BOLD = "\x1b[1m";
const DIM = "\x1b[2m";
const CYAN = "\x1b[36m";
const RESET = "\x1b[0m";

let rl = null;

/**
 * Where a line of input comes from, and whether we are on a terminal at all.
 *
 * Behind a seam so the guided flow can be driven by a script in tests. Faking a TTY on a
 * pipe is not faithful — readline switches to terminal mode and swallows the whole stream
 * on the first question — so the alternative would be leaving the interview's question
 * order, defaults and validation untested, which is exactly where the bugs would be.
 */
let driver = {
  interactive: () => Boolean(process.stdin.isTTY && process.stdout.isTTY),
  ask: (prompt) => (rl ??= readline.createInterface({
    input: process.stdin, output: process.stdout,
  })).question(prompt),
  close: () => { rl?.close(); rl = null; },
};

/** Test seam: swap the input source. Returns a function that restores the real one. */
export function setDriver(next) {
  const previous = driver;
  driver = { ...previous, ...next };
  return () => { driver = previous; };
}

const io = () => ({ question: driver.ask });
export const closeInput = () => driver.close();

export const say = (s = "") => process.stdout.write(s + "\n");
export const title = (s) => say(`\n${BOLD}${s}${RESET}`);
export const note = (s) => say(`${DIM}${s}${RESET}`);
export const ok = (s) => say(`  ${CYAN}✓${RESET} ${s}`);
export const warn = (s) => say(`  ${BOLD}!${RESET} ${s}`);

/** Free text. `fallback` is what a non-interactive run gets. */
export async function text(question, { fallback = "", hint = "" } = {}) {
  if (!isInteractive()) return fallback;
  if (hint) note(`  ${hint}`);
  const answer = (await io().question(`  ${question}${fallback ? ` ${DIM}(${fallback})${RESET}` : ""}: `)).trim();
  return answer || fallback;
}

/** Single choice. `choices` is [{value, label, hint}]; the first is the default. */
export async function choose(question, choices, { fallback = null } = {}) {
  const preset = fallback ?? choices[0].value;
  if (!isInteractive()) return preset;
  say(`  ${question}`);
  choices.forEach((c, i) => {
    const mark = c.value === preset ? `${CYAN}▸${RESET}` : " ";
    say(`   ${mark} ${i + 1}. ${c.label}${c.hint ? `  ${DIM}${c.hint}${RESET}` : ""}`);
  });
  const raw = (await io().question(`  ${DIM}1-${choices.length}, enter for default${RESET}: `)).trim();
  if (!raw) return preset;
  const n = Number.parseInt(raw, 10);
  if (Number.isNaN(n) || n < 1 || n > choices.length) {
    warn("Not one of the options — keeping the default.");
    return preset;
  }
  return choices[n - 1].value;
}

export async function confirm(question, { fallback = true } = {}) {
  if (!isInteractive()) return fallback;
  const raw = (await io().question(`  ${question} ${DIM}(${fallback ? "Y/n" : "y/N"})${RESET}: `)).trim().toLowerCase();
  if (!raw) return fallback;
  return raw.startsWith("y");
}
