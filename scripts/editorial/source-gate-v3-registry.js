'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');

function digest(value) { return crypto.createHash('sha256').update(value, 'utf8').digest('hex'); }
function canonical(value) {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value && typeof value === 'object') return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`;
  return JSON.stringify(value);
}
function fingerprint(value) { return digest(canonical(value)); }
function publicKeyFingerprint(publicKeyPem) {
  const der = crypto.createPublicKey(publicKeyPem).export({ type: 'spki', format: 'der' });
  return crypto.createHash('sha256').update(der).digest('hex');
}

function validateRegistry(registry, expectedRawSha256) {
  const errors = [];
  if (!registry || registry.schema !== 'hpmw.source-gate-key-registry.v1' || !Array.isArray(registry.identities)) errors.push('KEY_REGISTRY_SCHEMA_INVALID');
  if (expectedRawSha256 && registry?.rawSha256 && registry.rawSha256 !== expectedRawSha256) errors.push('KEY_REGISTRY_DIGEST_FIELD_MISMATCH');
  const ids = new Set();
  const fingerprints = new Set();
  for (const identity of registry?.identities || []) {
    if (!identity.id || !identity.keyId || !['producer', 'delegated-custodian', 'policy-authority', 'independent-verifier'].includes(identity.role) || !identity.publicKeyPem || identity.status !== 'active' || !Array.isArray(identity.permissions) || !identity.permissions.includes('source-gate-v3:attest') || !Array.isArray(identity.policies) || !identity.policies.some((policy) => ['hpmw-agent-shadow-v1', 'hpmw-agent-shadow-v3.1'].includes(policy)) || !identity.registeredAt) { errors.push(`KEY_REGISTRY_ENTRY_INVALID:${identity.id || 'unknown'}`); continue; }
    if (ids.has(identity.id) || ids.has(identity.keyId)) errors.push(`KEY_REGISTRY_DUPLICATE_ID:${identity.id}`);
    ids.add(identity.id); ids.add(identity.keyId);
    try {
      const derived = publicKeyFingerprint(identity.publicKeyPem);
      if (derived !== identity.publicKeyFingerprint) errors.push(`KEY_REGISTRY_FINGERPRINT_MISMATCH:${identity.keyId}`);
      if (fingerprints.has(derived)) errors.push(`KEY_REGISTRY_DUPLICATE_KEY:${identity.keyId}`);
      fingerprints.add(derived);
    } catch { errors.push(`KEY_REGISTRY_PUBLIC_KEY_INVALID:${identity.keyId}`); }
  }
  return errors;
}

function loadRegistry(filePath, expectedRawSha256) {
  if (!filePath || !fs.existsSync(filePath)) return { registry: null, errors: ['KEY_REGISTRY_MISSING'] };
  const raw = fs.readFileSync(filePath, 'utf8');
  const actual = digest(raw);
  if (!expectedRawSha256) return { registry: null, errors: ['KEY_REGISTRY_PIN_MISSING'] };
  if (actual !== expectedRawSha256) return { registry: null, errors: ['KEY_REGISTRY_DIGEST_MISMATCH'] };
  let registry;
  try { registry = JSON.parse(raw); } catch { return { registry: null, errors: ['KEY_REGISTRY_JSON_INVALID'] }; }
  const errors = validateRegistry(registry, expectedRawSha256);
  return { registry: errors.length ? null : { ...registry, rawSha256: actual }, errors };
}

function resolveIdentity(registry, keyId, role, policyVersion) {
  const identity = registry?.identities?.find((item) => item.keyId === keyId);
  if (!identity) return { identity: null, error: `${role.toUpperCase()}_KEY_NOT_REGISTERED` };
  if (identity.status !== 'active' || identity.role !== role || !identity.permissions.includes('source-gate-v3:attest') || !identity.policies.includes(policyVersion)) return { identity: null, error: `${role.toUpperCase()}_KEY_NOT_AUTHORIZED` };
  return { identity, error: null };
}

module.exports = { digest, canonical, fingerprint, publicKeyFingerprint, validateRegistry, loadRegistry, resolveIdentity };
