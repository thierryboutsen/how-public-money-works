'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { ROOT_DIR } = require('../content-utils');
const { evaluate, readJson, baselineDigest } = require('./source-gate-v3-shadow');
const { loadRegistry } = require('./source-gate-v3-registry');

const packagePath = process.argv[2] || path.join(ROOT_DIR, 'work', 'jarvis-p0-v1.1-verified', 'SOURCE_REVIEW.json');
const baselinePath = process.argv[3] || path.join(ROOT_DIR, '.editorial', 'source-baseline-independent.json');
const pair = process.argv[4] || 'revenue-forecasting';
const trustPath = process.env.HPMW_SOURCE_GATE_V3_TRUST_CONFIG;
const registryPath = process.env.HPMW_SOURCE_GATE_V3_KEY_REGISTRY;
const registrySha256 = process.env.HPMW_SOURCE_GATE_V3_KEY_REGISTRY_SHA256;
const payload = readJson(packagePath);
if (path.resolve(baselinePath).toLowerCase().includes(`${path.sep}work${path.sep}jarvis-p0-v1.1-verified${path.sep}`)) throw new Error('INDEPENDENT_BASELINE_REQUIRED: baseline must not be loaded from the Jarvis package directory');
const baseline = readJson(baselinePath);
if (baseline.schema !== 'hpmw.independent-source-baseline.v1') throw new Error('INDEPENDENT_BASELINE_REQUIRED: baseline must be generated from content/review');
const registryResult = loadRegistry(registryPath, registrySha256);
const trustConfig = trustPath && fs.existsSync(trustPath) ? readJson(trustPath) : null;
const result = trustConfig && registryResult.registry
  ? evaluate(payload, baseline, pair, { ...trustConfig, registry: registryResult.registry })
  : { result: 'NOT_CONFIGURED', sourceGateEligible: false, publicationAuthorized: false, problems: [...(!trustPath ? ['EXTERNAL_TRUST_CONFIG_MISSING'] : []), ...registryResult.errors] };
const outputPath = path.join(ROOT_DIR, '.editorial', 'source-gate-v3-shadow.json');
fs.mkdirSync(path.dirname(outputPath), { recursive: true });
const execution = { generatedAt: new Date().toISOString(), packagePath, baselinePath, pair, authenticationMode: trustConfig?.authenticationMode || null, packageSha256: payload.packageSha256 || null, baselineSha256: baselineDigest(baseline), baselineExpectedOccurrences: Array.isArray(baseline.expected) ? baseline.expected.length : 0, packageAssertions: Array.isArray(payload.assertions) ? payload.assertions.length : 0, packageSources: Array.isArray(payload.sources) ? payload.sources.length : 0, ...result };
fs.writeFileSync(outputPath, `${JSON.stringify(execution, null, 2)}\n`, 'utf8');
process.stdout.write(`${JSON.stringify({ outputPath: path.relative(ROOT_DIR, outputPath).replaceAll('\\', '/'), ...execution }, null, 2)}\n`);
