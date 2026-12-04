# Plano de publicação gradual — recuperação Q4

Proposta operacional em 10/11/2026. A aprovação editorial e visual foi registrada, mas nenhuma publicação foi autorizada. Cada slot exige uma autorização de publicação específica, todos os gates técnicos aprovados e os dois idiomas juntos.

| Slot proposto | Par EN/PT-BR | Situação do calendário regular | Regra operacional |
|---|---|---|---|
| 12/11/2026 | `local-government-revenue-forecasting` | conflito com `cash-flow-vs-fund-balance` | decidir qual único par ocupa o slot; não alterar o calendário original nesta branch |
| 17/11/2026 | `user-fee-policy-explained` | conflito com `public-procurement-local-government` | requer decisão de reschedule antes da autorização |
| 19/11/2026 | `local-government-debt-affordability` | conflito com `internal-controls-before-audit` | requer decisão de reschedule antes da autorização |
| 24/11/2026 | `debt-service-in-local-budget` | conflito com `pension-opeb-costs-local-budgets` | requer decisão de reschedule antes da autorização |
| 26/11/2026 | `capital-asset-management-explained` | conflito com `read-local-government-financial-policies` | requer decisão de reschedule antes da autorização |
| 01/12/2026 | `deferred-maintenance-public-infrastructure` | conflito com `encumbrance-committed-but-unspent` | requer decisão de reschedule antes da autorização |

As datas históricas `targetPublicationDate` permanecem intactas. Este arquivo não sobrescreve `content/calendar/editorial-backlog-2026-q4.yml` nem `content/calendar/editorial-calendar.yml`. A ordem é única e cronológica, mas nenhum slot pode liberar dois pares.

## Proteções

- `status: review`, `lifecycleStatus: drafted`, `publicationApproval: pending` e `publishAllowed: false` permanecem nos 12 arquivos.
- Os pares continuam em `content/review/`, portanto não entram nas rotas públicas, homepage, RSS ou sitemap.
- Uma publicação futura exige EN e PT-BR, mesmo `translationKey`, canonical/hreflang recíprocos, data autorizada e aprovação específica do slot.
- HTTP 403 de fontes continua `SOURCE_ACCESS_RESTRICTED`; não é convertido em sucesso.
