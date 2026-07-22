/**
 * Adding what a stack needs to a dependency file that already exists.
 *
 * The old behaviour was `writeNew`: if `requirements.txt` was there, dspm wrote nothing and
 * said nothing. That is safe and useless — the common case is a project with three
 * dependencies already declared, and the useful act is adding the four it is missing.
 *
 * Three rules make that safe to do:
 *
 * 1. **Never touch a line that is already there.** Pins, extras, markers, comments and
 *    ordering are all somebody's decisions. Missing packages are appended; nothing is
 *    rewritten.
 * 2. **A declared package is declared however it is spelled.** `scikit_learn`,
 *    `scikit-learn`, `pandas==2.1.0`, `pandas[performance]` and `pandas ; python_version>"3.10"`
 *    are all pandas. Normalising before comparing is what stops a duplicate that pip would
 *    then resolve twice.
 * 3. **Never mangle TOML.** A `pyproject.toml` whose dependency array cannot be located
 *    confidently is left alone and reported, because a half-edited build file costs more
 *    than a manual copy-paste.
 */

import { readFile, writeFile, access, mkdir } from "node:fs/promises";
import path from "node:path";

const exists = async (p) => { try { await access(p); return true; } catch { return false; } };
const read = async (p) => { try { return await readFile(p, "utf8"); } catch { return null; } };

/**
 * PEP 503 normalisation, near enough: a requirement string down to the name it declares.
 * Returns null for a line that declares nothing — a comment, a flag, an editable install.
 */
export function packageName(requirement) {
  const line = String(requirement).split("#")[0].trim();
  if (!line || line.startsWith("-")) return null;
  const name = line.split(/[<>=!~;[\s]/)[0].trim();
  return name ? name.toLowerCase().replace(/[-_.]+/g, "-") : null;
}

const declaredIn = (lines) => new Set(lines.map(packageName).filter(Boolean));

/** What the stack asks for that the project has not already declared, in stack order. */
export function missingFrom(declared, wanted) {
  const have = declared instanceof Set ? declared : declaredIn(declared);
  return wanted.filter((w) => !have.has(packageName(w)));
}

async function mergeRequirements(file, wanted) {
  const existing = await read(file);
  if (existing == null) {
    return {
      action: "created",
      content: `# Pin these before anything reaches production: project-structure.md asks you to\n`
        + `# match software versions between development and production, or the model behaves\n`
        + `# differently once it is deployed.\n${wanted.join("\n")}\n`,
      added: wanted,
    };
  }

  const missing = missingFrom(existing.split(/\r?\n/), wanted);
  if (!missing.length) return { action: "unchanged", added: [] };

  // Appended, never rewritten: the ordering, pins and comments above are decisions someone
  // made, and a scaffolder is the last thing that should be re-flowing them.
  const body = existing.replace(/\s*$/, "");
  return {
    action: "extended",
    content: `${body}\n\n# Added by dspm for the stack you chose.\n${missing.join("\n")}\n`,
    added: missing,
  };
}

/**
 * pyproject.toml, edited only when the shape is unambiguous.
 *
 * Matching `dependencies = [ ... ]` with a regex is exactly the kind of thing that works
 * until it silently does not, so the bar for touching the file is that the array is found,
 * closed, and contains only string entries. Anything else is reported for a human to paste,
 * which is a worse experience and a much better failure.
 */
async function mergePyproject(file, wanted) {
  const existing = await read(file);
  if (existing == null) return null;

  const match = /(^|\n)(\s*)dependencies\s*=\s*\[([^\]]*)\]/.exec(existing);
  if (!match) {
    return { action: "manual", added: wanted, reason: "no dependencies array found" };
  }
  const inner = match[3];
  const entries = [...inner.matchAll(/["']([^"']+)["']/g)].map((m) => m[1]);
  if (inner.trim() && entries.length === 0) {
    return { action: "manual", added: wanted, reason: "the dependencies array is not a plain list of strings" };
  }

  const missing = missingFrom(entries, wanted);
  if (!missing.length) return { action: "unchanged", added: [] };

  const indent = `${match[2]}  `;
  const kept = entries.map((e) => `${indent}"${e}",`);
  const fresh = missing.map((m) => `${indent}"${m}",`);
  const rebuilt = `${match[1]}${match[2]}dependencies = [\n${[...kept, ...fresh].join("\n")}\n${match[2]}]`;
  // No `file` key here: the caller names it, and returning an absolute path from inside a
  // spread silently overrode that and printed the whole temp directory at the user.
  return {
    action: "extended",
    content: existing.slice(0, match.index) + rebuilt + existing.slice(match.index + match[0].length),
    added: missing,
  };
}

/**
 * Put the stack's packages where this project already declares its dependencies.
 *
 * Preference order is the project's, not ours: if a `pyproject.toml` is here, that is where
 * dependencies live and a stray `requirements.txt` would be a second source of truth.
 */
export async function applyStack(root, { language, packages, codeDir = "Code" }) {
  if (language === "sql-bi") return { file: null, action: "skipped", added: [] };

  if (language === "r") {
    const file = path.join(root, codeDir, "install.R");
    if (await exists(file)) {
      const existing = await read(file);
      const have = new Set([...existing.matchAll(/["']([^"']+)["']/g)].map((m) => m[1].toLowerCase()));
      const missing = packages.filter((p) => !have.has(p.toLowerCase()));
      if (!missing.length) return { file: "install.R", action: "unchanged", added: [] };
      await writeFile(file,
        `${existing.replace(/\s*$/, "")}\n\n# Added by dspm for the stack you chose.\n`
        + `install.packages(c(${missing.map((m) => `"${m}"`).join(", ")}))\n`, "utf8");
      return { file: `${codeDir}/install.R`, action: "extended", added: missing };
    }
    await writeFile(file,
      `# Packages this project needs. Run once: Rscript install.R\n`
      + `install.packages(c(${packages.map((p) => `"${p}"`).join(", ")}))\n`, "utf8");
    return { file: `${codeDir}/install.R`, action: "created", added: packages };
  }

  const pyproject = path.join(root, "pyproject.toml");
  if (await exists(pyproject)) {
    const result = await mergePyproject(pyproject, packages);
    if (result.action === "extended") await writeFile(pyproject, result.content, "utf8");
    return { file: "pyproject.toml", ...result };
  }

  const requirements = path.join(root, "requirements.txt");
  const result = await mergeRequirements(requirements, packages);
  if (result.content) await writeFile(requirements, result.content, "utf8");
  return { file: "requirements.txt", ...result };
}
