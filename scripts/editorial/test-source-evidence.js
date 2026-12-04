'use strict';

const assert = require('assert');
const { loadEvidence, sha256, validateSourceEvidence } = require('./source-evidence');

const evidenceText = 'Official page title and relevant passage were reviewed manually.';
const base = {
  schemaVersion: 'external-source-evidence-v2',
  reviewer: { id: 'human-reviewer-1', displayName: 'Editorial reviewer', role: 'source reviewer' },
  reviewedAt: '2026-12-04T12:00:00-03:00',
  urls: [{
    url: 'https://www.example.org/source', automatedHttp: 403,
    reviewer: { id: 'human-reviewer-1', displayName: 'Editorial reviewer', role: 'source reviewer' },
    reviewedAt: '2026-12-04T12:00:00-03:00',
    claims: [{ id: 'claim-1', text: 'A claim', finding: 'Supported by the page', locator: 'heading and paragraph 2' }],
    evidenceText, evidenceSha256: sha256(evidenceText)
  }]
};

assert.equal(validateSourceEvidence([base.urls[0].url], { evidence: base }).pass, true);
assert.equal(validateSourceEvidence([base.urls[0].url], { evidence: { ...base, urls: [{ ...base.urls[0], evidenceSha256: '0'.repeat(64) }] } }).pass, false);
assert.equal(validateSourceEvidence([base.urls[0].url], { evidence: { ...base, reviewer: undefined } }).pass, false);
const pending = { ...base, reviewer: null, reviewedAt: null, reviewDecision: 'pending', urls: [{ ...base.urls[0], reviewer: null, reviewedAt: null, reviewDecision: 'pending' }] };
assert.equal(validateSourceEvidence([pending.urls[0].url], { evidence: pending }).pass, false, 'pending human identity must not pass the release gate');
assert.equal(validateSourceEvidence([pending.urls[0].url], { evidence: pending }).packageIntegrityPass, true, 'pending package must still validate evidenceText integrity');
const packageEvidence = loadEvidence();
const packageUrls = (packageEvidence.evidence?.urls || []).map((record) => record.url);
const packageResult = validateSourceEvidence(packageUrls, { evidence: packageEvidence.evidence });
assert.equal(packageUrls.length, 16, 'the recovery package must contain all 16 unique source URLs');
assert.equal(packageResult.packageIntegrityPass, true, 'the prepared package evidenceText and claim records must be internally consistent');
assert.equal(packageResult.pass, false, 'the prepared package must remain blocked until a human reviewer and decision exist');
console.log('Source evidence tests passed: human reviewer, claim-level evidence, and SHA-256 integrity are fail-closed.');
