# Restricted-source evidence contract

This recovery branch recognizes a restricted external source only when the automated result is preserved as HTTP 401/403 and `EXTERNAL_SOURCE_EVIDENCE.yml` satisfies `external-source-evidence-v2`.

The record must contain:

- an identifiable human reviewer (`id`, `displayName`, `role`) and ISO `reviewedAt`;
- one record for every restricted URL used by the pair;
- the original `automatedHttp` value (401 or 403);
- a matching reviewer and review timestamp on each URL record;
- one or more claim records with `id`, exact claim text, finding, and locator;
- specific captured `evidenceText` and an `evidenceSha256` equal to its SHA-256 digest.

The validator never turns 403 into success by itself. It accepts a restricted URL only after every required field and digest validates. HTTP 404, timeout, malformed URL, and other hard failures remain failures even when a human evidence record exists.

The current November evidence file intentionally does not satisfy this contract: it records official-domain/topic discovery but has no named reviewer, claim-level evidence, or verifiable evidence digest. No approval or signature was added by this change.

The December package may use `reviewDecision: pending` and `reviewer: null` while it is being prepared. In that state, the validator may report `packageIntegrityPass: true` when claims and SHA-256 values are internally consistent, but `pass` remains false and publication gates remain blocked until the real reviewer identity, timestamps, and decisions are entered.
