/**
 * Scripting the interview by question, not by position.
 *
 * The first version of this fed a flat array and answered whatever was asked next. That
 * works exactly until someone adds a question: every later answer shifts by one, and the
 * failure surfaces somewhere else entirely. It happened — a "Project layout" question was
 * added and three tests failed with messages about notebooks, exit codes and gitignore
 * entries, none of which named the cause. Three test files had copied the helper by then,
 * so the fragility had been reproduced twice over.
 *
 * Keying on the question makes the whole class go away, and the two failure directions get
 * opposite treatment on purpose:
 *
 * - **A question nobody scripted takes its default.** Adding a question to the interview
 *   must not break a test that was not asking about it. This is what makes the suite
 *   survive the tool growing.
 * - **A scripted answer nobody asked for is an error.** That means a typo, or a question
 *   that got renamed, and defaulting silently there would hide the test scripting something
 *   that no longer exists.
 */

import * as ask from "../src/ask.js";

const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, "");

/**
 * Match a question against the scripted keys: exact first, then a forgiving contains, so a
 * test can key on "Project name" or on "name" without caring about the exact phrasing.
 */
function pick(label, entries) {
  const asked = norm(label);
  return entries.find(([k]) => norm(k) === asked)
    ?? entries.find(([k]) => asked.includes(norm(k)) || norm(k).includes(asked));
}

/**
 * Run `body` with the interview answered from `answers`, keyed by question text.
 *
 * The driver is always restored, and the unused-key check only fires when the body itself
 * succeeded — a failing assertion inside the body is the more informative error and must
 * not be masked by a complaint about the script.
 */
export async function withScript(answers, body) {
  const entries = Object.entries(answers);
  const used = new Set();
  const asked = [];

  const restore = ask.setDriver({
    interactive: () => true,
    raw: () => false,          // the numbered path; the key-driven one has its own tests
    ask: async (_prompt, label) => {
      asked.push(label);
      const hit = pick(label ?? "", entries);
      if (!hit) return "";     // not scripted: take the default

      // A keyed script answers the same question the same way every time, and `choose`
      // re-asks when an answer is not valid. Together that is an infinite loop: the test
      // does not hang, it exhausts the heap and dies with a V8 stack trace naming nothing.
      // Better to say which answer the tool kept refusing.
      used.add(hit[0]);

      // An array answers successive asks of the same question differently, which is what a
      // loop needs: the review screen asks "create this?" once to send you into the override
      // menu and again after you have changed something. A scalar keeps its old behaviour of
      // answering the same way every time.
      const times = asked.filter((a) => a === label).length;
      if (Array.isArray(hit[1])) {
        if (times > hit[1].length) {
          throw new Error(
            `"${label}" was asked ${times} times but only ${hit[1].length} answers were scripted.`,
          );
        }
        return hit[1][times - 1];
      }

      if (times > 4) {
        throw new Error(
          `"${label}" was asked ${times} times and answered ${JSON.stringify(hit[1])} each time.\n`
          + "  The tool is rejecting that answer and re-asking — it is not one of the options.",
        );
      }
      return hit[1];
    },
    close: () => {},
  });

  let result;
  try {
    result = await body();
  } finally {
    restore();
  }

  const unused = entries.map(([k]) => k).filter((k) => !used.has(k));
  if (unused.length) {
    throw new Error(
      `Scripted answers nobody asked for: ${unused.map((u) => JSON.stringify(u)).join(", ")}.\n`
      + `  The interview asked: ${asked.map((a) => JSON.stringify(a)).join(", ")}\n`
      + "  A renamed or mistyped question would look exactly like this.",
    );
  }
  return result;
}

/** The answers a full `dspm init` interview needs, so a test only states what it cares about. */
export const INTERVIEW = {
  "Project name": "Test Project",
  "What has the business asked for?": "A dashboard",
  "What does it actually need?": "A decision it can act on",
  "Who has to agree this worked?": "The retention lead",
  "How will you know it worked?": "Accounts retained per quarter",
};
