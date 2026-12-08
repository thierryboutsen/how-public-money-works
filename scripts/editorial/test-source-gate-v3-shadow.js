'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const crypto = require('node:crypto');
const { evaluate, seal, fingerprint, baselineDigest } = require('./source-gate-v3-shadow');
const { publicKeyFingerprint } = require('./source-gate-v3-registry');

function signed(payload, keyPair, keyId, attestationId, issuedAt) {
  return { algorithm: 'ed25519', keyId, attestationId, issuedAt, signatureBase64: crypto.sign(null, Buffer.from(require('./source-gate-v3-shadow').canonical(payload), 'utf8'), keyPair.privateKey).toString('base64') };
}

function fixture(mode = 'DIRECT_PRODUCER_ATTESTATION') {
  const policyVersion = mode === 'DELEGATED_CUSTODY_ATTESTATION' ? 'hpmw-agent-shadow-v3.1' : 'hpmw-agent-shadow-v1';
  const source = { id: 'gfoa-forecast', url: 'https://www.gfoa.org/forecastbook', retrievedAt: '2026-12-04T12:00:00Z', locator: 'section 1', summary: 'forecast guidance', retrieval: 'PASSAGE' };
  const bodyAnchors = [{ line: 10, text: 'forecast guidance' }];
  const assertion = { occurrenceId: 'en:10', pair: 'revenue-forecasting', articlePath: 'content/review/en.md', text: 'Forecasts inform decisions.', claimId: 'rf-1', locale: 'en', checklistLine: 10, bodyAnchors, status: 'SUPPORTED', evidenceRefs: ['gfoa-forecast'] };
  const ptAssertion = { ...assertion, occurrenceId: 'pt:10', articlePath: 'content/review/pt.md', locale: 'pt-BR' };
  const baseline = { schema: 'hpmw.test-baseline.v1', project: 'How Public Money Works', expected: [assertion, ptAssertion].map((item) => ({ occurrenceId: item.occurrenceId, pair: item.pair, locale: item.locale, claimId: item.claimId, articlePath: item.articlePath, checklistLine: item.checklistLine, bodySha256: fingerprint({ text: item.text, bodyAnchors: item.bodyAnchors }) })), requiredSourceUrls: [source.url] };
  const payload = seal({ schema: 'hpmw.source-agent-review.v1', project: baseline.project, actor: { kind: 'automated_agent', id: 'jarvis', name: 'Jarvis', }, observedAt: '2026-12-04T12:01:00Z', humanEditorialApproval: null, humanSourceReview: null, publicationAuthorization: null, sources: [source], assertions: [assertion, ptAssertion] });
  const policyKeys = crypto.generateKeyPairSync('ed25519');
  const producerKeys = crypto.generateKeyPairSync('ed25519');
  const custodianKeys = crypto.generateKeyPairSync('ed25519');
  const reviewKeys = crypto.generateKeyPairSync('ed25519');
  const target = payload.assertions;
  const articleDigest = fingerprint(target.map((item) => ({ occurrenceId: item.occurrenceId, claimId: item.claimId, locale: item.locale, articlePath: item.articlePath, checklistLine: item.checklistLine, text: item.text, bodyAnchors: item.bodyAnchors, status: item.status, evidenceRefs: item.evidenceRefs })).sort((a, b) => a.occurrenceId.localeCompare(b.occurrenceId)));
  const baselineSha256 = baselineDigest(baseline);
  const binding = fingerprint({ project: baseline.project, pair: 'revenue-forecasting', packageSha256: payload.packageSha256, baselineSha256, articleDigest, authenticationMode: mode, policyVersion });
  const policyPayload = { project: baseline.project, pair: 'revenue-forecasting', packageSha256: payload.packageSha256, baselineSha256, articleDigest, authenticationMode: mode, policyVersion, allowedAuthenticationModes: [mode], approved: true };
  const policy = { approved: true, kind: 'human_policy_approval', authenticationMode: mode, allowedAuthenticationModes: [mode], version: policyVersion, principal: 'human-control-plane', approvedAt: '2026-12-04T12:02:00Z', signaturePayloadSha256: fingerprint({ ...policyPayload, approvedAt: '2026-12-04T12:02:00Z', attestationId: 'att-policy-1' }), signature: signed({ ...policyPayload, approvedAt: '2026-12-04T12:02:00Z', attestationId: 'att-policy-1' }, policyKeys, 'test-policy-key', 'att-policy-1', '2026-12-04T12:02:00Z') };
  const reviewPayload = { project: baseline.project, pair: 'revenue-forecasting', packageSha256: payload.packageSha256, baselineSha256, articleDigest, authenticationMode: mode, binding, decision: 'CONCUR', policyVersion };
  const custodyPayload = { project: baseline.project, pair: 'revenue-forecasting', packageSha256: payload.packageSha256, authenticationMode: mode, declaredProducerId: 'jarvis', declaredProducerKind: 'automated_agent', deliveryId: 'delivery-001', originRef: 'jarvis://NEO-DOT-001/SOURCE_REVIEW.json', provenanceStatus: 'RECEIVED_INTEGRITY_CHECKED', originalAuthStatus: 'NOT_CRYPTOGRAPHICALLY_VERIFIED', policyVersion, receivedAt: '2026-12-04T12:01:45Z', attestationId: 'att-custody-1' };
  const registry = { schema: 'hpmw.source-gate-key-registry.v1', identities: [
    { id: 'jarvis', keyId: 'test-producer-key', role: 'producer', publicKeyPem: producerKeys.publicKey.export({ type: 'spki', format: 'pem' }), publicKeyFingerprint: publicKeyFingerprint(producerKeys.publicKey.export({ type: 'spki', format: 'pem' })), registeredAt: '2026-12-04T11:00:00Z', status: 'active', permissions: ['source-gate-v3:attest'], policies: ['hpmw-agent-shadow-v1', 'hpmw-agent-shadow-v3.1'] },
    { id: 'custodian', keyId: 'test-custodian-key', role: 'delegated-custodian', publicKeyPem: custodianKeys.publicKey.export({ type: 'spki', format: 'pem' }), publicKeyFingerprint: publicKeyFingerprint(custodianKeys.publicKey.export({ type: 'spki', format: 'pem' })), registeredAt: '2026-12-04T11:00:00Z', status: 'active', permissions: ['source-gate-v3:attest'], policies: ['hpmw-agent-shadow-v1', 'hpmw-agent-shadow-v3.1'] },
    { id: 'human-control-plane', keyId: 'test-policy-key', role: 'policy-authority', publicKeyPem: policyKeys.publicKey.export({ type: 'spki', format: 'pem' }), publicKeyFingerprint: publicKeyFingerprint(policyKeys.publicKey.export({ type: 'spki', format: 'pem' })), registeredAt: '2026-12-04T11:00:00Z', status: 'active', permissions: ['source-gate-v3:attest'], policies: ['hpmw-agent-shadow-v1', 'hpmw-agent-shadow-v3.1'] },
    { id: 'independent-reviewer', keyId: 'test-review-key', role: 'independent-verifier', publicKeyPem: reviewKeys.publicKey.export({ type: 'spki', format: 'pem' }), publicKeyFingerprint: publicKeyFingerprint(reviewKeys.publicKey.export({ type: 'spki', format: 'pem' })), registeredAt: '2026-12-04T11:00:00Z', status: 'active', permissions: ['source-gate-v3:attest'], policies: ['hpmw-agent-shadow-v1', 'hpmw-agent-shadow-v3.1'] }
  ] };
  const trust = { schema: 'hpmw.source-gate-trust.v1', authenticationMode: mode, registry, policy, producer: mode === 'DIRECT_PRODUCER_ATTESTATION' ? { principal: 'jarvis', actorId: 'jarvis', signature: signed({ project: baseline.project, pair: 'revenue-forecasting', packageSha256: payload.packageSha256, authenticationMode: mode, actorId: 'jarvis', policyVersion, issuedAt: '2026-12-04T12:01:30Z', attestationId: 'att-producer-1' }, producerKeys, 'test-producer-key', 'att-producer-1', '2026-12-04T12:01:30Z') } : undefined, custody: mode === 'DELEGATED_CUSTODY_ATTESTATION' ? { custodianPrincipal: 'custodian', declaredProducerId: 'jarvis', declaredProducerKind: 'automated_agent', deliveryId: 'delivery-001', originRef: 'jarvis://NEO-DOT-001/SOURCE_REVIEW.json', provenanceStatus: 'RECEIVED_INTEGRITY_CHECKED', originalAuthStatus: 'NOT_CRYPTOGRAPHICALLY_VERIFIED', receivedAt: '2026-12-04T12:01:45Z', signature: signed(custodyPayload, custodianKeys, 'test-custodian-key', 'att-custody-1', '2026-12-04T12:01:45Z') } : undefined, independentReview: { kind: 'independent_human_source_review', principal: 'independent-reviewer', decision: 'CONCUR', reviewedAt: '2026-12-04T12:03:00Z', binding, signature: signed({ ...reviewPayload, reviewedAt: '2026-12-04T12:03:00Z', attestationId: 'att-review-1' }, reviewKeys, 'test-review-key', 'att-review-1', '2026-12-04T12:03:00Z') } };
  return { payload, baseline, trust };
}

test('missing external trust configuration fails closed', () => {
  const { payload, baseline } = fixture();
  assert.equal(evaluate(payload, baseline, 'revenue-forecasting').result, 'NOT_CONFIGURED');
});

test('valid external trust can make only the shadow source gate eligible', () => {
  const { payload, baseline, trust } = fixture();
  const result = evaluate(payload, baseline, 'revenue-forecasting', trust);
  assert.equal(result.sourceGateEligible, true);
  assert.equal(result.publicationAuthorized, false);
  assert.equal(result.result, 'SOURCE_GATE_ONLY');
});

test('agent cannot self-attest human approval', () => {
  const { payload, baseline, trust } = fixture();
  payload.humanSourceReview = { approved: true };
  payload.packageSha256 = seal(payload).packageSha256;
  assert.match(evaluate(payload, baseline, 'revenue-forecasting', trust).problems.join(','), /AGENT_CANNOT_ATTEST_HUMAN_DECISIONS/);
});

test('same actor and verifier are rejected', () => {
  const { payload, baseline, trust } = fixture();
  trust.independentReview.principal = payload.actor.id;
  assert.match(evaluate(payload, baseline, 'revenue-forecasting', trust).problems.join(','), /INDEPENDENT_REVIEW_MISSING_OR_DIVERGENT/);
});

test('delegated custody is valid without impersonating Jarvis', () => {
  const { payload, baseline, trust } = fixture('DELEGATED_CUSTODY_ATTESTATION');
  const result = evaluate(payload, baseline, 'revenue-forecasting', trust);
  assert.equal(result.sourceGateEligible, true);
  assert.notEqual(trust.custody.custodianPrincipal, payload.actor.id);
});

test('custodian impersonation, missing provenance, and shared key fail closed', () => {
  const impersonation = fixture('DELEGATED_CUSTODY_ATTESTATION');
  impersonation.trust.custody.custodianPrincipal = impersonation.payload.actor.id;
  assert.match(evaluate(impersonation.payload, impersonation.baseline, 'revenue-forecasting', impersonation.trust).problems.join(','), /CUSTODY_PROVENANCE_OR_IDENTITY_INVALID/);
  const missingProvenance = fixture('DELEGATED_CUSTODY_ATTESTATION');
  missingProvenance.trust.custody.originRef = null;
  assert.match(evaluate(missingProvenance.payload, missingProvenance.baseline, 'revenue-forecasting', missingProvenance.trust).problems.join(','), /CUSTODY_PROVENANCE_OR_IDENTITY_INVALID/);
  const shared = fixture('DELEGATED_CUSTODY_ATTESTATION');
  shared.trust.custody.signature.keyId = shared.trust.independentReview.signature.keyId;
  assert.match(evaluate(shared.payload, shared.baseline, 'revenue-forecasting', shared.trust).problems.join(','), /(ROLE_KEYS_MUST_BE_DISTINCT|DELEGATED-CUSTODIAN_KEY_NOT_AUTHORIZED)/);
});

test('delegated mode requires custody and does not fall back on an invalid producer signature', () => {
  const missing = fixture('DELEGATED_CUSTODY_ATTESTATION');
  delete missing.trust.custody;
  assert.match(evaluate(missing.payload, missing.baseline, 'revenue-forecasting', missing.trust).problems.join(','), /ATTESTATION_ID_DUPLICATE_OR_MISSING/);
  const invalidProducer = fixture('DELEGATED_CUSTODY_ATTESTATION');
  invalidProducer.trust.producer = { signature: { keyId: 'test-producer-key', signatureBase64: 'invalid', attestationId: 'att-invalid', issuedAt: '2026-12-04T12:03:00Z' } };
  assert.match(evaluate(invalidProducer.payload, invalidProducer.baseline, 'revenue-forecasting', invalidProducer.trust).problems.join(','), /UNEXPECTED_PRODUCER_ATTESTATION/);
});

test('mode and policy version changes cannot replay a valid attestation', () => {
  const changed = fixture('DELEGATED_CUSTODY_ATTESTATION');
  changed.trust.authenticationMode = 'DIRECT_PRODUCER_ATTESTATION';
  assert.match(evaluate(changed.payload, changed.baseline, 'revenue-forecasting', changed.trust).problems.join(','), /POLICY_MODE_NOT_AUTHORIZED|POLICY_VERSION_MODE_MISMATCH|UNEXPECTED_CUSTODY_ATTESTATION/);
  const replay = fixture('DELEGATED_CUSTODY_ATTESTATION');
  replay.trust.policy.version = 'hpmw-agent-shadow-v1';
  assert.match(evaluate(replay.payload, replay.baseline, 'revenue-forecasting', replay.trust).problems.join(','), /POLICY_VERSION_MODE_MISMATCH/);
});

test('delegated mode requires policy authority and independent verifier', () => {
  const noPolicy = fixture('DELEGATED_CUSTODY_ATTESTATION');
  delete noPolicy.trust.policy;
  assert.match(evaluate(noPolicy.payload, noPolicy.baseline, 'revenue-forecasting', noPolicy.trust).problems.join(','), /POLICY_NOT_APPROVED|POLICY_SIGNATURE/);
  const noVerifier = fixture('DELEGATED_CUSTODY_ATTESTATION');
  delete noVerifier.trust.independentReview;
  assert.match(evaluate(noVerifier.payload, noVerifier.baseline, 'revenue-forecasting', noVerifier.trust).problems.join(','), /ATTESTATION_ID_DUPLICATE_OR_MISSING|INDEPENDENT_REVIEW/);
});

test('signature tampering and binding replay are rejected', () => {
  const { payload, baseline, trust } = fixture();
  trust.independentReview.signature.signatureBase64 = `${trust.independentReview.signature.signatureBase64.slice(0, -2)}AA`;
  const result = evaluate(payload, baseline, 'revenue-forecasting', trust);
  assert.match(result.problems.join(','), /REVIEW_SIGNATURE_INVALID/);
  const replay = fixture();
  replay.trust.independentReview.binding = '0'.repeat(64);
  assert.match(evaluate(replay.payload, replay.baseline, 'revenue-forecasting', replay.trust).problems.join(','), /INDEPENDENT_REVIEW_MISSING_OR_DIVERGENT/);
});

test('negative findings are rejected even with valid signatures', () => {
  const { payload, baseline, trust } = fixture();
  payload.assertions[0].status = 'EVIDENCE_NOT_VERIFIED';
  payload.assertions = payload.assertions.map((item) => ({ ...item, recordSha256: fingerprint({ ...item, recordSha256: undefined }) }));
  payload.packageSha256 = fingerprint({ ...payload, packageSha256: undefined });
  assert.match(evaluate(payload, baseline, 'revenue-forecasting', trust).problems.join(','), /UNSUPPORTED_OR_DIVERGENT/);
});

test('missing passage evidence and drift are rejected', () => {
  const { payload, baseline, trust } = fixture();
  payload.sources[0].retrieval = 'PAGE_EXISTS_ONLY';
  payload.sources[0].recordSha256 = fingerprint({ ...payload.sources[0], recordSha256: undefined });
  assert.match(evaluate(payload, baseline, 'revenue-forecasting', trust).problems.join(','), /REQUIRED_SOURCE_NOT_VERIFIED/);
  baseline.expected[0].bodySha256 = '0'.repeat(64);
  assert.match(evaluate(payload, baseline, 'revenue-forecasting', trust).problems.join(','), /MISSING_OR_DRIFTED_OCCURRENCE/);
});
