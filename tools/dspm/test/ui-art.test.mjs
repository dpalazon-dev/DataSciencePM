/**
 * The drawn layer: colour depth, the wordmark, and the components in art.js.
 *
 * What is worth testing here is not that a box looks nice — nobody can assert that — but the
 * three ways drawing goes wrong in a terminal, all of which are invisible on the machine that
 * wrote the code and obvious on someone else's:
 *
 * - a colour that only exists on a truecolor terminal, sent to one that has sixteen
 * - a box whose right border wanders, because a row was measured with its escape codes in it
 * - decoration written into a log file, which is the one place it is pure noise
 *
 * Each of those is a property that holds for every component, so most of these tests assert
 * over the whole set rather than over one example.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";

import * as ui from "../src/ui.js";
import * as art from "../src/art.js";
import { CHARTER, QUESTIONS } from "../src/situation.js";
import { VERSION } from "../src/version.js";

/** Runs `fn` with exactly these colour-related variables set, and no others. */
function withEnv(vars, fn) {
  const saved = { ...process.env };
  for (const k of ["NO_COLOR", "FORCE_COLOR", "COLORTERM", "TERM", "TERM_PROGRAM", "WT_SESSION"]) {
    delete process.env[k];
  }
  Object.assign(process.env, vars);
  try { return fn(); } finally {
    for (const k of Object.keys(process.env)) if (!(k in saved)) delete process.env[k];
    Object.assign(process.env, saved);
  }
}

/** Runs `fn` with stderr pretending to be a terminal of `columns` columns. */
function onTerminal(columns, fn) {
  const stream = process.stderr;
  const wasTTY = stream.isTTY;
  const wasColumns = stream.columns;
  stream.isTTY = true;
  stream.columns = columns;
  try { return fn(); } finally { stream.isTTY = wasTTY; stream.columns = wasColumns; }
}

test("colour depth is the terminal's, and FORCE_COLOR overrides it in both directions", () => {
  withEnv({}, () => {
    assert.equal(ui.colorDepth({ isTTY: false }), 0, "a pipe gets no colour at all");
    assert.equal(ui.colorDepth({ isTTY: true }), 1, "an unremarkable terminal gets sixteen colours");
  });
  withEnv({ COLORTERM: "truecolor" }, () => assert.equal(ui.colorDepth({ isTTY: true }), 3));
  withEnv({ TERM: "xterm-256color" }, () => assert.equal(ui.colorDepth({ isTTY: true }), 2));
  withEnv({ WT_SESSION: "1" }, () => assert.equal(ui.colorDepth({ isTTY: true }), 3,
    "Windows Terminal is truecolor and says so through no other variable"));

  // Downward too: FORCE_COLOR=1 on a truecolor terminal is how someone pins the output to
  // what a CI log viewer or a screenshot will actually reproduce.
  withEnv({ COLORTERM: "truecolor", FORCE_COLOR: "1" }, () =>
    assert.equal(ui.colorDepth({ isTTY: true }), 1));
  withEnv({ FORCE_COLOR: "3" }, () => assert.equal(ui.colorDepth({ isTTY: false }), 3));
  withEnv({ NO_COLOR: "1", FORCE_COLOR: "3" }, () => assert.equal(ui.colorDepth({ isTTY: true }), 0,
    "NO_COLOR is consent, and consent is not overridden by a capability flag"));
});

test("a colour written once in hex renders at every depth", () => {
  const cases = [
    [{ FORCE_COLOR: "3" }, /\x1b\[38;2;34;211;238m/, "24-bit"],
    [{ FORCE_COLOR: "2" }, /\x1b\[38;5;\d+m/, "the 256 cube"],
    [{ FORCE_COLOR: "1" }, /\x1b\[3[0-7]m|\x1b\[9[0-7]m/, "one of the sixteen"],
  ];
  for (const [env, pattern, what] of cases) {
    withEnv(env, () => {
      const painted = ui.ink(ui.PALETTE.spring)("x");
      assert.match(painted, pattern, `at ${what}`);
      assert.equal(ui.strip(painted), "x", "the text itself must survive the paint");
    });
  }
  withEnv({ NO_COLOR: "1" }, () => {
    assert.equal(ui.ink(ui.PALETTE.spring)("x"), "x", "no colour means no escape sequence");
    assert.equal(ui.paper(ui.PALETTE.rose)("x"), "x");
  });
});

test("a badge is findable at every depth, and readable at none", () => {
  withEnv({ FORCE_COLOR: "3" }, () => {
    const b = art.badge("2 errors", ui.PALETTE.rose);
    assert.match(b, /\x1b\[48;2;/, "a badge is inverse video, not coloured text");
    assert.equal(ui.strip(b), " 2 errors ");
  });
  withEnv({ NO_COLOR: "1" }, () =>
    assert.equal(art.badge("2 errors", ui.PALETTE.rose), "[2 errors]",
      "without colour it has to be bracketed, or it is indistinguishable from prose"));
});

test("the wordmark is a bitmap, and both renderers draw the whole of it", () => {
  const rows = art.bitmap("DSPM");
  assert.equal(rows.length, 5);
  for (const row of rows) assert.equal(row.length, rows[0].length, "a ragged bitmap would shear");
  assert.equal(rows[0].length, 20, "four letters and three gaps");
  assert.throws(() => art.bitmap("dspx"), /No glyph/, "an unknown letter must not draw a blank");

  withEnv({ NO_COLOR: "1", TERM: "xterm" }, () => onTerminal(80, () => {
    const half = art.wordmark("DSPM");
    assert.equal(half.length, 3, "five pixel rows are three text rows, two pixels to a cell");
    assert.ok(half.every((l) => ui.width(l) <= 22), "the art must fit the indent plus its own width");
    // Every lit pixel has to reach the screen. Counting the cells against the bitmap is the
    // cheapest way to catch a renderer that drops the odd last row — five rows is an odd
    // number, and the bottom of the letters is exactly what a naive pairing loses.
    let expected = 0;
    for (let y = 0; y < rows.length; y += 2) {
      for (let x = 0; x < rows[y].length; x++) {
        if (rows[y][x] === "#" || rows[y + 1]?.[x] === "#") expected++;
      }
    }
    const drawn = half.join("").replace(/[^▀▄█]/g, "").length;
    assert.equal(drawn, expected, "one cell per column pair that has any pixel lit in it");
  }));

  // A console that cannot draw a half-block gets five rows of `#`, not three rows of it:
  // swapping the glyph alone would silently halve the letters.
  const ascii = withEnv({ NO_COLOR: "1", TERM: "" }, () => onTerminal(80, () => art.wordmark("DSPM")));
  assert.equal(ascii.length, 5);
  assert.match(ascii.join(""), /^[ #]+$/, "the fallback must be strictly ASCII");
});

test("nothing is drawn into a log file", () => {
  // `dspm init 2> setup.log` is a first-class mode. Pixel art in it is corruption with extra
  // steps, and a banner is the one thing that is pure decoration.
  const notATerminal = { isTTY: false };
  assert.deepEqual(art.wordmark("DSPM", { stream: notATerminal }), []);
  assert.deepEqual(art.banner({ version: VERSION, stream: notATerminal }), []);
  // And it gives up rather than shearing when the terminal is too narrow to hold it.
  onTerminal(18, () => assert.deepEqual(art.wordmark("DSPM"), []));
});

test("a panel's borders line up whatever is inside it", () => {
  withEnv({ FORCE_COLOR: "3" }, () => onTerminal(80, () => {
    const lines = art.panel(
      ["short", ui.bold("a bold row"), `${art.badge("ok", ui.PALETTE.mint)} a row with a badge in it`],
      { title: `${art.badge("ready", ui.PALETTE.mint)} churn-model` },
    );
    const widths = new Set(lines.map((l) => ui.width(l)));
    assert.equal(widths.size, 1, `borders wandered: widths ${[...widths].join(", ")}`);
  }));
});

test("nothing drawn is wider than the terminal it is drawn on", () => {
  const long = "a phase closes on a decision rather than on a feeling that the data looks better";
  for (const columns of [40, 60, 80, 120]) {
    withEnv({ FORCE_COLOR: "3", TERM: "xterm" }, () => onTerminal(columns, () => {
      const drawn = [
        ...art.banner({ version: VERSION, tagline: long }),
        ...art.heading(long, { note: long }),
        ...art.panel(ui.wrap(long, ui.canvasWidth() - 8), { title: long }),
        ...art.rail(["Business Understanding", "Modeling", long], { current: 1 }),
        ...art.quote(ui.wrap(long, ui.canvasWidth() - 6)),
        `  ${art.bar(3, 7)}`,
      ];
      for (const line of drawn) {
        assert.ok(ui.width(line) <= columns,
          `at ${columns} columns a line is ${ui.width(line)} wide: ${JSON.stringify(ui.strip(line))}`);
      }
    }));
  }
});

test("a framed question divides down the middle, or across, and never wanders", () => {
  const brief = {
    action: "Choose one of the 3 below.",
    objective: "Decides the coordination framework, and rules TDSP out for one person.",
    about: "A framework coordinates people, so alone you get none — and methodology.md calls "
      + "TDSP a poor fit for a lone data scientist.",
    example: "two analysts and an engineer",
  };
  for (const columns of [50, 64, 80, 120]) {
    withEnv({ FORCE_COLOR: "3", TERM: "xterm" }, () => onTerminal(columns, () => {
      const lines = art.card("Who is working on this?", brief);
      const body = lines.filter((l) => ui.width(l) > 0);
      const widths = new Set(body.map((l) => ui.width(l)));
      assert.equal(widths.size, 1,
        `at ${columns} columns the frame is ragged: ${[...widths].join(", ")}`);
      assert.ok([...widths][0] <= columns, "and it has to fit the terminal");

      // Wide enough and the two blocks sit side by side; too narrow and the divider turns
      // from a vertical rule into a horizontal one rather than quietly disappearing. Measured
      // inside the box only — its own borders are made of the same two characters.
      const inside = body.map(ui.strip).filter((l) => l.startsWith("  │")).map((l) => l.slice(4, -2));
      const stacked = inside.some((r) => /^─{6,}$/.test(r.trim()));
      const columnar = inside.some((r) => r.includes("│"));
      assert.equal(stacked !== columnar, true, `at ${columns}: neither or both layouts drawn`);
      assert.equal(columnar, columns >= 72, `at ${columns} the layout flipped at the wrong width`);
    }));
  }
});

test("every question the interview asks is framed, and the frame is complete", () => {
  // A question added without a brief would render as a bare list among framed ones, which
  // reads as a bug in the tool rather than as a gap in its content. Structural, so it fails
  // when the question is written rather than when someone happens to run the interview.
  for (const q of [...QUESTIONS, ...CHARTER]) {
    const b = q.brief;
    assert.ok(b, `${q.id} has no brief`);
    for (const field of ["objective", "about", "example"]) {
      assert.equal(typeof b[field], "string", `${q.id}.${field} is missing`);
      assert.ok(b[field].length > 20, `${q.id}.${field} is too short to be worth the space`);
    }
    // The example is an answer, not a restatement of the question. A brief that echoes its
    // own prompt back teaches nothing and costs two lines of terminal.
    assert.notEqual(b.example.toLowerCase(), q.ask.toLowerCase());
    assert.ok(!/^(e\.g\.|example)/i.test(b.example),
      `${q.id}.example prefixes itself; the frame already says "e.g."`);
  }
});

test("the rail marks exactly one place as here", () => {
  withEnv({ NO_COLOR: "1", TERM: "xterm" }, () => onTerminal(80, () => {
    const phases = ["Business Understanding", "Data Preparation", "Modeling", "Deployment"];
    const drawn = art.rail(phases, { current: 1 }).join("\n");
    assert.equal(drawn.split("you are here").length - 1, 1);
    assert.equal(drawn.split(ui.sym("stepDone")).length - 1, 1, "one phase is behind us");
    assert.equal(drawn.split(ui.sym("stepTodo")).length - 1, 2, "two are still to come");
  }));
});

test("a bar is exactly as long as it says it is, at any proportion", () => {
  withEnv({ NO_COLOR: "1", TERM: "xterm" }, () => {
    for (const [done, total] of [[0, 9], [1, 9], [9, 9], [0, 0], [3, 4]]) {
      assert.equal(ui.width(art.bar(done, total, { size: 24 })), 24, `${done}/${total}`);
    }
  });
});

test("wrapping keeps every word, and never exceeds the width asked for", () => {
  const text = "Preparation errors propagate: bad data here becomes wrong insight later, "
    + "and https://example.com/a/very/long/path/that/cannot/be/broken/on/a/space is unbreakable.";
  for (const n of [20, 40, 72]) {
    const lines = ui.wrap(text, n);
    for (const l of lines) assert.ok(l.length <= n, `${l.length} > ${n}: ${l}`);
    // A word may be cut when it is longer than the line, but nothing may be dropped.
    assert.equal(lines.join("").replace(/\s/g, ""), text.replace(/\s/g, ""));
  }
  assert.deepEqual(ui.wrap("", 20), [], "nothing wraps to nothing, not to one empty line");
});

test("the tool's version is the package's", async () => {
  // Stated in version.js so importing it costs no experimental-JSON warning, which makes this
  // the assertion that stops the two from drifting.
  const pkg = JSON.parse(await readFile(path.join(import.meta.dirname, "../package.json"), "utf8"));
  assert.equal(VERSION, pkg.version);
});
