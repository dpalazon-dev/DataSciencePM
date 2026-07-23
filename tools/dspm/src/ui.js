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
 *
 * A fourth, which arrived with the palette: **colour is not one capability but four.** A
 * 24-bit gradient, the 256-colour cube, the 16 ANSI names and no colour at all are four
 * different terminals, and the same design has to survive all four. So nothing here names an
 * ANSI code except at the very bottom: a colour is a hex value, and `ink`/`paper` degrade it
 * to whatever this terminal actually has. Written once in truecolor, it renders everywhere.
 *
 * What is drawn *with* these — the wordmark, panels, rails, badges — lives in art.js. The
 * split is capability versus composition: this file answers "what can the terminal do", that
 * one answers "what do we draw". Neither lets a command write an escape sequence itself.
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
 * How much colour this terminal has: 0 none, 1 the sixteen ANSI names, 2 the 256 cube,
 * 3 twenty-four-bit.
 *
 * Worth separating from `colorEnabled` because the answers are not the same question. "May I
 * use colour" is about redirection and consent; "how many colours" is about the emulator. A
 * gradient sent to a 16-colour terminal is not merely coarse, it is banding and dither noise,
 * so the wordmark asks this before deciding whether it has a gradient to draw at all.
 *
 * `FORCE_COLOR` doubles as the depth override, following the convention the ecosystem already
 * settled on: 1/2/3 are the three depths, so `FORCE_COLOR=3` is how a pipe asks for truecolor.
 */
export function colorDepth(stream = process.stderr) {
  if (!colorEnabled(stream)) return 0;
  const { FORCE_COLOR, COLORTERM, TERM, TERM_PROGRAM, WT_SESSION } = process.env;
  // Set at all, it decides — including downward. `FORCE_COLOR=1` on a truecolor terminal
  // means the sixteen colours, which is how someone pins the output to what a CI log viewer
  // or a screenshot will actually reproduce. Anything other than 2 or 3 reads as level 1,
  // which is the convention the ecosystem settled on for `FORCE_COLOR=true`.
  if (FORCE_COLOR != null && FORCE_COLOR !== "") return { 2: 2, 3: 3 }[FORCE_COLOR] ?? 1;
  if (/^(truecolor|24bit)$/i.test(COLORTERM ?? "")) return 3;
  // These three say truecolor without setting COLORTERM, and between them they are most of
  // the terminals a Windows user of this tool will be sitting in front of.
  if (WT_SESSION || TERM_PROGRAM === "vscode" || TERM_PROGRAM === "iTerm.app") return 3;
  if (/256/.test(TERM ?? "") || COLORTERM) return 2;
  return 1;
}

/**
 * The palette, as hex, once.
 *
 * Cool-to-warm across one hue sweep rather than a set of unrelated named colours: the
 * wordmark interpolates between `spring` and `iris`, and every other accent is a stop on the
 * same path, so a badge next to the banner belongs to it instead of merely coexisting.
 * Mid-range lightness throughout, because a terminal theme may be light or dark and we are
 * not told which.
 */
export const PALETTE = {
  spring: "#22d3ee",   // cyan; the accent, and the left end of the gradient
  iris:   "#a78bfa",   // violet; the right end
  mint:   "#34d399",   // success
  amber:  "#fbbf24",   // warning
  rose:   "#fb7185",   // danger
  slate:  "#94a3b8",   // secondary text
  ink:    "#0f172a",   // text on top of a filled badge
};

const hexToRgb = (hex) => {
  const n = Number.parseInt(hex.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

/** The sixteen ANSI colours with their nominal RGB and their foreground SGR code. */
const BASIC = [
  [0, 0, 0, 30], [170, 0, 0, 31], [0, 170, 0, 32], [170, 85, 0, 33],
  [0, 0, 170, 34], [170, 0, 170, 35], [0, 170, 170, 36], [170, 170, 170, 37],
  [85, 85, 85, 90], [255, 85, 85, 91], [85, 255, 85, 92], [255, 255, 85, 93],
  [85, 85, 255, 94], [255, 85, 255, 95], [85, 255, 255, 96], [255, 255, 255, 97],
];

const nearestBasic = ([r, g, b]) => BASIC.reduce((best, c) => {
  const d = (c[0] - r) ** 2 + (c[1] - g) ** 2 + (c[2] - b) ** 2;
  return d < best.d ? { d, code: c[3] } : best;
}, { d: Infinity, code: 37 }).code;

/**
 * Into the 256-colour palette: the 6×6×6 cube, except for near-greys, where the 24-step ramp
 * at 232–255 is a far closer match than the cube's six coarse levels.
 */
const nearest256 = ([r, g, b]) => {
  if (Math.max(r, g, b) - Math.min(r, g, b) < 16) {
    const level = Math.round(((r + g + b) / 3 - 8) / 247 * 23);
    return 232 + Math.min(23, Math.max(0, level));
  }
  const q = (v) => Math.round((v / 255) * 5);
  return 16 + 36 * q(r) + 6 * q(g) + q(b);
};

/** The SGR parameters for one colour at this terminal's depth. Null means "no colour here". */
function sgr(rgb, depth, background) {
  if (depth === 0) return null;
  if (depth >= 3) return `${background ? 48 : 38};2;${rgb[0]};${rgb[1]};${rgb[2]}`;
  if (depth === 2) return `${background ? 48 : 38};5;${nearest256(rgb)}`;
  const code = nearestBasic(rgb);
  return String(background ? code + 10 : code);
}

/**
 * Paint with an arbitrary colour, degraded to what the terminal has.
 *
 * `ink` is foreground, `paper` is background. Both take hex or an `[r,g,b]` triple, so a
 * gradient can hand them a colour that exists in no palette. Closing with 39/49 rather than a
 * reset, for the same reason the named colours do: a colour inside bold text must not
 * un-bolden it on the way out.
 */
const painter = (background) => (color) => (s) => {
  const rgb = typeof color === "string" ? hexToRgb(color) : color;
  const params = sgr(rgb, colorDepth(), background);
  return params ? `\x1b[${params}m${s}\x1b[${background ? 49 : 39}m` : String(s);
};

export const ink = painter(false);
export const paper = painter(true);

/**
 * A colour some fraction of the way between two, in plain RGB space.
 *
 * Not a perceptual blend: between two colours of similar lightness the difference is invisible
 * at the size a terminal glyph occupies, and a perceptual space would be forty lines of code
 * to make a twenty-column wordmark imperceptibly smoother.
 */
export function mix(from, to, t) {
  const a = typeof from === "string" ? hexToRgb(from) : from;
  const b = typeof to === "string" ? hexToRgb(to) : to;
  const k = Math.min(1, Math.max(0, t));
  return a.map((v, i) => Math.round(v + (b[i] - v) * k));
}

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

  // The drawn parts. Every one of these is decoration carrying no information of its own —
  // which is the licence for the ASCII twins to be as plain as they are. A rail drawn in
  // `|` and `o` says the same thing as one drawn in `│` and `○`; it just says it drably.
  gutter:  ["▎", "|"],     // the bar down the left of a quoted block
  pipe:    ["│", "|"],     // the rail between two steps
  rule:    ["─", "-"],
  boxTL:   ["╭", "+"],
  boxTR:   ["╮", "+"],
  boxBL:   ["╰", "+"],
  boxBR:   ["╯", "+"],
  stepDone:["●", "x"],
  stepHere:["◉", ">"],
  stepTodo:["○", "-"],
  barOn:   ["█", "#"],
  barOff:  ["░", "."],
  // Half-blocks: one text cell holding two pixels, which is the whole trick behind the
  // wordmark. Their ASCII twin is `#`, and art.js switches renderer rather than substituting
  // glyph for glyph — half a pixel has no meaning once the cell is a full `#`.
  pxTop:   ["▀", "#"],
  pxBottom:["▄", "#"],
  pxFull:  ["█", "#"],
};

export const sym = (name) => SYMBOLS[name][unicodeEnabled() ? 0 : 1];

/** Text with the escape sequences removed — what it will actually occupy in columns. */
export const strip = (s) => String(s).replace(/\x1b\[[0-9;]*m/g, "");   // eslint-disable-line no-control-regex
export const width = (s) => strip(s).length;

/** How wide we may draw. Capped, because a full-screen box on a 200-column terminal is a
 *  poster, not a panel, and the eye has to travel the whole width to pair a value with its
 *  label. */
export const canvasWidth = (max = 76) =>
  Math.max(24, Math.min(max, (process.stderr.columns || 80) - 2));

/** Text cut to `n` columns, with an ellipsis when something was lost. */
export function truncate(s, n) {
  const plain = strip(s);
  if (plain.length <= n) return s;
  return n <= 1 ? plain.slice(0, n) : `${plain.slice(0, n - 1)}${unicodeEnabled() ? "…" : "~"}`;
}

/** Pad to `n` columns, measuring what is visible rather than what is written. */
export const pad = (s, n) => `${s}${" ".repeat(Math.max(0, n - width(s)))}`;

/**
 * Break plain text into lines of at most `n` columns, on word boundaries.
 *
 * The terminal would wrap it for us, but only at the physical edge and with no idea that the
 * line began four columns in behind a gutter — so the second line starts at column zero and
 * the block stops looking like a block. Anything we indent, we have to wrap.
 *
 * Plain text only: a word carrying an escape sequence would be measured wrong and could be
 * split through the middle of the sequence. Colour the lines this returns, not the text you
 * pass in.
 */
export function wrap(text, n) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let current = "";
  for (const word of words) {
    if (!current) current = word;
    else if (current.length + 1 + word.length <= n) current += ` ${word}`;
    else { lines.push(current); current = word; }
  }
  if (current) lines.push(current);
  // A single word longer than the line — a path, a URL — is cut rather than left to wrap,
  // since it has no break point we could find and the caller asked for `n` columns.
  return lines.flatMap((l) => (l.length <= n ? [l] : l.match(new RegExp(`.{1,${n}}`, "g")) ?? []));
}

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
