'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..', '..');
const cli = path.join(root, 'scripts', 'editorial', 'run-source-gate-v3-shadow.js');
const pkg = path.join(root, 'work', 'jarvis-p0-v1.1-verified', 'SOURCE_REVIEW.json');
const jarvisBaseline = path.join(root, 'work', 'jarvis-p0-v1.1-verified', 'BASELINE_REVENUE_CANDIDATE.json');

test('operational executor rejects a Jarvis-directory baseline', () => {
  const result = spawnSync(process.execPath, [cli, pkg, jarvisBaseline, 'revenue-forecasting'], { cwd: root, encoding: 'utf8' });
  assert.notEqual(result.status, 0);
  assert.match(`${result.stdout}\n${result.stderr}`, /INDEPENDENT_BASELINE_REQUIRED/);
});
