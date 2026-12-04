'use strict';

const fs = require('node:fs');
const crypto = require('node:crypto');
const { publicKeyFingerprint, validateRegistry, digest } = require('./source-gate-v3-registry');

const args = process.argv.slice(2);
function arg(name) { const index = args.indexOf(name); return index >= 0 ? args[index + 1] : null; }
const registryPath = arg('--registry');
const outputPath = arg('--output');
const role = arg('--role');
const id = arg('--id');
const keyId = arg('--key-id');
const publicKeyPath = arg('--public-key');
if (![registryPath, outputPath, role, id, keyId, publicKeyPath].every(Boolean)) throw new Error('Usage: node register-source-gate-identity.js --registry <file> --output <proposal> --role <role> --id <id> --key-id <key-id> --public-key <pem>');
if (!fs.existsSync(registryPath) || !fs.existsSync(publicKeyPath)) throw new Error('Registry and public-key files must exist; this tool never creates private keys.');
const raw = fs.readFileSync(registryPath, 'utf8');
const registry = JSON.parse(raw);
const currentErrors = validateRegistry(registry);
if (currentErrors.length) throw new Error(`Existing registry invalid: ${currentErrors.join(',')}`);
const publicKeyPem = fs.readFileSync(publicKeyPath, 'utf8');
const identity = { id, keyId, role, publicKeyPem, publicKeyFingerprint: publicKeyFingerprint(publicKeyPem), registeredAt: new Date().toISOString(), status: 'active', permissions: ['source-gate-v3:attest'], policies: ['hpmw-agent-shadow-v1'] };
if (registry.identities.some((item) => item.id === id || item.keyId === keyId || item.publicKeyFingerprint === identity.publicKeyFingerprint)) throw new Error('Refusing duplicate identity, key ID, or public-key fingerprint.');
const proposal = { ...registry, identities: [...registry.identities, identity], proposal: { action: 'ADD_IDENTITY', generatedAt: new Date().toISOString(), sourceRegistrySha256: digest(raw), requiresExternalOperatorInstall: true } };
fs.writeFileSync(outputPath, `${JSON.stringify(proposal, null, 2)}\n`, { encoding: 'utf8', flag: 'wx' });
process.stdout.write(`${JSON.stringify({ outputPath, keyId, publicKeyFingerprint: identity.publicKeyFingerprint, sourceRegistrySha256: digest(raw), privateKeyIncluded: false, installRequiresPinnedDigestUpdate: true }, null, 2)}\n`);
