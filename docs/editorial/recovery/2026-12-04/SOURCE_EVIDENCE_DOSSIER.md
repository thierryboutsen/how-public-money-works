# Source evidence dossier — 04/12/2026

Priority order: Revenue Forecasting for the 08/12 recovery slot, followed by User Fee Policy, Debt Affordability, Debt Service, Capital Asset Management, and Deferred Maintenance.

## Review status

- 16 unique official URLs; 21 conceptual claims; 42 EN/PT-BR article claim links.
- 8 source records have claim-bearing passages captured provisionally; 8 are `EVIDENCE_NOT_VERIFIED`.
- At claim level, 20 claims have at least one provisional supporting passage and 1 has no supporting passage yet.
- Every `evidenceText` has a SHA-256 digest in [EXTERNAL_SOURCE_EVIDENCE.yml](./EXTERNAL_SOURCE_EVIDENCE.yml).
- Reviewer identity, review timestamps, and decisions are intentionally `null`/`pending`.
- HTTP 403 remains `SOURCE_ACCESS_RESTRICTED`; no record grants release eligibility.

## Revenue Forecasting — first review priority

Article pair: `local-government-revenue-forecasting` / `previsao-de-receitas-governo-local`.

| Claim | Source records | Provisional finding |
|---|---|---|
| `rf-1` Major revenues/expenditures should be forecast and integrated into the budget process. | `gfoa-financial-forecasting`, `gfoa-budget-process` | Supported provisionally by exact excerpts from both retrieved passages. |
| `rf-2` Assumptions and methodology should be documented. | `gfoa-financial-forecasting` | Supported provisionally by an exact excerpt at lines 40–41, 48, 74. Informed Decision-Making is optional corroboration, not required for this claim. |
| `rf-3` Forecasts should be monitored and periodically updated. | `gfoa-financial-forecasting` | Supported provisionally by the exact excerpt at line 40. |
| `rf-4` Methods and drivers vary by source and government. | `gfoa-financial-forecasting` | Supported provisionally by the exact excerpt at line 55. Forecastbook and Informed Decision-Making are optional corroboration, not required for this claim. |

## User Fee Policy

Article pair: `user-fee-policy-explained` / `politica-de-taxas-por-servicos-publicos`.

Claims `uf-1` through `uf-4` are listed in the YAML. The template page provides only partial support for adapting a policy to each government. The best-practice URL and challenge page require direct claim-level review; neither is treated as verified merely because its page title was located. The fees/fines page supports an equity and incentive caution, not the article’s complete affordability/market-comparison formulation.

## Debt Affordability

Article pair: `local-government-debt-affordability` / `capacidade-de-endividamento-governo-local`.

`da-1` and `da-2` have provisional support in GFOA Debt Management Policy. `da-3` has provisional support in MSRB Sources of Repayment. The Debt Management Best Practices URL remains `EVIDENCE_NOT_VERIFIED` for the mapped ratio/limit claim.

## Debt Service

Article pair: `debt-service-in-local-budget` / `servico-da-divida-no-orcamento-local`.

The MSRB Principal Repayment and Official Statements pages provide partial support for repayment and bond-term claims. The exact debt-service definition mapped to `ds-1` was not captured from the MSRB PDF, so it remains `EVIDENCE_NOT_VERIFIED`. No broad claim that all debt service belongs to one fund is being inferred from these sources.

## Capital Asset Management and Deferred Maintenance

Pairs: `capital-asset-management-explained` / `gestao-de-ativos-de-capital-governo-local`; `deferred-maintenance-public-infrastructure` / `manutencao-adiada-infraestrutura-publica`.

The GFOA Capital Asset Management page directly supports assessment, maintenance/replacement planning, condition decline, service capacity, and long-term cost/liability effects. The separate Asset Management URL still lacks a claim-bearing passage in this package and remains pending.

## First-pair source decision proposal

For the first pair, the necessary review set is `gfoa-financial-forecasting` plus `gfoa-budget-process`. The two remaining URLs are retained in the package for provenance, but are marked optional redundant corroboration because their claim-bearing text was not accessible in this session and the first two sources already support all four claims. This is a review proposal only; no article links were removed.

## Human review checklist

1. Confirm each provisional finding against the cited official passage.
2. Replace each `EVIDENCE_NOT_VERIFIED` item only with a real captured passage and precise locator, or leave it unresolved.
3. Enter the real reviewer identity, review timestamps, and per-source decision.
4. Recalculate only the SHA-256 of the final preserved `evidenceText`.
5. Run `npm run editorial:test:source-evidence` and the real editorial preflight. Do not change `publishAllowed` or `publicationApproval` as part of source review.

## Final review form — first pair

| Field | Pending value |
|---|---|
| Pair | `local-government-revenue-forecasting` + `previsao-de-receitas-governo-local` |
| Effective slot | 08/12/2026, 09:00 America/Sao_Paulo (operational schedule proposal) |
| Reviewer ID / name / role | `PENDING_HUMAN_INPUT` |
| Review timestamp | `PENDING_HUMAN_INPUT` |
| `rf-1` decision | `PENDING` |
| `rf-2` decision | `PENDING` |
| `rf-3` decision | `PENDING` |
| `rf-4` decision | `PENDING` |
| First-pair source decision | `PENDING` |
| Publication authorization | `PENDING — separate from source review` |
