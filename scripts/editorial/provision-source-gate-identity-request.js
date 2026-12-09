'use strict';

const fs = require('node:fs');
const crypto = require('node:crypto');

const [role, id, keyId, outputPath] = process.argv.slice(2);
const roles = new Set(['producer', 'delegated-custodian', 'policy-authority', 'independent-verifier']);
if (!roles.has(role) || !id || !keyId || !outputPath) {
  throw new Error('Usage: node provision-source-gate-identity-request.js <role> <identity-id> <key-id> <output.json>');
}
const request = {
  schema: 'hpmw.source-gate-identity-request.v1',
  requestId: crypto.randomUUID(),
  role,
  identityId: id,
  keyId,
  policy: 'hpmw-agent-shadow-v1',
  requestedAt: new Date().toISOString(),
  custody: 'The responsible owner or signing service must generate and retain the Ed25519 private key. This request contains no key material.',
  requiredExport: 'publicKeyPem only; never export the private key to Git, PRs, logs, checkpoints, G:, evidence packages, or agents.'
};
fs.writeFileSync(outputPath, `${JSON.stringify(request, null, 2)}\n`, { encoding: 'utf8', flag: 'wx' });
process.stdout.write(`${JSON.stringify({ outputPath, requestId: request.requestId, privateKeyIncluded: false }, null, 2)}\n`);
