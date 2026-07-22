/**
 * Situation in, configuration out.
 *
 * This is the part that makes it a configurator rather than a form. You describe your case;
 * these rules work out the process model, the coordination framework, the layout and what
 * gets scaffolded, and every one of them carries the sentence that justifies it. The review
 * screen shows those sentences, which is what makes a derivation arguable instead of magic.
 *
 * Two rules about the rules:
 *
 * 1. **A derivation with no reason is not allowed.** Not for tidiness — a configurator that
 *    cannot say why it chose something is indistinguishable from one that guessed, and the
 *    user has no way to know which they are looking at.
 * 2. **Where the guides settle it, the reason quotes the guide.** "Cookiecutter because you
 *    work alone" is arguable; "because methodology.md calls TDSP a poor fit for a lone data
 *    scientist" is checkable. Anything not settled by the guides says so in its own voice
 *    rather than borrowing authority it does not have.
 */

/** A derived value and the sentence that justifies it. `cite` when a guide settles it. */
const from = (value, why, cite = null) => ({ value, why, cite });

const productionBound = (s) => s.deliverable === "job" || s.deliverable === "service";

/**
 * The coordination framework.
 *
 * The clearest derivation of the set, and the one the old interview most obviously got
 * wrong by asking: a coordination framework coordinates a team, so offering one to a lone
 * practitioner was asking them to pick a tool for a problem they do not have.
 */
function framework(s) {
  if (s.team === "solo") {
    return from("none",
      "a framework coordinates a team; on your own there is nothing to coordinate",
      "roles-and-collaboration.md#team-coordination-and-team-practices");
  }
  if (s.team === "small" && s.horizon !== "fixed") {
    return from("kanban",
      "a few people with no fixed date — a board makes the work visible without a cadence to defend",
      "methodology.md#kanban");
  }
  return from("data-driven-scrum",
    "estimates on this work are unreliable, and capability-based iterations do not pretend otherwise",
    "methodology.md#data-driven-scrum");
}

/**
 * The process model.
 *
 * Never TDSP for one person: methodology.md says outright that it "is a poor fit for a lone
 * data scientist or a project with no production goal", and the tool used to offer it to
 * exactly those people.
 */
function model(s) {
  if (s.sensitivity === "regulated") {
    return from("crisp-ml-q",
      "a regulated domain makes robustness and fairness a real project risk, which is what the quality layer is for",
      "methodology.md#alternatives-to-crisp-dm");
  }
  if (s.team === "multi" && productionBound(s)) {
    return from("tdsp",
      "production-bound and multi-role, which is the case TDSP was written for",
      "methodology.md#alternatives-to-crisp-dm");
  }
  return from("crisp-dm",
    "nothing here calls for something heavier, and this is where the guides say to start",
    "methodology.md#crisp-dm");
}

/**
 * The folder layout — its own axis, independent of both the model and the framework.
 * project-structure.md is explicit that framework artefacts live in a tracker and are "kept
 * out of the repository", and only TDSP ships a directory structure at all.
 */
function template(s) {
  if (s.team === "multi" && productionBound(s)) {
    return from("tdsp",
      "several roles shipping to production need somewhere obvious to put each kind of work",
      "project-structure.md#the-repository-layout");
  }
  return from("cookiecutter",
    "a smaller tree, because the full document set is disproportionate here",
    "project-structure.md#the-two-documents-you-never-skip");
}

/** What the deliverable implies for deployment scaffolding. A direct mapping, not a judgement. */
function target(s) {
  const map = {
    finding: from("report", "an answer, not a system — nothing is served"),
    notebook: from("report", "run by a human, so there is nothing to deploy"),
    job: from("batch", "it runs on a schedule, so it needs a pinned runtime"),
    service: from("service", "another system calls it, so it needs an interface and a container"),
    dashboard: from("dashboard", "the visualisation is the product"),
  };
  return map[s.deliverable] ?? map.finding;
}

/**
 * The baseline, which this interview gets for free by asking what the work replaces.
 *
 * practices.md requires a non-ML heuristic baseline "both to communicate impact to
 * stakeholders and to test whether the ML problem is even formulated correctly". Asked
 * abstractly, nobody fills it in. Asked as "what does it replace", most projects answer it
 * without noticing.
 */
function baseline(s) {
  const cite = "practices.md#decide-what-success-means-before-you-model";
  const map = {
    manual: from("the manual process it replaces", "beat what people do by hand today, measured the same way", cite),
    rules: from("the existing rules", "the threshold or query in use now is the number to beat", cite),
    model: from("the model in production", "a replacement has to beat the incumbent, not the absence of one", cite),
    nothing: from("**TODO** — none yet", "nothing to beat means you must build a heuristic to compare against", cite),
  };
  return map[s.replaces] ?? map.nothing;
}

/**
 * Documents the situation obliges, beyond the charter and exit report that every project
 * owes. Returned as a list rather than a flag because the reasons differ and each is worth
 * saying separately.
 */
function documents(s) {
  const docs = [];
  if (s.sensitivity === "regulated") {
    docs.push({ type: "model-card", why: "a regulated domain — expected behaviour across groups has to be written down",
      cite: "project-structure.md#documentation" });
  }
  if (s.sensitivity !== "none") {
    docs.push({ type: "data-dictionary", why: "personal data — where it came from and whether you may use it is not optional",
      cite: "project-structure.md#data-management" });
  }
  if (s.data === "extract" || s.data === "collect") {
    docs.push({ type: "data-dictionary", why: "data you have to go and get needs its provenance recorded as you get it",
      cite: "project-structure.md#data-management" });
  }
  if (s.deliverable === "service" || s.deliverable === "job") {
    docs.push({ type: "runbook", why: "something that runs unattended will eventually page someone",
      cite: "project-structure.md#documentation" });
  }
  // Same document reached by two routes is still one document.
  return docs.filter((d, i) => docs.findIndex((o) => o.type === d.type) === i);
}

/**
 * How much to create.
 *
 * Seventeen folders in an empty directory is setup; the same seventeen in a repository with
 * six months of history is a mess somebody has to clean up. The tool used to do both.
 */
function scope(s, detected) {
  const repo = detected?.repository;
  if (repo?.established) {
    return from("additive",
      `${repo.fileCount} files are already here — only what is missing gets created`);
  }
  return from("full", "nothing here yet, so the whole layout goes in");
}

/** The first phase's real risk, said plainly. Not configuration; orientation. */
function watchOut(s) {
  if (s.data === "none") {
    return from("whether the data can exist at all",
      "there is no data yet, so the first deliverable is a feasibility answer, and \"do not build this\" is a legitimate one",
      "project-structure.md#decide-what-the-project-is-before-you-scaffold-it");
  }
  if (s.data === "collect") {
    return from("how long collection actually takes",
      "collection and labelling are where timelines go, and they are hard to shorten once started");
  }
  if (s.data === "extract") {
    return from("access, not modelling",
      "pulling from production systems usually waits on permissions rather than on code");
  }
  if (s.replaces === "nothing") {
    return from("having nothing to compare against",
      "with no incumbent, a model can look good and still be worse than a rule nobody wrote down",
      "practices.md#decide-what-success-means-before-you-model");
  }
  return null;
}

/**
 * Everything derived from one situation, in one object.
 *
 * `detected` may be null: derivation must work without ever having looked at the directory,
 * because the headless path answers by flag and may run against a directory that does not
 * exist yet.
 */
export function derive(situation, detected = null) {
  return {
    model: model(situation),
    framework: framework(situation),
    template: template(situation),
    target: target(situation),
    baseline: baseline(situation),
    documents: documents(situation),
    scope: scope(situation, detected),
    watchOut: watchOut(situation),
    // Notebooks hold the reasoning, not just the output, and a diff nobody reads costs less
    // than a decision nobody can reconstruct. Overridable like everything else.
    versionNotebooks: from(true, "notebooks carry the reasoning; losing that history costs more than the diff noise",
      "project-structure.md#the-repository-layout"),
  };
}

/** The derived choices a user may override at review, in the order they are shown. */
export const OVERRIDABLE = ["model", "framework", "template", "target"];
