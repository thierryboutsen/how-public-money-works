'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const { resolveIdentity, validateRegistry } = require('./source-gate-v3-registry');

function digest(value) {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

function canonical(value) {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value && typeof value === 'object') return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`;
  return JSON.stringify(value);
}

function fingerprint(value) { return digest(canonical(value)); }
function baselineDigest(value) { return fingerprint(without(value, 'generatedAt')); }
function without(value, field) { return Object.fromEntries(Object.entries(value || {}).filter(([key]) => key !== field)); }
function text(value) { return typeof value === 'string' && value.trim().length > 0; }
function hash(value) { return typeof value === 'string' && /^[a-f0-9]{64}$/.test(value); }
function iso(value) { return typeof value === 'string' && Number.isFinite(Date.parse(value)); }
function validUrl(value) {
  try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password && !url.port; } catch { return false; }
}

function verifySignature(attestation, expectedPayload, label, registry, role, policyVersion) {
  if (!attestation || attestation.algorithm !== 'ed25519' || !text(attestation.keyId) || !text(attestation.signatureBase64) || !text(attestation.attestationId) || !iso(attestation.issuedAt)) return `${label}_ATTESTATION_INVALID`;
  const resolved = resolveIdentity(registry, attestation.keyId, role, policyVersion);
  if (resolved.error) return resolved.error;
  try {
    return crypto.verify(null, Buffer.from(canonical(expectedPayload), 'utf8'), resolved.identity.publicKeyPem, Buffer.from(attestation.signatureBase64, 'base64')) ? null : `${label}_SIGNATURE_INVALID`;
  } catch { return `${label}_SIGNATURE_INVALID`; }
}

function seal(payload) {
  const copy = structuredClone(payload);
  copy.sources = (copy.sources || []).map((source) => ({ ...source, recordSha256: fingerprint(without(source, 'recordSha256')) }));
  copy.assertions = (copy.assertions || []).map((assertion) => ({ ...assertion, recordSha256: fingerprint(without(assertion, 'recordSha256')) }));
  return { ...copy, packageSha256: fingerprint(without(copy, 'packageSha256')) };
}

function readJson(filePath) { return JSON.parse(fs.readFileSync(filePath, 'utf8')); }

function evaluate(payload, baseline, pair, trusted) {
  const problems = [];
  const error = (code) => problems.push(code);
  if (!trusted || typeof trusted !== 'object') return { result: 'NOT_CONFIGURED', sourceGateEligible: false, publicationAuthorized: false, problems: ['EXTERNAL_TRUST_CONFIG_MISSING'] };
  if (!payload || !baseline || payload.schema !== 'hpmw.source-agent-review.v1' || !Array.isArray(payload.sources) || !Array.isArray(payload.assertions)) {
    return { result: 'INVALID_INPUT', sourceGateEligible: false, publicationAuthorized: false, problems: ['INVALID_PACKAGE_OR_BASELINE'] };
  }
  if (payload.project !== baseline.project) error('PROJECT_MISMATCH');
  if (payload.actor?.kind !== 'automated_agent' || !text(payload.actor.id) || !text(payload.actor.name) || !iso(payload.observedAt)) error('INVALID_AUTOMATED_IDENTITY');
  if (payload.humanEditorialApproval !== null || payload.humanSourceReview !== null || payload.publicationAuthorization !== null) error('AGENT_CANNOT_ATTEST_HUMAN_DECISIONS');
  if (!hash(payload.packageSha256) || fingerprint(without(payload, 'packageSha256')) !== payload.packageSha256) error('PACKAGE_HASH_MISMATCH');

  const sources = new Map();
  for (const source of payload.sources) {
    if (!source || !text(source.id) || !validUrl(source.url) || !iso(source.retrievedAt) || !text(source.locator) || !text(source.summary)) { error('INVALID_SOURCE_RECORD'); continue; }
    if (sources.has(source.id) || [...sources.values()].some((item) => item.url === source.url)) error('DUPLICATE_SOURCE');
    sources.set(source.id, source);
    if (!hash(source.recordSha256) || fingerprint(without(source, 'recordSha256')) !== source.recordSha256) error(`SOURCE_HASH_MISMATCH:${source.id}`);
  }

  const assertions = new Map();
  for (const assertion of payload.assertions) {
    if (!assertion || !text(assertion.occurrenceId) || !text(assertion.articlePath) || !text(assertion.text) || !text(assertion.claimId) || !['en', 'pt-BR'].includes(assertion.locale) || !Number.isInteger(assertion.checklistLine) || !Array.isArray(assertion.bodyAnchors) || assertion.bodyAnchors.length === 0 || !Array.isArray(assertion.evidenceRefs) || assertion.evidenceRefs.length === 0) { error('INCOMPLETE_OCCURRENCE'); continue; }
    if (assertions.has(assertion.occurrenceId)) error(`DUPLICATE_OCCURRENCE:${assertion.occurrenceId}`);
    assertions.set(assertion.occurrenceId, assertion);
    if (!hash(assertion.recordSha256) || fingerprint(without(assertion, 'recordSha256')) !== assertion.recordSha256) error(`OCCURRENCE_HASH_MISMATCH:${assertion.occurrenceId}`);
  }

  const expected = Array.isArray(baseline.expected) ? baseline.expected : [];
  const expectedIds = new Set();
  for (const item of expected) {
    if (!item || !text(item.occurrenceId) || expectedIds.has(item.occurrenceId)) { error('INVALID_EXPECTED_OCCURRENCE'); continue; }
    expectedIds.add(item.occurrenceId);
    const actual = assertions.get(item.occurrenceId);
    const actualFingerprint = actual && fingerprint({ text: actual.text, bodyAnchors: actual.bodyAnchors });
    const independentDocument = baseline.documents?.find((document) => document.articlePath === item.articlePath);
    const independentMatch = baseline.schema === 'hpmw.independent-source-baseline.v1' && independentDocument && item.independentBodySha256 === independentDocument.bodySha256;
    if (!actual || actual.pair !== item.pair || actual.locale !== item.locale || actual.claimId !== item.claimId || actual.articlePath !== item.articlePath || actual.checklistLine !== item.checklistLine || (baseline.schema === 'hpmw.independent-source-baseline.v1' ? !independentMatch || actual.text !== item.text : actualFingerprint !== item.bodySha256)) error(`MISSING_OR_DRIFTED_OCCURRENCE:${item.occurrenceId}`);
  }
  for (const id of assertions.keys()) if (!expectedIds.has(id)) error(`UNEXPECTED_OCCURRENCE:${id}`);
  const target = [...assertions.values()].filter((assertion) => assertion.pair === pair);
  if (new Set(target.map((assertion) => assertion.locale)).size !== 2) error('PAIR_NOT_BILINGUAL');

  const required = new Set(baseline.requiredSourceUrls || baseline.requiredSourceUrlsByPair?.[pair] || []);
  if (!required.size || [...required].some((url) => !validUrl(url))) error('NO_VALID_REQUIRED_LINKS');
  for (const url of required) {
    const source = [...sources.values()].find((item) => item.url === url);
    if (!source || source.retrieval !== 'PASSAGE') error(`REQUIRED_SOURCE_NOT_VERIFIED:${url}`);
  }
  const allowed = new Set(['SUPPORTED', 'SUPPORTED_QUALIFIED', 'SUPPORTED_WITH_REPLACEMENT']);
  for (const assertion of target) {
    if (!allowed.has(assertion.status) || (assertion.status !== 'SUPPORTED' && !text(assertion.note))) error(`UNSUPPORTED_OR_DIVERGENT:${assertion.occurrenceId}`);
    const refs = assertion.evidenceRefs.map((id) => sources.get(id));
    if (refs.some((source) => !source) || !refs.some((source) => source.retrieval === 'PASSAGE' && required.has(source.url))) error(`NO_CLAIM_BEARING_SOURCE:${assertion.occurrenceId}`);
  }

  const targetDigest = fingerprint(target.map((assertion) => ({ occurrenceId: assertion.occurrenceId, claimId: assertion.claimId, locale: assertion.locale, articlePath: assertion.articlePath, checklistLine: assertion.checklistLine, text: assertion.text, bodyAnchors: assertion.bodyAnchors, status: assertion.status, evidenceRefs: assertion.evidenceRefs })).sort((a, b) => a.occurrenceId.localeCompare(b.occurrenceId)));
  const baselineSha256 = baselineDigest(baseline);
  const binding = fingerprint({ project: baseline.project, pair, packageSha256: payload.packageSha256, baselineSha256, articleDigest: targetDigest, policyVersion: 'hpmw-agent-shadow-v1' });
  const policy = trusted.policy;
  const review = trusted.independentReview;
  if (trusted.schema !== 'hpmw.source-gate-trust.v1') error('TRUST_CONFIG_SCHEMA_INVALID');
  for (const registryError of validateRegistry(trusted.registry)) error(registryError);
  const custody = trusted.custody;
  const attestationIds = [trusted.producer?.signature?.attestationId, custody?.signature?.attestationId, policy?.signature?.attestationId, review?.signature?.attestationId];
  if (attestationIds.some((id) => !text(id)) || new Set(attestationIds).size !== attestationIds.length) error('ATTESTATION_ID_DUPLICATE_OR_MISSING');
  if (policy?.approved !== true || policy.kind !== 'human_policy_approval' || policy.version !== 'hpmw-agent-shadow-v1' || !text(policy.principal) || !iso(policy.approvedAt)) error('POLICY_NOT_APPROVED');
  const policyPayload = { project: baseline.project, pair, packageSha256: payload.packageSha256, baselineSha256, articleDigest: targetDigest, policyVersion: policy?.version, approved: policy?.approved, approvedAt: policy?.approvedAt, attestationId: policy?.signature?.attestationId };
  if (policy?.signaturePayloadSha256 !== fingerprint(policyPayload)) error('POLICY_SIGNATURE_PAYLOAD_MISMATCH');
  const policySignatureError = verifySignature(policy?.signature, policyPayload, 'POLICY', trusted.registry, 'policy-authority', policy?.version);
  if (policySignatureError) error(policySignatureError);
  const producerIdentity = resolveIdentity(trusted.registry, trusted.producer?.signature?.keyId, 'producer', policy?.version);
  if (trusted.producer?.actorId !== payload.actor?.id || trusted.producer?.principal !== producerIdentity.identity?.id || payload.actor?.id !== producerIdentity.identity?.id) error('PRODUCER_IDENTITY_MISMATCH');
  const producerPayload = { project: baseline.project, pair, packageSha256: payload.packageSha256, actorId: payload.actor?.id, policyVersion: policy?.version, issuedAt: trusted.producer?.signature?.issuedAt, attestationId: trusted.producer?.signature?.attestationId };
  const producerSignatureError = verifySignature(trusted.producer?.signature, producerPayload, 'PRODUCER', trusted.registry, 'producer', policy?.version);
  if (producerSignatureError) error(producerSignatureError);
  const custodianIdentity = resolveIdentity(trusted.registry, custody?.signature?.keyId, 'delegated-custodian', policy?.version);
  const custodyPayload = { project: baseline.project, pair, packageSha256: payload.packageSha256, declaredProducerId: payload.actor?.id, declaredProducerKind: payload.actor?.kind, deliveryId: custody?.deliveryId, originRef: custody?.originRef, provenanceStatus: custody?.provenanceStatus, originalAuthStatus: custody?.originalAuthStatus, policyVersion: policy?.version, receivedAt: custody?.receivedAt, attestationId: custody?.signature?.attestationId };
  if (!text(custody?.deliveryId) || !text(custody?.originRef) || custody?.provenanceStatus !== 'RECEIVED_INTEGRITY_CHECKED' || custody?.originalAuthStatus !== 'NOT_CRYPTOGRAPHICALLY_VERIFIED' || custody?.custodianPrincipal !== custodianIdentity.identity?.id || custodianIdentity.identity?.id === producerIdentity.identity?.id) error('CUSTODY_PROVENANCE_OR_IDENTITY_INVALID');
  const custodySignatureError = verifySignature(custody?.signature, custodyPayload, 'CUSTODY', trusted.registry, 'delegated-custodian', policy?.version);
  if (custodySignatureError) error(custodySignatureError);
  const reviewIdentity = resolveIdentity(trusted.registry, review?.signature?.keyId, 'independent-verifier', policy?.version);
  if (producerIdentity.identity && custodianIdentity.identity && policy?.signature?.keyId && review?.signature?.keyId && new Set([producerIdentity.identity.publicKeyFingerprint, custodianIdentity.identity.publicKeyFingerprint, trusted.registry.identities.find((item) => item.keyId === policy.signature.keyId)?.publicKeyFingerprint, trusted.registry.identities.find((item) => item.keyId === review.signature.keyId)?.publicKeyFingerprint]).size !== 4) error('ROLE_KEYS_MUST_BE_DISTINCT');
  if (!['independent_automated_source_review', 'independent_human_source_review'].includes(review?.kind) || !text(review.principal) || review.principal !== reviewIdentity.identity?.id || review.principal === producerIdentity.identity?.id || review.decision !== 'CONCUR' || review.binding !== binding || !iso(review.reviewedAt) || Date.parse(review.reviewedAt) < Date.parse(payload.observedAt) || Date.parse(review.reviewedAt) < Date.parse(policy?.approvedAt)) error('INDEPENDENT_REVIEW_MISSING_OR_DIVERGENT');
  const reviewPayload = { project: baseline.project, pair, packageSha256: payload.packageSha256, baselineSha256, articleDigest: targetDigest, binding, decision: review?.decision, policyVersion: policy?.version, reviewedAt: review?.reviewedAt, attestationId: review?.signature?.attestationId };
  const reviewSignatureError = verifySignature(review?.signature, reviewPayload, 'REVIEW', trusted.registry, 'independent-verifier', policy?.version);
  if (reviewSignatureError) error(reviewSignatureError);
  return { result: problems.length ? 'BLOCKED_IN_SHADOW' : 'SOURCE_GATE_ONLY', sourceGateEligible: problems.length === 0, publicationAuthorized: false, binding, articleDigest: targetDigest, baselineSha256, problems };
}

module.exports = { digest, canonical, fingerprint, baselineDigest, seal, evaluate, readJson };
