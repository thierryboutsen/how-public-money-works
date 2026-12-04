'use strict';

const fs = require('node:fs');
const crypto = require('node:crypto');
const { canonical } = require('./source-gate-v3-registry');

const args = process.argv.slice(2);
function arg(name) { const index = args.indexOf(name); return index >= 0 ? args[index + 1] : null; }
const keyPath = arg('--private-key');
const keyId = arg('--key-id');
const attestationId = arg('--attestation-id');
const payloadPath = arg('--payload');
const outputPath = arg('--output');
const issuedAt = arg('--issued-at') || new Date().toISOString();
if (![keyPath, keyId, attestationId, payloadPath, outputPath].every(Boolean)) throw new Error('Usage: node sign-source-gate-attestation.js --private-key <secure-path> --key-id <registered-key> --attestation-id <unique-id> --payload <json> --output <attestation.json>');
if (!fs.existsSync(keyPath) || !fs.existsSync(payloadPath)) throw new Error('Private key and payload must exist. Keep the private key in responsible/service custody.');
const payload = JSON.parse(fs.readFileSync(payloadPath, 'utf8'));
const privateKey = crypto.createPrivateKey(fs.readFileSync(keyPath, 'utf8'));
const attestation = { algorithm: 'ed25519', keyId, attestationId, issuedAt, signatureBase64: crypto.sign(null, Buffer.from(canonical(payload), 'utf8'), privateKey).toString('base64'), signedPayloadSha256: crypto.createHash('sha256').update(canonical(payload), 'utf8').digest('hex') };
fs.writeFileSync(outputPath, `${JSON.stringify(attestation, null, 2)}\n`, { encoding: 'utf8', flag: 'wx' });
process.stdout.write(`${JSON.stringify({ outputPath, keyId, attestationId, signedPayloadSha256: attestation.signedPayloadSha256, privateKeyExported: false }, null, 2)}\n`);
