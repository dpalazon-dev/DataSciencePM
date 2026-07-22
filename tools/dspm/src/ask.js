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
import * as rawReadline from "node:readline";
import { accent, bold, dim, line, sym, warning } from "./ui.js";

export const isInteractive = () => driver.interactive();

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
  interactive: () => Boolean(process.stdin.isTTY && process.stderr.isTTY),
  // Arrow-key selection needs raw mode. Not every interactive stdin has it — a dumb
  // terminal, some CI shells, anything piped — so it is asked for separately and the
  // numbered prompt is what answers when it is missing.
  raw: () => Boolean(process.stdin.isTTY && typeof process.stdin.setRawMode === "function"),
  // The streams the key-driven selector draws on, behind the seam for the same reason as
  // the rest: the redraw arithmetic is where this went wrong once already.
  input: () => process.stdin,
  // Prompts and the selector are read by a human, so they belong on stderr with the rest of
  // the status. It also keeps stdout empty during an interview, which is what lets a command
  // that both asks and emits data stay pipeable.
  output: () => process.stderr,
  /**
   * `label` is the question itself, passed alongside the rendered prompt and ignored here.
   *
   * A choice prompt renders as "Choose from 1-4 [1]:" — the question was printed on an
   * earlier line — so the prompt alone cannot tell "Process model" from "Coordination
   * framework". Tests that script the interview need to, or they have to answer by position
   * and every new question silently shifts every later answer. That has broken three tests
   * once already, in a way whose message named none of the real cause.
   */
  ask: (prompt, _label) => (rl ??= readline.createInterface({
    input: process.stdin, output: process.stderr,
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

export const say = (s = "") => line(s);
export const title = (s) => say(`\n${bold(s)}`);
export const note = (s) => say(dim(s));
export const ok = (s) => say(`  ${accent(sym("tick"))} ${s}`);
export const warn = (s) => say(`  ${warning(sym("bang"))} ${s}`);
/** A line that hangs off the one above it, the way a shell shows a continuation. */
export const under = (s) => say(`  ${dim(sym("branch"))} ${dim(s)}`);

/** Free text. `fallback` is what a non-interactive run gets. */
export async function text(question, { fallback = "", hint = "" } = {}) {
  if (!isInteractive()) return fallback;
  if (hint) note(`  ${hint}`);
  const shown = fallback ? ` ${dim(`(${fallback})`)}` : "";
  const answer = (await io().question(`  ${question}${shown}: `, question)).trim();
  return answer || fallback;
}

/**
 * What a keypress means while a choice list is open. Pure, so it can be tested without a
 * terminal — the arrow handling is the part that was broken, and it should not be the part
 * that is impossible to check.
 */
export function keyAction(key, str, index, total) {
  if (key?.ctrl && key.name === "c") return { type: "abort" };
  if (key?.name === "return" || key?.name === "enter") return { type: "accept" };
  // A bare escape does nothing on purpose. Ctrl+C is the abort everyone already knows, and
  // terminals emit lone escapes as the head of sequences this parser does not recognise —
  // quitting on one would mean an unknown key could kill the interview.
  if (key?.name === "up" || key?.name === "k") return { type: "move", index: (index - 1 + total) % total };
  if (key?.name === "down" || key?.name === "j") return { type: "move", index: (index + 1) % total };
  if (key?.name === "home") return { type: "move", index: 0 };
  if (key?.name === "end") return { type: "move", index: total - 1 };
  if (/^[1-9]$/.test(str ?? "")) {
    const n = Number(str) - 1;
    // A number out of range is ignored rather than obeyed: silently doing something the
    // user did not pick is how an arrow key used to become a choice nobody made.
    return n < total ? { type: "move", index: n } : { type: "noop" };
  }
  return { type: "noop" };
}

/**
 * One option, guaranteed to fit on one physical line.
 *
 * The redraw moves the cursor up by exactly the number of options, so an option that wraps
 * would desynchronise the whole list from the second keypress onward — the classic failure
 * of a hand-rolled selector. The hint is the only variable-length part, so it is what gets
 * trimmed. Colour codes are excluded from the measurement; they occupy no columns.
 */
export function optionLine(c, i, active, width = process.stderr.columns || 80) {
  const MIN_HINT = 12;   // below this a hint is noise, not help
  const head = `  ${active ? sym("pointer") : " "} ${i + 1} - ${c.label}`;
  const room = width - 1 - head.length - 2;   // 2 for the gap before the hint
  let hint = c.hint ?? "";
  if (hint.length > room) hint = room >= MIN_HINT ? `${hint.slice(0, room - 1)}…` : "";

  const marker = active ? accent(sym("pointer")) : " ";
  const num = active ? accent(i + 1) : `${i + 1}`;
  const label = active ? bold(c.label) : c.label;
  return `  ${marker} ${num} - ${label}${hint ? `  ${dim(hint)}` : ""}`;
}

/**
 * Single choice. `choices` is [{value, label, hint}]; the first is the default.
 *
 * Two interfaces over one list, because people reach for both. Arrow keys work when the
 * terminal gives us raw mode — the list renders a `❯` on the active row and redraws in
 * place. Typing a number works the same way at the same time, which is the contract
 * Cookiecutter's numbered prompts established for exactly this kind of scaffolding tool.
 *
 * Without raw mode it degrades to that numbered prompt alone, and there it **re-asks on
 * bad input instead of taking the default**. Quietly defaulting is worse than asking twice:
 * the user believes they chose.
 */
export async function choose(question, choices, { fallback = null } = {}) {
  const preset = fallback ?? choices[0].value;
  if (!isInteractive()) return preset;

  const start = Math.max(0, choices.findIndex((c) => c.value === preset));
  return driver.raw()
    ? selectWithKeys(question, choices, start)
    : selectByNumber(question, choices, start);
}

function selectWithKeys(question, choices, start) {
  // The line-mode interface holds stdin; raw keypresses and a readline interface on the
  // same stream fight over it. Hand stdin back first, and let the next text() rebuild it.
  driver.close();

  const out = driver.output();
  const input = driver.input();
  const write = (s) => out.write(s + "\n");
  let index = start;

  const header = `  ${question} ${dim(`(${sym("updown")} or 1-${choices.length}, enter to confirm)`)}`;
  const draw = () => choices.forEach((c, i) =>
    write(optionLine(c, i, i === index, out.columns || 80)));
  const erase = (lines) => {
    rawReadline.moveCursor(out, 0, -lines);
    rawReadline.clearScreenDown(out);
  };
  write(header);
  draw();

  return new Promise((resolve) => {
    rawReadline.emitKeypressEvents(input);
    const wasRaw = input.isRaw;
    input.setRawMode(true);
    input.resume();

    const done = (value) => {
      input.off("keypress", onKey);
      input.setRawMode(Boolean(wasRaw));
      input.pause();
      // Collapse the whole widget — header included — to the one line worth keeping in
      // the scrollback, so the finished transcript reads as a list of answers.
      erase(choices.length + 1);
      write(`  ${question}: ${accent(choices[index].label)}`);
      resolve(value);
    };

    const onKey = (str, key) => {
      const action = keyAction(key, str, index, choices.length);
      if (action.type === "move") {
        index = action.index;
        erase(choices.length);
        draw();
      } else if (action.type === "accept") {
        done(choices[index].value);
      } else if (action.type === "abort") {
        // Restore the terminal before leaving. A raw-mode process that dies without doing
        // this leaves the shell with no echo, which looks like the machine has hung.
        input.off("keypress", onKey);
        input.setRawMode(Boolean(wasRaw));
        input.pause();
        write("\n  Cancelled.");
        process.exit(130);
      }
    };
    input.on("keypress", onKey);
  });
}

async function selectByNumber(question, choices, start) {
  say(`  ${question}`);
  choices.forEach((c, i) => say(optionLine(c, i, i === start)));
  for (;;) {
    const raw = (await io().question(
      `  ${dim(`Choose from 1-${choices.length} [${start + 1}]`)}: `, question,
    )).trim();
    if (!raw) return choices[start].value;
    const n = Number.parseInt(raw, 10);
    if (Number.isInteger(n) && n >= 1 && n <= choices.length) return choices[n - 1].value;
    warn(`Not one of 1-${choices.length}. Try again, or press enter for ${choices[start].label}.`);
  }
}

export async function confirm(question, { fallback = true } = {}) {
  if (!isInteractive()) return fallback;
  const raw = (await io().question(
    `  ${question} ${dim(fallback ? "(Y/n)" : "(y/N)")}: `, question,
  )).trim().toLowerCase();
  if (!raw) return fallback;
  return raw.startsWith("y");
}
