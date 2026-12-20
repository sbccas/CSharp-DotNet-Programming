// Exports a release snapshot from ONE exact revision, by allowlist. It copies files only: no .git, no history,
// no remote. It does not initialise a repository and publishes nothing. See docs/FRESH_RELEASE_SNAPSHOT_PROCEDURE.md.
//
//   node docs/tools/export-release.mjs --inventory                       write docs/release/approval-inventory.json
//   node docs/tools/export-release.mjs --revision <sha> --out <folder>   export what is approved at that revision
// Options:
//   --decision-g                    also copy the practice answers of approved assessments (owner Decision G)
//   --include-winforms-screenshots  keep the Windows Forms screenshots (owner decision); otherwise a placeholder
//
// Every released academic file must have the SHA-256 recorded in docs/release/approval-inventory.json, so a file
// that changed after faculty saw the inventory stops the export.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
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
const PLACEHOLDER = "docs/launch/final/screenshot-placeholder.png";
const { checkText, checkPath } = await import(
  pathToFileURL(path.join(ROOT, "website/scripts/check-tracked-files.mjs")).href
);

const arg = (name) =>
  process.argv.includes(name)
    ? process.argv[process.argv.indexOf(name) + 1]
    : undefined;
const has = (name) => process.argv.includes(name);
const git = (...a) =>
  execFileSync("git", ["-C", ROOT, ...a], { maxBuffer: 512 * 1024 * 1024 });
const sha256 = (b) => createHash("sha256").update(b).digest("hex");

/** Files that are not academic content: software, licences, the syllabus transcription and public project documents. */
const SOFTWARE = [
  /^(LICENSE|LICENSE-CONTENT\.txt|THIRD_PARTY_NOTICES\.md|README\.md|CONTRIBUTING\.md|CHANGELOG\.md|\.gitignore|\.gitattributes)$/,
  /^website\//,
  /^\.github\/workflows\//,
  /^(4_Assignments|7_Previous_Year_Papers)\/README\.md$/,
  /^6_eBooks_ExtraResources\/LICENSE_NOTICE\.md$/,
  /^1_Syllabus\/(syllabus\.json|README\.md)$/,
  /^3_Projects_Presentations\/Practical_Programs\/(_harness\/|Unit-\d\/_database\/|[^/]*\.(props|targets|json|md)$)/,
  /^docs\/(launch\/final|proposed|verification|tools\/(export-release|apply-approval|approval-lib)\.mjs|release)(\/|$)/,
  /^docs\/(LICENSING|SYLLABUS_COVERAGE|CONTENT_GUIDELINES|PROGRESS_AND_QUIZ|ASSET_PROVENANCE_REGISTER)\.md$/,
];
/** Never exported, whatever else matches. */
const NEVER = [
  /(^|\/)_private\//,
  /(^|\/)practice\//,
  /^docs\/screenshots\//,
  /^docs\/launch\/screenshots\//,
  /^docs\/assets\//,
  /\.pdf$/i,
];
const ACADEMIC = /^[2-6]_/;
const SCREENSHOT =
  /^(2_Lecture_Notes\/.*\/images\/.*\.png|3_Projects_Presentations\/.*\/form\.png|3_Projects_Presentations\/Student_Management_System\/docs\/screenshots\/.*\.png)$/;

function load(revision) {
  const files = git("ls-tree", "-r", "--name-only", "-z", revision)
    .toString("utf8")
    .split("\0")
    .filter(Boolean);
  const read = (f) => git("cat-file", "blob", `${revision}:${f}`);
  const manifest = JSON.parse(
    read("website/content-sources.json").toString("utf8"),
  );
  return { files, read, manifest, items: itemsOf(manifest) };
}

if (has("--inventory")) {
  const revision = git("rev-parse", "HEAD").toString().trim();
  const { files, read, items } = load(revision);
  const list = items.map((e) => ({
    collection: e.collection,
    item: itemOf(e),
    files: Object.fromEntries(
      filesOf(e, files, read)
        .sort()
        .map((f) => [f, contentHash(read(f))]),
    ),
  }));
  // Practice answers are not in Git; their hashes come from the working tree, for Decision G.
  const answers = Object.fromEntries(
    items
      .filter((e) => e.answers && existsSync(path.join(ROOT, e.answers)))
      .map((e) => [
        e.answers,
        sha256(readFileSync(path.join(ROOT, e.answers))),
      ]),
  );
  mkdirSync(path.join(ROOT, "docs/release"), { recursive: true });
  writeFileSync(
    path.join(ROOT, INVENTORY),
    JSON.stringify(
      { revision, items: list, practiceAnswers: answers },
      null,
      1,
    ) + "\n",
  );
  console.log(
    `Inventory of ${list.length} items at ${revision.slice(0, 7)} written to ${INVENTORY}`,
  );
  process.exit(0);
}

const revision = arg("--revision");
const out = arg("--out") && path.resolve(arg("--out"));
if (!/^[0-9a-f]{40}$/.test(revision ?? "") || !out)
  throw new Error(
    "Give --revision <full 40-character commit id> and --out <folder>.",
  );
if (out === ROOT || out.startsWith(ROOT + path.sep))
  throw new Error("The output folder must be outside the working repository.");
if (existsSync(out) && readdirSync(out).length)
  throw new Error(`The output folder is not empty: ${out}`);

const { files, read, manifest, items } = load(revision);
const inventory = JSON.parse(readFileSync(path.join(ROOT, INVENTORY), "utf8"));
const recorded = Object.assign({}, ...inventory.items.map((i) => i.files));
const unapprovedLabs = (manifest.labs ?? [])
  .filter((l) => l.approved !== true)
  .map((l) => l.id);
if (unapprovedLabs.length && !has("--allow-unapproved-lab-source"))
  throw new Error(
    `Labs not approved: ${unapprovedLabs.join(", ")}. Their source is part of the website code; see the procedure.`,
  );

const academic = new Set(
  items
    .filter((e) => e.approved === true)
    .flatMap((e) => filesOf(e, files, read)),
);
const selected = files.filter(
  (f) =>
    !NEVER.some((r) => r.test(f)) &&
    (academic.has(f) || SOFTWARE.some((r) => r.test(f))),
);
const problems = [];
const placeholder = readFileSync(path.join(ROOT, PLACEHOLDER));
const written = {};
const write = (f, data) => {
  const target = path.join(out, f);
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, data);
  written[f] = sha256(data);
};

const approved = new Set(items.filter((e) => e.approved === true).map(itemOf));
const exportedManifest = {
  ...manifest,
  entries: manifest.entries.filter((e) => approved.has(e.path)),
  assessments: (manifest.assessments ?? []).filter((a) => approved.has(a.id)),
};

for (const f of selected) {
  let data = read(f);
  if (academic.has(f) && ACADEMIC.test(f) && recorded[f] !== contentHash(data))
    problems.push(`Not the recorded version: ${f}`);
  if (SCREENSHOT.test(f) && !has("--include-winforms-screenshots"))
    data = placeholder;
  // Every exported academic item is approved, so the README's draft warning is replaced by the true statement.
  if (f === "README.md" && exportedManifest.entries.length)
    data = Buffer.from(
      data
        .toString("utf8")
        .replace(
          /<!-- status:start -->[\s\S]*?<!-- status:end -->/,
          "> The academic content in this release has been approved by the subject faculty. See\n> [docs/release/approvals.json](docs/release/approvals.json). Anything not approved is not included.",
        ),
    );
  if (f === "website/content-sources.json")
    data = Buffer.from(await formatJson(ROOT, f, exportedManifest));
  problems.push(...checkPath(f).map((why) => `${f}: ${why}`));
  if (!data.includes(0))
    problems.push(
      ...checkText(f, data.toString("utf8")).map((why) => `${f}: ${why}`),
    );
  write(f, data);
}
const record = JSON.parse(read("docs/release/approvals.json").toString("utf8"));
if (has("--decision-g") && record.practiceAnswers !== true)
  throw new Error(
    "Decision G is not recorded at this revision (apply-approval.mjs --decision-g).",
  );
if (has("--decision-g")) {
  // The snapshot's own ignore rule would keep the approved files out of its first commit.
  const names = exportedManifest.assessments
    .map((a) => `!${a.answers}`)
    .join("\n");
  write(
    ".gitignore",
    Buffer.from(
      read(".gitignore")
        .toString("utf8")
        .replace(
          /^5_QuestionBank\/\*\*\/practice\/$/m,
          () => `5_QuestionBank/**/practice/*\n${names}`,
        ),
    ),
  );
}
if (has("--decision-g"))
  for (const a of exportedManifest.assessments) {
    const data = readFileSync(path.join(ROOT, a.answers));
    if (inventory.practiceAnswers[a.answers] !== sha256(data))
      problems.push(`Not the recorded version: ${a.answers}`);
    write(a.answers, data);
  }
if (problems.length)
  throw new Error(`Export REFUSED, delete ${out}:\n- ${problems.join("\n- ")}`);

write(
  "RELEASE_MANIFEST.json",
  Buffer.from(
    JSON.stringify({ sourceRevision: revision, files: written }, null, 1) +
      "\n",
  ),
);
console.log(
  `Exported ${Object.keys(written).length} files (${[...academic].length} academic, ${approved.size} approved items) from ${revision.slice(0, 7)} to ${out}`,
);
