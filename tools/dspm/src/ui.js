/**
 * The look of the CLI, in one place.
 *
 * Every visual decision lives here so the prompt logic in ask.js and the commands never
 * hard-code an escape sequence. That much is borrowed from how a design system keeps colour
 * in one file; the rest of this module is the part a web idiom has no answer for.
 *
 * A terminal is not a browser, and three of its constraints have no CSS equivalent:
 *
 * 1. **Output is often not a terminal at all.** `dspm init > setup.log`, a CI job, an agent
 *    capturing stdout — all get whatever bytes we write. Colour codes there are corruption,
 *    not decoration, and this tool's non-interactive path is a first-class mode rather than
 *    an edge case, so it is the common case that must stay clean.
 * 2. **Not every terminal can draw the glyph.** A Windows console on a legacy code page
 *    renders `✓` as mojibake. Every symbol therefore carries an ASCII twin.
 * 3. **Width is unknown and changes while running.** Long paths must be shortened by us,
 *    because nothing wraps them gracefully on our behalf.
 */

import os from "node:os";
import path from "node:path";

/**
 * Colour only when someone can see it.
 *
 * Honours the NO_COLOR convention (https://no-color.org): present and non-empty disables
 * colour whatever its value, so `NO_COLOR=0` still means no colour. FORCE_COLOR wins over
 * the TTY check, which is how CI systems ask for colour on a pipe.
 */
export function colorEnabled(stream = process.stdout) {
  const { NO_COLOR, FORCE_COLOR, TERM } = process.env;
  if (NO_COLOR != null && NO_COLOR !== "") return false;
  if (FORCE_COLOR != null) return FORCE_COLOR !== "0" && FORCE_COLOR !== "false";
  if (TERM === "dumb") return false;
  return Boolean(stream.isTTY);
}

// Colour is a property of the status stream, since that is the only stream a human reads.
// Checking stdout here would strip colour from an interactive run whose stdout happens to
// be redirected — the exact case where the terminal is still showing the status.
//
// Closing with 22/39 rather than a blanket reset, so a colour nested inside bold text does
// not switch the bold off when it ends.
const paint = (open, close) => (s) =>
  (colorEnabled(process.stderr) ? `\x1b[${open}m${s}\x1b[${close}m` : String(s));

export const bold = paint(1, 22);
export const dim = paint(2, 22);
/** Cyan, not the orange a web palette would pick: 16-colour ANSI has no orange, and cyan is
 *  the one accent that stays legible on both dark and light terminal themes. */
export const accent = paint(36, 39);
export const success = paint(32, 39);
export const warning = paint(33, 39);
export const danger = paint(31, 39);

/**
 * Whether the terminal can be trusted with non-ASCII. The Windows console is the case that
 * matters: outside Windows Terminal and VS Code it is still frequently on a code page that
 * turns box-drawing characters into noise.
 */
export function unicodeEnabled() {
  if (process.platform !== "win32") return process.env.TERM !== "dumb";
  return Boolean(
    process.env.WT_SESSION ||                       // Windows Terminal
    process.env.TERM_PROGRAM === "vscode" ||
    process.env.ConEmuTask ||
    /^xterm/.test(process.env.TERM ?? ""),          // Git Bash, MSYS
  );
}

/**
 * Every glyph with an ASCII twin.
 *
 * The fallbacks are strictly ASCII rather than the cp437 characters a Windows console can
 * usually manage (`√`, `»`). The fallback is what runs when the terminal is not trusted to
 * draw `✓` — trusting it to draw `√` instead is the same bet with extra steps.
 */
export const SYMBOLS = {
  tick:    ["✓", "+"],     // "+" reads as "added", which is what this tool reports
  cross:   ["✗", "x"],
  bang:    ["!", "!"],
  pointer: ["❯", ">"],
  branch:  ["⎿", "\\_"],   // a sub-line hanging off the one above it
  bullet:  ["•", "*"],
  arrow:   ["→", "->"],
  updown:  ["↑↓", "up/down"],
};

export const sym = (name) => SYMBOLS[name][unicodeEnabled() ? 0 : 1];

/**
 * A path short enough to read.
 *
 * Prefers a path relative to the working directory, falls back to `~` for the home
 * directory, and elides the middle only if it is still too long — keeping both ends, since
 * the start says where and the end says what.
 */
export function shortPath(target, width = (process.stderr.columns || 80) - 20) {
  const abs = path.resolve(target);
  const rel = path.relative(process.cwd(), abs);
  let out = rel && !rel.startsWith("..") && rel.length < abs.length ? rel : abs;

  const home = os.homedir();
  if (out === abs && home && abs.toLowerCase().startsWith(home.toLowerCase())) {
    out = `~${abs.slice(home.length)}`;
  }
  if (out.length <= width) return out;

  const keepEnd = Math.max(12, Math.floor(width * 0.6));
  const keepStart = Math.max(6, width - keepEnd - 3);
  return `${out.slice(0, keepStart)}...${out.slice(-keepEnd)}`;
}

/**
 * Status goes to stderr; stdout is reserved for data.
 *
 * The split exists so a caller can pipe the useful half without filtering ours out of it:
 * `dspm find "when to stop data prep" --json | jq` has to receive JSON and nothing else,
 * and no amount of care in the JSON writer helps if a progress tick is interleaved with it.
 *
 * The consequence worth knowing: `dspm init > setup.log` now writes an empty file, because
 * init produces no data — only status. That is the convention working, not a regression;
 * `2> setup.log` is how you capture it, the same as for git or cargo.
 */
export const line = (s = "", stream = process.stderr) => stream.write(`${s}\n`);

/**
 * Data. The only thing that reaches stdout, so a pipe stays parseable.
 * Never coloured: a consumer of this is a program, not an eye.
 */
export const emit = (s) => process.stdout.write(`${s}\n`);

export const FORMATS = ["text", "json"];

/**
 * `--format` is the mechanism; `--json` is a shorthand for `--format json`.
 *
 * Two spellings of one idea is surface to justify, and this one earns it: `--json` is what
 * people type and what every example shows, while `--format` is what keeps `markdown` or
 * `tsv` addable later without a second flag. They cannot disagree, because --json only ever
 * means json and an explicit --format wins if both are given.
 */
export function resolveFormat({ format, json } = {}) {
  if (format != null) {
    if (!FORMATS.includes(format)) {
      throw new Error(`Unknown --format ${format}. One of: ${FORMATS.join(", ")}`);
    }
    return format;
  }
  return json ? "json" : "text";
}

/**
 * Write the answer to stdout.
 *
 * `render` turns the value into lines for a human; JSON is emitted verbatim. Both go to
 * stdout because both are the answer that was asked for — status is what goes to stderr.
 */
export function emitData(value, format, render) {
  if (format === "json") return emit(JSON.stringify(value, null, 2));
  const rendered = render(value);
  for (const l of Array.isArray(rendered) ? rendered : [rendered]) emit(l);
}
