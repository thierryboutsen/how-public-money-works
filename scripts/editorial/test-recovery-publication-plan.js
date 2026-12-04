const fs = require('fs');
const path = require('path');
const assert = require('assert');

const root = path.resolve(__dirname, '..', '..');
const planPath = path.join(root, 'docs', 'editorial', 'recovery', '2026-11-10', 'GRADUAL_PUBLICATION_PLAN.md');
const plan = fs.readFileSync(planPath, 'utf8');
const rows = [...plan.matchAll(/^\| (\d{2}\/\d{2}\/2026) \| `([^`]+)` \|/gm)].map((m) => ({ date: m[1], slug: m[2] }));
assert.strictEqual(rows.length, 6, 'recovery plan must contain exactly six slots');
assert.strictEqual(new Set(rows.map((r) => r.date)).size, 6, 'each recovery slot must be unique');
assert.strictEqual(new Set(rows.map((r) => r.slug)).size, 6, 'each recovery pair must appear once');
const reviewDir = path.join(root, 'content', 'review');
for (const { slug } of rows) {
  const docs = fs.readdirSync(reviewDir).filter((f) => f.endsWith('.md')).map((f) => fs.readFileSync(path.join(reviewDir, f), 'utf8'));
  const en = docs.find((d) => new RegExp(`^slug: ${slug}$`, 'm').test(d));
  assert(en, `${slug} EN review file missing`);
  assert(/publicationApproval: pending\r?\n/.test(en), `${slug} publication approval must remain pending`);
  assert(/publishAllowed: false\r?\n/.test(en), `${slug} publishAllowed must remain false`);
}
assert(plan.includes('não sobrescreve `content/calendar/editorial-backlog-2026-q4.yml`'), 'plan must preserve regular calendar');
console.log('Recovery publication plan guard passed: six unique slots, one pair per slot, publication gates locked.');
