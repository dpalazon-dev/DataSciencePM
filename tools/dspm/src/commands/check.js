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
 */

import path from "node:path";
import * as ask from "../ask.js";
import * as project from "../project.js";
import { accent, bold, danger, dim, emitData, resolveFormat, success, sym, warning } from "../ui.js";
import { audit } from "../audit.js";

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
  const shown = flags.all ? result.findings : result.findings.filter((f) => !f.ok);

  emitData({ ...result, project: state?.name ?? null, phase: state?.phase ?? null }, format, (r) => {
    if (!shown.length) return [success(`${sym("tick")} Nothing to fix — ${r.passed} rules pass.`)];
    return [
      ...shown.map((f) => {
        const mark = f.ok ? success(sym("tick"))
          : f.level === "error" ? danger(sym("cross")) : warning(sym("bang"));
        const lines = [`${mark} ${f.ok ? f.message : bold(f.message)}`];
        if (f.fix) lines.push(`  ${dim(sym("branch"))} ${dim(f.fix)}`);
        // The citation is the point: a rule you cannot trace back to the text that
        // mandates it is a rule nobody can argue with, which is worse than a wrong rule.
        if (f.cite) lines.push(`  ${dim(sym("branch"))} ${accent(f.cite)}`);
        return lines.join("\n");
      }),
      "",
      dim(`${r.errors} error${r.errors === 1 ? "" : "s"}, `
        + `${r.warnings} warning${r.warnings === 1 ? "" : "s"}, ${r.passed} passing`),
    ];
  });

  if (result.errors && format !== "json") {
    ask.note(`\n  Read a rule's reasoning with \`dspm read <citation>\`.`);
  }
  return result.errors ? 1 : 0;
}
