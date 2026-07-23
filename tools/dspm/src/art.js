/**
 * The drawn parts of the CLI: the wordmark, headings, panels, rails, badges, bars.
 *
 * ui.js answers what the terminal can do. This file answers what we draw with it, and every
 * function here returns **an array of lines** rather than writing anything. That is the whole
 * design: a component that writes cannot be measured, cannot be tested without capturing a
 * stream, and cannot be embedded inside another one. A panel containing a rail is two calls
 * and a concatenation.
 *
 * The pixel art is the part that needs defending, since a terminal is the last place anyone
 * expects it. An SVG is not an option — a terminal has no image model, and the escape
 * sequences that do inline images (sixel, kitty, iTerm) are supported by a minority of
 * emulators and by none of the ones this tool most often runs in. What *is* universal is a
 * cell that can hold `▀` with independent foreground and background colours: two pixels per
 * cell, arbitrary colour each. That is a bitmap display, and it is how `chafa` and friends
 * put photographs in terminals. So the wordmark is a real bitmap, 20×5, defined once and
 * rendered four ways depending on what the terminal turns out to have:
 *
 *   truecolor  a cyan→violet gradient across the letterforms
 *   256        the same gradient, quantised into the colour cube
 *   16         the letterforms in the one accent colour ANSI can be trusted with
 *   no colour  the same bitmap in `#`, which is still a wordmark, just a 1980s one
 *
 * And when the terminal cannot draw `▀` at all — a Windows console on a legacy code page —
 * the renderer changes rather than the glyph: five rows of `#` instead of three rows of
 * half-blocks. Substituting `#` for `▀` cell by cell would silently halve the letters'
 * height, which is how a fallback ends up looking broken instead of looking plain.
 *
 * None of it is drawn when stderr is not a terminal. Decoration in a log file is noise.
 */

import {
  PALETTE, accent, bold, canvasWidth, colorDepth, dim, ink, mix, pad, paper,
  strip, sym, truncate, unicodeEnabled, width, wrap,
} from "./ui.js";

/**
 * The wordmark, as a bitmap. `#` is a lit pixel.
 *
 * Capitals at a uniform five rows: lowercase would need descenders and a smaller x-height,
 * and at five pixels tall an `s` with a three-pixel body is a smudge. The letters are hand-set
 * rather than generated because there are four of them, and a font engine for four glyphs is
 * a worse trade than typing them out.
 */
const FONT = {
  D: ["###.", "#..#", "#..#", "#..#", "###."],
  S: [".###", "#...", ".##.", "...#", "###."],
  P: ["###.", "#..#", "###.", "#...", "#..."],
  M: ["#...#", "##.##", "#.#.#", "#...#", "#...#"],
};

/** The bitmap for a word, one column of gap between letters. */
export function bitmap(word = "DSPM") {
  const glyphs = [...word].map((c) => FONT[c.toUpperCase()]);
  if (glyphs.some((g) => !g)) throw new Error(`No glyph for ${JSON.stringify(word)}`);
  return glyphs[0].map((_, y) => glyphs.map((g) => g[y]).join("."));
}

/** Column `x` of `total` on the gradient, as a paint function. */
const gradientAt = (total) => (x) =>
  colorDepth() >= 2 ? ink(mix(PALETTE.spring, PALETTE.iris, total < 2 ? 0 : x / (total - 1))) : accent;

/**
 * Two pixel rows per line of text: foreground is the top pixel, background the bottom.
 *
 * A cell with both pixels lit is drawn as a full block rather than as `▀` over a background,
 * because the gradient runs horizontally — the two pixels in a cell are the same colour, and
 * one paint instead of two keeps the escape sequences half as long.
 */
function renderHalfBlocks(rows, colorAt) {
  const out = [];
  for (let y = 0; y < rows.length; y += 2) {
    const top = rows[y];
    const bottom = rows[y + 1] ?? "";
    let s = "";
    for (let x = 0; x < top.length; x++) {
      const t = top[x] === "#";
      const b = bottom[x] === "#";
      if (!t && !b) { s += " "; continue; }
      s += colorAt(x)(sym(t && b ? "pxFull" : t ? "pxTop" : "pxBottom"));
    }
    out.push(s);
  }
  return out;
}

/** One character per pixel. Wider and blockier, and it renders anywhere at all. */
const renderAscii = (rows, colorAt) =>
  rows.map((row) => [...row].map((p, x) => (p === "#" ? colorAt(x)("#") : " ")).join(""));

/**
 * The wordmark alone, without the caption. Empty when there is no room or no terminal.
 *
 * The width test uses the bitmap's own width rather than a constant, so changing the word
 * cannot leave the guard checking the old one.
 */
export function wordmark(word = "DSPM", { stream = process.stderr, indent = "  " } = {}) {
  if (!stream.isTTY) return [];
  const rows = bitmap(word);
  // Measured against the terminal itself, not against `canvasWidth`, whose floor of 24 exists
  // to stop a panel collapsing and would happily let the art shear off a narrower screen.
  if (rows[0].length + indent.length > (stream.columns || 80)) return [];
  const colorAt = gradientAt(rows[0].length);
  const render = unicodeEnabled() ? renderHalfBlocks : renderAscii;
  return render(rows, colorAt).map((l) => indent + l);
}

/**
 * The wordmark with what it is written under it.
 *
 * The caption is the part that earns the four lines: a logo tells you which tool you ran,
 * which you knew, having typed it. The version and the tagline are the two facts a person
 * actually wants at the top of a scaffolding run.
 */
export function banner({ version, tagline, stream = process.stderr } = {}) {
  const art = wordmark("DSPM", { stream });
  if (!art.length) return [];
  const caption = [tagline, version && `v${version}`].filter(Boolean).join(`  ${sym("bullet")}  `);
  return caption ? [...art, `  ${dim(truncate(caption, canvasWidth() - 2))}`] : art;
}

/**
 * A section heading: a coloured bar, the title, and a rule running out to the margin.
 *
 * The rule is what makes a long `init` run readable. Without it the ticks from writing the
 * tree, the guides and the router are one undifferentiated column of `✓`, and the eye has
 * nothing to scan for when it comes back to find where a step began.
 */
export function heading(title, { note = "", color = PALETTE.spring } = {}) {
  const w = canvasWidth();
  const head = `${ink(color)(sym("gutter"))} ${bold(truncate(title, w - 4))}`;
  const room = w - width(head) - 1;
  const line = room >= 3 ? ` ${dim(sym("rule").repeat(room - 1))}` : "";
  // The note is wrapped rather than cut: it is the sentence explaining what the section is
  // for, and half of that sentence is worse than none of it.
  return ["", head + line, ...wrap(note, w - 2).map((l) => `  ${dim(l)}`)];
}

/**
 * A box around a group of lines.
 *
 * `lines` may already be coloured — the padding is computed on visible width, so an escape
 * sequence inside a row does not push the right border out of alignment. That bug is the
 * entire reason `ui.width` exists.
 */
export function panel(lines, { title = "", color = PALETTE.spring, indent = "  ", size = 0 } = {}) {
  const paint = ink(color);
  const inner = Math.min(
    canvasWidth() - indent.length - 4,
    // `size` fixes the inner width for content that was already laid out to it — a two-column
    // body has to keep its divider in the same place on every row, and shrinking the box to
    // its longest line would move it.
    size || Math.max(width(title) + 2, ...lines.map((l) => width(l))),
  );
  const rule = (n) => paint(sym("rule").repeat(Math.max(0, n)));
  // The title sits *outside* the painted rule rather than inside it: a title carrying its own
  // colour — a badge, most often — closes with a reset that would take the rest of the border
  // back to the default colour with it.
  const caption = truncate(title, inner - 2);
  const cap = title
    ? `${rule(1)} ${bold(caption)} ${rule(inner - width(caption) - 1)}`
    : rule(inner + 2);

  const side = paint(sym("pipe"));
  return [
    `${indent}${paint(sym("boxTL"))}${cap}${paint(sym("boxTR"))}`,
    ...lines.map((l) => `${indent}${side} ${pad(truncate(l, inner), inner)} ${side}`),
    `${indent}${paint(sym("boxBL"))}${rule(inner + 2)}${paint(sym("boxBR"))}`,
  ];
}

/**
 * A filled chip: `ERROR`, `2 warnings`, `python`.
 *
 * Inverse video rather than coloured text, because a badge's job is to be found before it is
 * read. Without colour it degrades to brackets — `[ERROR]` — which is the same idea drawn by
 * a typewriter, and never to bare text, which would leave the label indistinguishable from
 * the sentence around it.
 */
export function badge(text, color = PALETTE.spring) {
  if (colorDepth() === 0) return `[${text}]`;
  return paper(color)(ink(PALETTE.ink)(bold(` ${text} `)));
}

/**
 * The phases, as a rail: what is behind you, where you are, what is left.
 *
 * A numbered list answers "which phases are there". This answers "how far along is this
 * project", which is the question someone typing `dspm phase` actually has — and it answers
 * it in the shape of the thing, so it is read at a glance rather than counted.
 */
export function rail(items, { current = -1, done = null } = {}) {
  const finished = done ?? ((i) => i < current);
  const w = canvasWidth();
  const out = [];
  items.forEach((label, i) => {
    const here = i === current;
    const mark = here ? sym("stepHere") : finished(i) ? sym("stepDone") : sym("stepTodo");
    const paint = here ? ink(PALETTE.spring) : finished(i) ? ink(PALETTE.mint) : dim;
    const text = here ? bold(label) : finished(i) ? label : dim(label);
    const tail = here ? `  ${ink(PALETTE.spring)(`${sym("arrow")} you are here`)}` : "";
    out.push(`  ${paint(mark)}  ${truncate(text, w - 8 - strip(tail).length)}${tail}`);
    // The connector is what makes it a rail instead of a list of bullets; without it the
    // three marker shapes are just three bullets that happen to differ.
    if (i < items.length - 1) out.push(`  ${dim(sym("pipe"))}`);
  });
  return out;
}

/**
 * A proportion, drawn. `tone` colours the filled part.
 *
 * Only ever used for something already counted and printed as a number beside it: a bar that
 * is the sole statement of a quantity forces the reader to estimate what we already know.
 */
export function bar(done, total, { size = 24, color = PALETTE.mint } = {}) {
  const filled = total > 0 ? Math.round((done / total) * size) : 0;
  return ink(color)(sym("barOn").repeat(filled)) + dim(sym("barOff").repeat(size - filled));
}

/** Below this many columns two columns are two words and a hyphen, so they stop being two. */
const SPLIT_AT = 64;

/**
 * Two blocks side by side, divided; or one above the other, ruled, when they will not fit.
 *
 * The divider is the whole point of the component — it says these are two kinds of thing, not
 * one paragraph — so when the terminal is too narrow to keep them side by side the divider
 * turns from a vertical rule into a horizontal one rather than disappearing. The rows come
 * back at exactly `inner` columns either way, which is what lets `panel` box them without the
 * right border moving from row to row.
 */
function divided(left, right, inner) {
  // Wrapped before painted, always: `wrap` measures raw length, so a paragraph handed to it
  // already carrying escape sequences breaks several columns early and the column goes ragged.
  const lay = (paragraphs, w) => paragraphs.flatMap(([text, tone = (s) => s]) =>
    (text ? wrap(text, w).map(tone) : [""]));

  if (inner < SPLIT_AT) {
    return [
      ...lay(left, inner),
      "",
      dim(sym("rule").repeat(inner)),
      "",
      ...lay(right, inner),
    ].map((l) => pad(l, inner));
  }
  const lw = Math.floor((inner - 3) / 2);
  const rw = inner - 3 - lw;
  const l = lay(left, lw);
  const r = lay(right, rw);
  return Array.from({ length: Math.max(l.length, r.length) }, (_, i) =>
    `${pad(l[i] ?? "", lw)} ${dim(sym("pipe"))} ${pad(r[i] ?? "", rw)}`);
}

/**
 * The frame around one question: what to do and what it is for, beside what it means and an
 * example of an answer.
 *
 * The split is deliberate and it is the reason this exists at all. The left is about *this
 * moment* — the keys to press, and what the answer will decide — and the right is about the
 * *subject*, which is what someone needs when they are not sure their case fits the question.
 * A reader who already knows the question reads the left column and nothing else; a reader who
 * does not has the rest of the box. Merging them into one paragraph makes both people read
 * everything.
 *
 * `action` is generated by whichever widget is asking rather than written per question: it
 * describes the keys, and the keys depend on the terminal — the same question is answered with
 * arrows on one and with a typed number on another.
 */
export function card(title, { action = "", objective = "", about = "", example = "" } = {}) {
  const inner = canvasWidth() - 6;
  const left = [[action, dim], ...(action && objective ? [[""]] : []), [objective]];
  const right = [[about], ...(example ? [[""], [`e.g. ${example}`, dim]] : [])];
  // The leading blank is part of the card rather than the caller's job, because the erase
  // that collapses an answered question counts these lines: a blank written by whoever called
  // this would survive the collapse and the interview would drift down the screen.
  return ["", ...panel(divided(left, right, inner), { title, size: inner })];
}

/**
 * A block quoted behind a coloured gutter — a search result, a cited passage.
 *
 * The gutter is doing the work `>` does in markdown: it marks the lines as something the tool
 * is showing you rather than something the tool is saying. `find` prints three of these in a
 * row, and without it they run together into one paragraph.
 */
export function quote(lines, { color = PALETTE.slate, indent = "  " } = {}) {
  const g = ink(color)(sym("gutter"));
  return lines.map((l) => `${indent}${g} ${truncate(l, canvasWidth() - indent.length - 2)}`);
}
