'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const crypto = require('node:crypto');
const { publicKeyFingerprint, validateRegistry } = require('./source-gate-v3-registry');

function identity(id, role) {
  const pair = crypto.generateKeyPairSync('ed25519');
  const pem = pair.publicKey.export({ type: 'spki', format: 'pem' });
  return { pair, entry: { id, keyId: `${id}-key`, role, publicKeyPem: pem, publicKeyFingerprint: publicKeyFingerprint(pem), registeredAt: '2026-12-04T12:00:00Z', status: 'active', permissions: ['source-gate-v3:attest'], policies: ['hpmw-agent-shadow-v1'] } };
}

test('registry accepts three distinct active role keys', () => {
  const entries = [identity('jarvis', 'producer'), identity('custodian', 'delegated-custodian'), identity('policy', 'policy-authority'), identity('reviewer', 'independent-verifier')];
  assert.deepEqual(validateRegistry({ schema: 'hpmw.source-gate-key-registry.v1', identities: entries.map((item) => item.entry) }), []);
});

test('registry rejects key swaps and revocation', () => {
  const a = identity('jarvis', 'producer');
  const b = identity('reviewer', 'independent-verifier');
  const swapped = { ...a.entry, publicKeyPem: b.entry.publicKeyPem };
  assert.match(validateRegistry({ schema: 'hpmw.source-gate-key-registry.v1', identities: [swapped] }).join(','), /FINGERPRINT_MISMATCH/);
  assert.match(validateRegistry({ schema: 'hpmw.source-gate-key-registry.v1', identities: [{ ...a.entry, status: 'revoked' }] }).join(','), /ENTRY_INVALID/);
});

test('registry rejects duplicate fingerprints across identities', () => {
  const a = identity('a', 'producer');
  const b = { ...a.entry, id: 'b', keyId: 'b-key' };
  assert.match(validateRegistry({ schema: 'hpmw.source-gate-key-registry.v1', identities: [a.entry, b] }).join(','), /DUPLICATE_KEY/);
});
