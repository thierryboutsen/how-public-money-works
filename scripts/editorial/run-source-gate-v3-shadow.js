'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { ROOT_DIR } = require('../content-utils');
const { evaluate, readJson, fingerprint } = require('./source-gate-v3-shadow');

const packagePath = process.argv[2] || path.join(ROOT_DIR, 'work', 'jarvis-p0-v1.1-verified', 'SOURCE_REVIEW.json');
const baselinePath = process.argv[3] || path.join(ROOT_DIR, 'work', 'jarvis-p0-v1.1-verified', 'BASELINE_REVENUE_CANDIDATE.json');
const pair = process.argv[4] || 'revenue-forecasting';
const trustPath = process.env.HPMW_SOURCE_GATE_V3_TRUST_CONFIG;
const payload = readJson(packagePath);
const baseline = readJson(baselinePath);
const result = trustPath && fs.existsSync(trustPath)
  ? evaluate(payload, baseline, pair, readJson(trustPath))
  : { result: 'NOT_CONFIGURED', sourceGateEligible: false, publicationAuthorized: false, problems: ['EXTERNAL_TRUST_CONFIG_MISSING'] };
const outputPath = path.join(ROOT_DIR, '.editorial', 'source-gate-v3-shadow.json');
fs.mkdirSync(path.dirname(outputPath), { recursive: true });
const execution = { generatedAt: new Date().toISOString(), packagePath, baselinePath, pair, packageSha256: payload.packageSha256 || null, baselineSha256: fingerprint(baseline), baselineExpectedOccurrences: Array.isArray(baseline.expected) ? baseline.expected.length : 0, packageAssertions: Array.isArray(payload.assertions) ? payload.assertions.length : 0, packageSources: Array.isArray(payload.sources) ? payload.sources.length : 0, ...result };
fs.writeFileSync(outputPath, `${JSON.stringify(execution, null, 2)}\n`, 'utf8');
process.stdout.write(`${JSON.stringify({ outputPath: path.relative(ROOT_DIR, outputPath).replaceAll('\\', '/'), ...execution }, null, 2)}\n`);
