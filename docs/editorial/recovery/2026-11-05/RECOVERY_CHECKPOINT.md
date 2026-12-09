# Q4 Editorial Recovery Checkpoint

Created: 2026-11-05  
Updated: 2026-11-10

## Isolated workspace

- Repository: `thierryboutsen/how-public-money-works`
- Worktree: `C:\Projetos\SITES\how-public-money-works-editorial-recovery-q4-2026-v1`
- Branch: `recovery/editorial-q4-2026-v1`
- Base: `origin/master` at `9cce9d41d5a5c32a74953212585ac974df30766c`
- No commit, merge, push, deployment, or publication was performed.
- Existing worktrees and the G: migration location were left untouched.
- Consolidated approval package generated under `docs/editorial/recovery/2026-11-10/`; it contains six pairs, six candidate masters and 18 independent pending decisions. No approval was applied.
- Package generator: `scripts/editorial/build-approval-packet.js`; it embeds full EN/PT-BR text, source evidence, hashes, proposed image mapping, and offline decision/export controls.

## Article pairs

The six bilingual pairs remain in `content/review/`; this recovery updated the PT-BR review copy in each pair. English source articles were not changed. Original `targetPublicationDate` values were retained. Every article remains `status: review`, `lifecycleStatus: drafted`, `draftAllowed: true`, `publishAllowed: false`, with `humanDraftApproval: pending` and `publicationApproval: pending`.

1. `local-government-revenue-forecasting` — target 2026-10-20 — EN/PT-BR pair present; PT-BR copy, SEO fields, and terminology revised.
2. `user-fee-policy-explained` — target 2026-10-22 — EN/PT-BR pair present; PT-BR copy and SEO revised, including a U.S.-context explanation of “user fee” and its distinction from Brazil's legally specific “taxa”.
3. `local-government-debt-affordability` — target 2026-10-27 — EN/PT-BR pair present; PT-BR copy and SEO revised.
4. `debt-service-in-local-budget` — target 2026-10-29 — EN/PT-BR pair present; PT-BR copy/SEO revised and the MSRB glossary source added.
5. `capital-asset-management-explained` — target 2026-11-03 — EN/PT-BR pair present; PT-BR copy and SEO revised.
6. `deferred-maintenance-public-infrastructure` — target 2026-11-05 — EN/PT-BR pair present; PT-BR copy and SEO revised.

Sources were checked against institutional materials including GFOA guidance on forecasting, fee policy, debt policy, and asset management, plus MSRB material on repayment sources, official statements, and debt-service terminology. Editorial and publication approvals remain human gates.

Human review notes and article-specific prompts are in `EDITORIAL_REVIEW_READINESS.md`.

The consolidated local approval packet is in `docs/editorial/recovery/2026-11-10/APPROVAL_DASHBOARD.html`, with `APPROVAL_PACKET.md`, `APPROVAL_DECISIONS_TEMPLATE.json`, `APPROVAL_INTEGRATION_PLAN.md`, and `APPROVAL_PACKET_TEST_REPORT.md`. The dashboard is offline, uses browser-local persistence, and never writes repository state.

## Covers

Six original GPT/Codex-generated landscape candidates are stored in `covers/candidate-images/` and summarized in `covers/README.md`; `covers/review.html` is the individual local approval/rejection gallery. Per-pair `featuredImage` paths and localized EN/PT-BR alt text are proposed in `covers/APPROVAL_MAP.md`. Gallery decisions save only to browser local storage and can be exported as JSON; they do not update repository approval fields. The first user-fee icon-grid attempt is kept in `covers/rejected/`. Candidate masters are shared across each EN/PT-BR pair, pending individual human approval. No candidate was integrated into `src/assets`, article metadata, or `content/visual/cover-manifest.yml`; there are no Vercel-generated images.

## External source diagnosis

`EXTERNAL_SOURCE_DIAGNOSTIC.md` records all 16 unique URLs across the 21 link occurrences. The local Node validator received HTTP 403 from GFOA/MSRB, not timeout or 404. Independent web search/open confirmed the official pages and matched titles/topics. No URL was changed without evidence. The validator now classifies 401/403 as `SOURCE_ACCESS_RESTRICTED`, while keeping the gate fail-closed; 404 remains `SOURCE_HARD_FAILURE`. Source access is therefore still an automated validation blocker in this local environment, not a known broken-link finding.

## Validation

- `npm ci --no-audit --no-fund` — passed.
- `npm run content:validate` — passed for 55 documents (one pre-existing legacy published article warning).
- `npm run content:test:visual` — passed for 43 published documents using `premium-civic-editorial-v1`.
- `npm run editorial:test` — passed; includes a regression assertion that preflight imports `ROOT_DIR` from `../content-utils`.
- `npm run editorial:test:transaction` — passed.
- `npm run editorial:test:recovery-trigger` — passed.
- `npm run content:test:guards` — passed.
- `npm run content:test:frontmatter` — passed.
- `npm run home:test` — passed.
- `npm run resources:test` — passed.
- `npm run build` — passed; generated 43 published posts, 24 referenced assets, sitemap, and robots file in the isolated worktree.
- `npm run content:audit` — passed for 50 HTML files.
- `npm run public:exposure-audit` — passed for 78 files and 24 referenced assets.
- `git diff --check` — passed.
- `npm run editorial:test:inventory` — passed timeout, restricted-access 403, and broken-link 404 classification regression cases.
- SEO validation — corrected the PT-BR capital-asset meta description from 168 characters to within the 120–165 range. Canonical, hreflang, translationKey, and slugs were retained.
- `npm run editorial:preflight` — script completes and writes its report. Latest run on 2026-11-10: next slot 2026-11-12 has no exact bilingual pair; prepared pair count is 0 against a buffer of 8; all six review pairs remain blocked by missing integrated `featuredImage`/alt text and restricted automated source validation. The previous SEO failure is gone. Diagnostic: `.editorial/preflight-latest.json`.
- `npm run home:test` and build/audits were run sequentially after an initial parallel run collided while rebuilding `dist`; serial reruns passed.
- Approval packet checks — passed static inventory, 6-record/18-pending JSON validation, relative asset resolution, dashboard JavaScript syntax, 18 decision-group count, and no-network/no-publication API scan. Browser `file://` interaction was blocked by the in-app browser protocol policy; no workaround was used. Details: `docs/editorial/recovery/2026-11-10/APPROVAL_PACKET_TEST_REPORT.md`.

## Remaining gates

- Human editorial review of all six revised PT-BR drafts and confirmation of each EN/PT-BR pair; prompts are listed in `EDITORIAL_REVIEW_READINESS.md`.
- Human visual approval or rejection of each of the six cover candidates; decisions remain pending in the gallery.
- Restore automated source validation access or record an explicit human source review before removing the external-source gate.
- The 2026-11-10 `enterprise-fund-explained` slot has only a brief, with `humanBriefApproval: pending` and `draftAllowed: false`; do not draft until approved. Details and official research references are in `NEXT_SLOT_2026-11-10.md`.
- Production check on 2026-11-10 returned 404 for both enterprise-fund routes and the live sitemap did not contain the six recovery or next-slot slugs; this confirms absence of publication, not a deploy approval. Details: `CALENDAR_PRODUCTION_STATUS_2026-11-10.md`.
- Buffer is exactly 0/8 because the inventory contains six bilingual review pairs and all six fail static gates: unapproved/unintegrated cover and localized alt text, plus source verification returning 403. The capital-asset SEO gate is fixed. The next slot's brief is not a bilingual review pair. Rebuild safely by clearing these gates for the six existing pairs after human reviews, then add at least two additional complete bilingual pairs from eligible, approved briefs; validate each before it enters the buffer. Do not publish incomplete drafts to reach the target.
- No approval flags, historical target dates, publication state, or live cover references were advanced in this recovery.
# Atualização operacional — 2026-11-10: integração aprovada e publicação gradual

- A declaração humana de aprovação dos seis pares EN/PT-BR e das seis capas foi registrada em `docs/editorial/recovery/2026-11-10/APPROVAL_DECISIONS_CONFIRMED_2026-11-10.json`, vinculada ao pacote `APPROVAL_DECISIONS_TEMPLATE.json`. O hash gate do pacote passou antes da integração (18 arquivos).
- As seis masters aprovadas foram copiadas sem sobrescrever destinos para `src/assets/article-*-hero.png`; todas medem 1672×941 e mantêm proporção 16:9. A capa de debt affordability preserva a master original; o recorte padrão responsivo do card usa `object-fit: cover`.
- Os 12 arquivos em `content/review/` receberam `featuredImage`, `featuredImageStatus: ready` e alt text localizado. `humanDraftApproval` foi registrado como `approved`; `status: review`, `lifecycleStatus: drafted`, `publicationApproval: pending` e `publishAllowed: false` permanecem inalterados quanto ao bloqueio de publicação.
- `content/visual/cover-manifest.yml` agora registra as seis capas como `premium-civic-editorial-v1`, `human-approved`, com referência ao registro de aprovação. Nenhuma imagem publicada anteriormente foi substituída.
- O plano escalonado proposto está em `docs/editorial/recovery/2026-11-10/GRADUAL_PUBLICATION_PLAN.md`. Ele não altera os calendários regulares e marca os seis conflitos de slot para decisão de reschedule; a regra é um único par bilíngue por slot.
- Testes passaram: `content:validate:review`, `editorial:test`, `editorial:test:inventory`, `editorial:test:recovery-trigger`, `content:test:frontmatter`, build, `content:audit`, `public:exposure-audit`, `home:test`, `public:test:exposure-audit`, `content:test:guards`, `content:test:visual` e `test-recovery-publication-plan`.
- Preflight de 10/11/2026 continua fail-closed: próximo slot 12/11, `preparedPairs=0`, `bufferGap=8`, seis pares bloqueados exclusivamente por `externalSourceLinksValid` (HTTP 403 classificados como `SOURCE_ACCESS_RESTRICTED`). Nenhum artigo de recuperação aparece em `dist`, sitemap, homepage, RSS ou rotas públicas.
- Não houve commit, push, merge, deploy, publicação ou alteração no G:.
