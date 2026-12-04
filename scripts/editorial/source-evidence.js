'use strict';

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const YAML = require('yaml');
const { ROOT_DIR } = require('../content-utils');

const EVIDENCE_PATH = path.join(ROOT_DIR, 'docs', 'editorial', 'recovery', '2026-12-04', 'EXTERNAL_SOURCE_EVIDENCE.yml');

function sha256(value) {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

function loadEvidence(filePath = EVIDENCE_PATH) {
  if (!fs.existsSync(filePath)) return { evidence: null, errors: [`source evidence file is missing: ${path.relative(ROOT_DIR, filePath)}`] };
  try {
    return { evidence: YAML.parse(fs.readFileSync(filePath, 'utf8'), { maxAliasCount: 0, uniqueKeys: true }), errors: [] };
  } catch (error) {
    return { evidence: null, errors: [`source evidence YAML is invalid: ${error.message}`] };
  }
}

function validateSourceEvidence(urls, options = {}) {
  const { evidence, errors } = options.evidence ? { evidence: options.evidence, errors: [] } : loadEvidence(options.filePath);
  const failures = [...errors];
  const reviewer = evidence?.reviewer;
  const reviewPending = evidence?.reviewDecision === 'pending' && !reviewer;
  const reviewedAt = evidence?.reviewedAt;
  if (evidence?.schemaVersion !== 'external-source-evidence-v2') failures.push('source evidence schemaVersion must be external-source-evidence-v2');
  if (!reviewPending && (!reviewer || typeof reviewer.id !== 'string' || !reviewer.id.trim() || typeof reviewer.displayName !== 'string' || !reviewer.displayName.trim() || typeof reviewer.role !== 'string' || !reviewer.role.trim())) failures.push('source evidence requires an identifiable human reviewer id, displayName, and role');
  if (!reviewPending && (!reviewedAt || Number.isNaN(Date.parse(reviewedAt)))) failures.push('source evidence requires an ISO reviewedAt timestamp');
  const records = new Map((evidence?.urls || []).map((record) => [record.url, record]));
  for (const url of urls) {
    const record = records.get(url);
    if (!record) {
      failures.push(`${url}: no source evidence record`);
      continue;
    }
    if (![401, 403].includes(record.automatedHttp)) failures.push(`${url}: restricted-source evidence must preserve automatedHttp 401 or 403`);
    if (!reviewPending && (record.reviewer?.id !== reviewer?.id || record.reviewer?.displayName !== reviewer?.displayName || record.reviewer?.role !== reviewer?.role)) failures.push(`${url}: record reviewer does not match the evidence reviewer`);
    if (!reviewPending && (!record.reviewedAt || Number.isNaN(Date.parse(record.reviewedAt)))) failures.push(`${url}: record requires an ISO reviewedAt timestamp`);
    if (!Array.isArray(record.claims) || record.claims.length === 0 || record.claims.some((claim) => !claim.id || !claim.text || !claim.finding || !claim.locator)) failures.push(`${url}: each supported claim requires id, text, finding, and locator`);
    if (typeof record.evidenceText !== 'string' || !record.evidenceText.trim()) failures.push(`${url}: specific evidenceText is required`);
    if (!/^[a-f0-9]{64}$/i.test(record.evidenceSha256 || '') || sha256(record.evidenceText || '') !== String(record.evidenceSha256 || '').toLowerCase()) failures.push(`${url}: evidenceSha256 does not match evidenceText`);
  }
  return { pass: failures.length === 0 && !reviewPending, packageIntegrityPass: failures.length === 0, reviewStatus: reviewPending ? 'PENDING_HUMAN_REVIEW' : 'READY_OR_INVALID', errors: failures, reviewer: reviewer || null, reviewedAt: reviewedAt || null, checkedUrls: urls };
}

module.exports = { EVIDENCE_PATH, sha256, loadEvidence, validateSourceEvidence };
