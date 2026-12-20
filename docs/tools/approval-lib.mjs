// Shared by the approval and export tools: which files belong to a manifest entry, and a content hash that ignores
// only the lines an approval itself changes.
import { createHash } from "node:crypto";
import path from "node:path";
import { pathToFileURL } from "node:url";

export const INVENTORY = "docs/release/approval-inventory.json";
export const APPROVALS = "docs/release/approvals.json";

export const itemOf = (e) => e.path ?? e.id;

export function contentHash(data) {
  const bytes = Buffer.from(data);
  if (bytes.includes(0))
    return createHash("sha256").update(bytes).digest("hex");
  const text = bytes
    .toString("utf8")
    .replace(/\r\n/g, "\n")
    .replace(/^(status|reviewedBy|reviewedOn):.*\n/gm, "");
  return createHash("sha256").update(text).digest("hex");
}

/** Every manifest item, with labs and assessments, each tagged with its collection. */
export const itemsOf = (manifest) => [
  ...manifest.entries,
  ...(manifest.labs ?? []).map((l) => ({ ...l, collection: "labs" })),
  ...(manifest.assessments ?? []).map((a) => ({
    ...a,
    collection: "assessments",
  })),
];

const topicCode = (p) =>
  /\/(\d)\.(\d\d)[_-]/.exec(p)?.slice(1).map(Number).join(".") ??
  /\/(\d+)-(\d+)-[^/]*\.mdx?$/.exec(p)?.slice(1).map(Number).join(".");

/**
 * The academic files of an item: the listed file, the whole project folder of a practical, the local pictures and
 * diagrams a document refers to, the demonstrations of a lesson's topic, a quiz's written bank, a lab's sources.
 */
export function filesOf(entry, files, read) {
  if (entry.collection === "labs") {
    const id = entry.id.toLowerCase();
    return files.filter(
      (f) =>
        f.startsWith(`website/src/labs/${id}/`) ||
        f.startsWith(`website/lab-sources/${id}/`),
    );
  }
  const listed = entry.path ?? entry.questions;
  const out = new Set();
  if (listed.endsWith("practical.yaml")) {
    const dir = path.posix.dirname(listed) + "/";
    files.filter((f) => f.startsWith(dir)).forEach((f) => out.add(f));
    return [...out];
  }
  out.add(listed);
  // The capstone's documents are the listed entries; its program, database scripts and pictures go with them.
  if (entry.collection === "projects") {
    const root = `${listed.split("/").slice(0, 2).join("/")}/`;
    files.filter((f) => f.startsWith(root)).forEach((f) => out.add(f));
  }
  if (entry.collection === "assessments") {
    const dir = path.posix.dirname(listed);
    files
      .filter((f) => f.startsWith(`${dir}/`) && f.endsWith("_Question_Bank.md"))
      .forEach((f) => out.add(f));
  }
  for (const [, ref] of read(listed)
    .toString("utf8")
    .matchAll(/\]\((?!https?:|#)([^)\s]+\.(?:svg|png|jpg|webp|gif))/gi)) {
    const target = path.posix.join(path.posix.dirname(listed), ref);
    if (files.includes(target)) out.add(target);
  }
  if (entry.collection === "lessons") {
    const code = topicCode(listed);
    files
      .filter((f) => f.includes("/Demos/") && code && topicCode(f) === code)
      .forEach((f) => out.add(f));
  }
  return [...out];
}

/** JSON text laid out as the repository's formatter expects, so format:check still passes after a tool writes it. */
export async function formatJson(root, file, value) {
  const prettier = await import(
    pathToFileURL(path.join(root, "website/node_modules/prettier/index.mjs"))
      .href
  );
  const target = path.join(root, file);
  return prettier.format(JSON.stringify(value, null, 2), {
    ...(await prettier.resolveConfig(target)),
    plugins: [], // JSON needs none, and the configured ones cannot be resolved from the repository root
    filepath: target,
  });
}
