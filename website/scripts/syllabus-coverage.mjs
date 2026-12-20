// Prints a Markdown coverage table: every official topic, its status and the planned lab.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { REPO_ROOT } from './lib/content-sources.mjs';

const s = JSON.parse(readFileSync(path.join(REPO_ROOT, '1_Syllabus', 'syllabus.json'), 'utf8'));
const { labs } = await import(pathToFileURL(path.join(REPO_ROOT, 'website', 'src', 'data', 'labs.ts')).href);

const rows = ['| ID | Code | Official title | Status | Unit page anchor | Planned lab |', '|---|---|---|---|---|---|'];
let total = 0;
for (const u of s.units) {
  for (const t of u.topics) {
    total++;
    const ls =
      labs
        .filter((l) => l.topics.includes(t.code))
        .map((l) => l.id)
        .join(', ') || '-';
    rows.push(`| ${t.id} | ${t.code} | ${t.officialTitle} | ${t.status} | /unit-${u.number}/#${t.id} | ${ls} |`);
  }
}
console.log(rows.join('\n'));
console.log(`\nTopics represented: ${total} / 64`);
