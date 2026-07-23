/**
 * `dspm doc [type] [name]` — scaffold a document the guides prescribe.
 *
 * `init` already writes the two documents project-structure.md says a project never skips.
 * This covers the rest of the list, which the guide describes in detail and which otherwise
 * gets started from a blank page — the thing it explicitly tells you not to do.
 *
 * The document goes where the folder tree says it goes: a data dictionary in `Docs/Data`,
 * a model card and an experiment design in `Docs/Model`. Nothing is ever overwritten, since
 * a half-filled model card is worth more than a fresh empty one.
 */

import path from "node:path";
import * as ask from "../ask.js";
import { PALETTE, bold, canvasWidth, dim, emitData, ink, resolveFormat, wrap } from "../ui.js";
import { writeNew, exists } from "../scaffold.js";
import { DOCS, DOC_TYPES } from "../docs.js";

const slug = (s) => s.trim().toLowerCase().replace(/[^\w-]+/g, "-").replace(/^-|-$/g, "");

export default async function doc(type, name, target, flags) {
  const root = path.resolve(target ?? ".");
  const format = resolveFormat(flags);

  if (!type) {
    const list = DOC_TYPES.map((t) => ({ type: t, ...DOCS[t], render: undefined }));
    const w = Math.max(...DOC_TYPES.map((t) => t.length));
    emitData(list, format, (rows) => [
      `  ${bold("Documents dspm can start for you")}`,
      "",
      // Wrapped under the summary rather than under the type, so the left column stays a
      // column of names — the thing you are choosing between — and nothing else.
      ...rows.flatMap((r) => {
        const [head = "", ...rest] = wrap(r.summary, canvasWidth() - w - 5);
        return [
          `  ${ink(PALETTE.spring)(r.type.padEnd(w))}  ${head}`,
          ...rest.map((l) => `  ${" ".repeat(w)}  ${dim(l)}`),
        ];
      }),
      "",
      dim(`  dspm doc ${DOC_TYPES[0]} [name]`),
    ]);
    return 0;
  }

  const spec = DOCS[type];
  if (!spec) {
    throw new Error(`Unknown document type ${JSON.stringify(type)}. One of: ${DOC_TYPES.join(", ")}`);
  }

  // A project can have several data sets and several experiments, so the name is part of
  // the filename rather than something to overwrite.
  const title = name?.trim() || spec.label;
  const file = path.join(root, spec.dir, `${type}${name ? `-${slug(name)}` : ""}.md`);
  const rel = path.relative(root, file).replace(/\\/g, "/");

  if (await exists(file)) {
    ask.warn(`${rel} already exists — left alone.`);
    ask.under("Pass a name to start another: dspm doc " + type + " <name>");
    emitData({ type, path: rel, created: false, cite: spec.cite }, format, () => []);
    return 1;
  }

  await writeNew(file, spec.render(title));
  ask.ok(`${bold(rel)} written`);
  ask.under(`${spec.label}: ${spec.summary}`);
  ask.under(`Every prompt is a TODO — \`dspm read ${spec.cite}\` for what each one wants.`);

  emitData({ type, path: rel, created: true, cite: spec.cite }, format, (r) => [r.path]);
  return 0;
}
