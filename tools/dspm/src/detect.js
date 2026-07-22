/**
 * What the target directory already says, so the interview does not ask for it.
 *
 * A configurator that asks your language with a `pyproject.toml` sitting in front of it is
 * not looking. Every fact recovered here is a question removed, and the ones removed are
 * precisely the mechanical ones — the questions worth a human's attention are about
 * intent, which no amount of sniffing recovers.
 *
 * Detection is advisory: it fills a default that the review screen shows and lets you
 * change. It never silently decides, because a wrong guess the user cannot see is worse
 * than a question they found tedious.
 */

import { readdir, readFile, access, stat } from "node:fs/promises";
import path from "node:path";

const exists = async (p) => { try { await access(p); return true; } catch { return false; } };
const read = async (p) => { try { return await readFile(p, "utf8"); } catch { return null; } };
const list = async (p) => { try { return await readdir(p); } catch { return []; } };

/** Files anywhere near the top, which is where a project's nature is usually visible. */
async function shallowFiles(root, depth = 2) {
  const out = [];
  const walk = async (dir, left) => {
    for (const name of await list(dir)) {
      if (name === "node_modules" || name === ".git" || name === ".venv") continue;
      const full = path.join(dir, name);
      let s;
      try { s = await stat(full); } catch { continue; }
      if (s.isDirectory()) { if (left > 0) await walk(full, left - 1); }
      else out.push(path.relative(root, full).replace(/\\/g, "/"));
    }
  };
  await walk(root, depth);
  return out;
}

const PY_MARKERS = ["pyproject.toml", "requirements.txt", "setup.py", "Pipfile", "environment.yml"];
const R_MARKERS = ["DESCRIPTION", "renv.lock", ".Rprofile"];

/**
 * Language, from build files first and source files second.
 *
 * A declared dependency is a stronger signal than a stray script: a repository with a
 * `pyproject.toml` is a Python project even if the only file committed so far is a
 * notebook someone exported.
 */
function detectLanguage(files) {
  const has = (n) => files.some((f) => f === n || f.endsWith(`/${n}`));
  const anyExt = (e) => files.some((f) => f.toLowerCase().endsWith(e));

  const python = PY_MARKERS.some(has) || anyExt(".py") || anyExt(".ipynb");
  const r = R_MARKERS.some(has) || anyExt(".r") || anyExt(".rmd");

  if (python && r) return { value: "python-r", why: "Python and R files are both present" };
  if (python) return { value: "python", why: PY_MARKERS.find(has) ?? "Python files are present" };
  if (r) return { value: "r", why: R_MARKERS.find(has) ?? "R files are present" };
  if (anyExt(".sql")) return { value: "sql-bi", why: "SQL files and no Python or R" };
  return null;
}

const STACK_MARKERS = [
  ["pytorch", /(^|\s|=|")torch(\s|=|"|$|>|<)|pytorch/im],
  ["tensorflow", /tensorflow|keras/im],
  ["sklearn", /scikit-learn|sklearn/im],
];

async function detectStack(root, files) {
  const declared = await Promise.all(
    PY_MARKERS.map((m) => read(path.join(root, m))),
  );
  const text = declared.filter(Boolean).join("\n");
  if (!text) return null;
  for (const [value, re] of STACK_MARKERS) {
    if (re.test(text)) return { value, why: "declared in the project's dependencies" };
  }
  return null;
}

/**
 * Whether this is a new project or a running one.
 *
 * The distinction changes what scaffolding means. Creating seventeen folders in an empty
 * directory is setup; creating them in a repository with six months of history is a mess
 * somebody has to clean up. The tool used to treat both the same.
 */
async function detectRepository(root, files) {
  const isGit = await exists(path.join(root, ".git"));
  const head = await read(path.join(root, ".git", "HEAD"));
  // A .git with no refs is `git init` and nothing else — still greenfield in every sense
  // that matters here.
  const refs = isGit ? await list(path.join(root, ".git", "refs", "heads")) : [];
  const tracked = files.filter((f) => !f.startsWith(".git/"));

  return {
    isGit,
    hasHistory: refs.length > 0,
    hasClaudeMd: await exists(path.join(root, "CLAUDE.md")),
    fileCount: tracked.length,
    // Work already here, whether or not anyone has committed it. Keying this on git alone
    // called a directory with a pyproject, notebooks and a CI pipeline "empty", which is
    // both false and exactly the case where dropping a full tree on top does damage.
    established: tracked.length > 3,
  };
}

/** Tooling the project already has, so nothing proposes what is already solved. */
async function detectTooling(root, files) {
  const found = [];
  const anyPath = (frag) => files.some((f) => f.toLowerCase().includes(frag));

  if (anyPath(".github/workflows") || anyPath(".gitlab-ci") || (await exists(path.join(root, "Jenkinsfile")))) {
    found.push({ id: "ci", label: "CI", why: "a pipeline definition is present" });
  }
  if (anyPath("dockerfile") || anyPath("docker-compose")) {
    found.push({ id: "docker", label: "Docker", why: "a Dockerfile is present" });
  }
  if (await exists(path.join(root, ".dvc"))) {
    found.push({ id: "dvc", label: "DVC", why: "a .dvc directory is present" });
  }
  const deps = (await Promise.all(PY_MARKERS.map((m) => read(path.join(root, m))))).filter(Boolean).join("\n");
  if (/mlflow/i.test(deps)) found.push({ id: "mlflow", label: "MLflow", why: "declared in dependencies" });
  if (/dvc/i.test(deps) && !found.some((t) => t.id === "dvc")) {
    found.push({ id: "dvc", label: "DVC", why: "declared in dependencies" });
  }
  return found;
}

export async function detect(root) {
  const files = await shallowFiles(root);
  return {
    language: detectLanguage(files),
    stack: await detectStack(root, files),
    repository: await detectRepository(root, files),
    tooling: await detectTooling(root, files),
  };
}
