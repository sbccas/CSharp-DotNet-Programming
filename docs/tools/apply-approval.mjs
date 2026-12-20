// Records a faculty approval: sets the publication flags and status lines for the chosen sections, and writes
// docs/release/approvals.json. Run it ONLY when the named approver has actually approved those sections.
//
//   node docs/tools/apply-approval.mjs --by "Name" --on YYYY-MM-DD --scope unit1,unit2            (shows the plan)
//   node docs/tools/apply-approval.mjs --by "Name" --on YYYY-MM-DD --scope all --write            (applies it)
// Sections: unit1..unit5, oop, labs, practicals, projects, assessments, resources, ebook, all.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  APPROVALS,
  contentHash,
  filesOf,
  INVENTORY,
  itemOf,
  itemsOf,
  formatJson,
} from "./approval-lib.mjs";

const ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
const arg = (n) =>
  process.argv.includes(n)
    ? process.argv[process.argv.indexOf(n) + 1]
    : undefined;
const by = arg("--by");
const on = arg("--on");
const scope = new Set((arg("--scope") ?? "").split(",").filter(Boolean));
const write = process.argv.includes("--write");
// Owner Decision G: publish the practice answers of the approved assessments.
const decisionG = process.argv.includes("--decision-g");
if (!by || !/^\d{4}-\d{2}-\d{2}$/.test(on ?? "") || !scope.size)
  throw new Error('Give --by "Name" --on YYYY-MM-DD --scope <sections>.');

const read = (f) => readFileSync(path.join(ROOT, f));
const json = (f) => JSON.parse(read(f).toString("utf8"));
const save = (f, v) =>
  writeFileSync(path.join(ROOT, f), JSON.stringify(v, null, 2) + "\n");
const files = execFileSync("git", ["-C", ROOT, "ls-files", "-z"], {
  maxBuffer: 64 * 1024 * 1024,
})
  .toString()
  .split("\0")
  .filter(Boolean);
const manifest = json("website/content-sources.json");
const inventory = json(INVENTORY);
const approvals = json(APPROVALS);
const recorded = new Map(inventory.items.map((i) => [i.item, i.files]));

export function sectionOf(e) {
  if (e.collection === "lessons") return `unit${/Unit-(\d)/.exec(e.path)[1]}`;
  if (e.collection === "supplementary") return "oop";
  if (e.collection === "practicals")
    return e.path.includes("/Mini_Projects/") ? "projects" : "practicals";
  if (e.collection === "questions") return "assessments";
  if (e.collection === "glossary") return "resources";
  return e.collection;
}

const chosen = itemsOf(manifest).filter(
  (e) => scope.has("all") || scope.has(sectionOf(e)),
);
const changed = [];
for (const e of chosen)
  for (const [f, hash] of Object.entries(recorded.get(itemOf(e)) ?? {}))
    if (!files.includes(f) || contentHash(read(f)) !== hash) changed.push(f);
const missing = chosen.filter((e) => !recorded.has(itemOf(e))).map(itemOf);
if (changed.length || missing.length)
  throw new Error(
    `Not the inventoried version, so nothing was approved:\n- ${[...changed, ...missing].join("\n- ")}`,
  );
if (decisionG)
  for (const a of chosen.filter((e) => e.collection === "assessments"))
    if (
      inventory.practiceAnswers[a.answers] !==
      createHash("sha256").update(read(a.answers)).digest("hex")
    )
      throw new Error(
        `Not the inventoried version, so nothing was approved: ${a.answers}`,
      );
console.log(
  `${chosen.length} items in ${[...scope].join(", ")} match the inventory of revision ${inventory.revision.slice(0, 7)}.`,
);
if (!write) {
  console.log("Nothing was changed. Add --write to record the approval.");
  process.exit(0);
}

const stamp = (f) => {
  let text = read(f).toString("utf8");
  if (!/^status:\s*\S+/m.test(text)) return;
  text = text.replace(/^status:[^\r\n]*/m, "status: approved");
  for (const [key, value] of [
    ["reviewedBy", JSON.stringify(by)],
    ["reviewedOn", on],
  ]) {
    const line = new RegExp(`^${key}:[^\\r\\n]*`, "m");
    text = line.test(text)
      ? text.replace(line, `${key}: ${value}`)
      : text.replace(
          /^status: approved(\r?\n)/m,
          (m, nl) => `${m}${key}: ${value}${nl}`,
        );
  }
  writeFileSync(path.join(ROOT, f), text);
};

let syllabus = read("1_Syllabus/syllabus.json").toString("utf8");
for (const e of chosen) {
  const list =
    e.collection === "labs"
      ? manifest.labs
      : e.collection === "assessments"
        ? manifest.assessments
        : manifest.entries;
  Object.assign(
    list.find((x) => itemOf(x) === itemOf(e)),
    { approved: true, approvedBy: by, approvedOn: on },
  );
  // Only the document itself carries a status line; questions and labs do not take one.
  if (!["labs", "assessments"].includes(e.collection)) stamp(e.path);
  // An official lesson's status is also held by its topic in syllabus.json; the validator requires them to agree.
  if (e.collection === "lessons") {
    const id = /^id:\s*(\S+)/m.exec(read(e.path).toString("utf8"))[1];
    syllabus = syllabus.replace(
      new RegExp(`("id": "${id}",[^}]*?"status": )"[^"]*"`),
      '$1"approved"',
    );
  }
  approvals.approvals = approvals.approvals.filter((a) => a.item !== itemOf(e));
  approvals.approvals.push({
    item: itemOf(e),
    approvedBy: by,
    approvedOn: on,
    inventoryRevision: inventory.revision,
  });
}
writeFileSync(
  path.join(ROOT, "website/content-sources.json"),
  await formatJson(ROOT, "website/content-sources.json", manifest),
);
if (decisionG) approvals.practiceAnswers = true;
save(APPROVALS, approvals);
writeFileSync(path.join(ROOT, "1_Syllabus/syllabus.json"), syllabus);
console.log(
  `Recorded. Commit the change, then run the checks before any export.`,
);
