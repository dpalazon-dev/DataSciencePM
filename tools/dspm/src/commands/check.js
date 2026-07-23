/**
 * `dspm check` — audit the project against the guides' own rules.
 *
 * The command that makes the knowledge enforceable rather than merely readable. Everything
 * else dspm does is advisory; this one can fail a build.
 *
 * Exit codes are the interface here. 0 when nothing is wrong, 1 when an error-level rule
 * fails. Warnings never fail, so a team can put this in CI on day one without the build
 * going red over a stub document — and the things that do fail it are the ones the guides
 * call non-negotiable or that cannot be undone.
 *
 * A project can turn a rule off or down via `.dspmrc.json` (audit.js applies it); that is
 * the escape hatch for the one rule that does not fit, so a team is not stuck choosing
 * between fixing it and disabling `check` entirely. An overridden rule keeps showing up here
 * regardless of `--all` — the reason it was overridden is exactly what a passing summary
 * would otherwise bury.
 */

import path from "node:path";
import * as ask from "../ask.js";
import * as project from "../project.js";
import { PALETTE, accent, bold, dim, emitData, ink, resolveFormat, sym } from "../ui.js";
import { badge, bar } from "../art.js";
import { audit } from "../audit.js";

/** `2 errors`, or nothing at all when there are none — a badge reading `0 errors` is noise
 *  wearing the livery of an alarm. */
const count = (n, word, color) => (n ? [badge(`${n} ${word}${n === 1 ? "" : "s"}`, color)] : []);

export default async function check(target, flags) {
  const root = path.resolve(target ?? ".");
  const format = resolveFormat(flags);

  // Loading state first gives a clear "run dspm init" rather than a list of failures whose
  // real cause is that this is not a dspm project at all.
  let state = null;
  try {
    state = await project.load(root);
  } catch (err) {
    if (!flags.force) throw err;
  }

  const result = await audit(root, state);
  // An overridden rule no longer fails the build, but it must not disappear either — a rule
  // silenced by config is exactly what a plain "nothing to fix" summary would hide, and the
  // whole point of requiring a reason is that the choice stays visible to whoever reads this.
  const shown = flags.all ? result.findings : result.findings.filter((f) => !f.ok || f.overridden);

  emitData({ ...result, project: state?.name ?? null, phase: state?.phase ?? null }, format, (r) => {
    const total = r.passed + r.errors + r.warnings;
    // Two columns of indent, the same as every status line the rest of the tool writes. This
    // output goes to stdout because it is the answer rather than the progress, but it is read
    // in the same terminal on the same run as the ticks from `init`, and a report that starts
    // at column zero next to them looks like a different program's.
    const branch = `    ${dim(sym("branch"))}`;
    if (!shown.length) {
      return [
        `  ${bar(r.passed, total)}  ${ink(PALETTE.mint)(sym("tick"))} `
        + `${bold("Nothing to fix")} ${dim(`— ${r.passed} rules pass.`)}`,
      ];
    }
    return [
      ...shown.map((f) => {
        if (f.overridden === "off") {
          const lines = [`  ${dim(sym("bullet"))} ${dim(`${f.id} disabled by config`)} — ${f.reason}`];
          if (f.cite) lines.push(`${branch} ${accent(f.cite)}`);
          return lines.join("\n");
        }
        const mark = f.ok ? ink(PALETTE.mint)(sym("tick"))
          : f.level === "error" ? ink(PALETTE.rose)(sym("cross")) : ink(PALETTE.amber)(sym("bang"));
        const lines = [`  ${mark} ${f.ok ? f.message : bold(f.message)}`];
        if (f.overridden === "warn") {
          lines.push(`${branch} ${dim(`downgraded from error by config — ${f.reason}`)}`);
        }
        if (f.fix) lines.push(`${branch} ${dim(f.fix)}`);
        // The citation is the point: a rule you cannot trace back to the text that
        // mandates it is a rule nobody can argue with, which is worse than a wrong rule.
        if (f.cite) lines.push(`${branch} ${accent(f.cite)}`);
        return lines.join("\n");
      }),
      "",
      // The bar carries the proportion and the badges carry the counts, so neither has to be
      // read to get the other: how bad it is at a glance, exactly how bad on a second look.
      [
        `  ${bar(r.passed, total, { color: r.errors ? PALETTE.rose : r.warnings ? PALETTE.amber : PALETTE.mint })}`,
        ...count(r.errors, "error", PALETTE.rose),
        ...count(r.warnings, "warning", PALETTE.amber),
        dim(`${r.passed} passing${r.disabled ? `, ${r.disabled} disabled` : ""}`),
      ].join("  "),
    ];
  });

  if (result.errors && format !== "json") {
    ask.note(`\n  Read a rule's reasoning with \`dspm read <citation>\`.`);
  }
  return result.errors ? 1 : 0;
}
