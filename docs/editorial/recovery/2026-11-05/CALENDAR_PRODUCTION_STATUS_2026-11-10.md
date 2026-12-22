# Calendário e produção — 2026-11-10

## Verificação de produção

- `https://www.luminasmart.company/enterprise-fund-explained` respondeu `404 Not Found` via `curl -I -L` em 2026-11-10.
- `https://www.luminasmart.company/pt-br/enterprise-fund-explained` respondeu `404 Not Found` via `curl -I -L` em 2026-11-10.
- O sitemap de produção respondeu `200 OK`, mas não contém `enterprise-fund-explained`, `cash-flow-vs-fund-balance`, `capital-asset-management-explained` ou `deferred-maintenance-public-infrastructure`.
- Isso é evidência de que esses artigos não estão publicados em produção. A resposta 404 é distinta de um deploy bem-sucedido; nenhum status de deploy foi tratado como publicação.

## Calendário local

O calendário reserva:

1. 2026-11-10 — `enterprise-fund-explained`
2. 2026-11-12 — `cash-flow-vs-fund-balance`
3. 2026-11-17 — `public-procurement-local-government`
4. 2026-11-19 — `internal-controls-before-audit`
5. 2026-11-24 — `pension-opeb-costs-local-budgets`
6. 2026-11-26 — `read-local-government-financial-policies`

Todos têm brief local, `humanTopicApproval: approved`, `humanBriefApproval: pending` e `draftAllowed: false`. Não existe um próximo par bilíngue elegível para entrar no buffer sem aprovação humana do brief e sem preparação editorial completa. Os briefs e suas necessidades de fonte continuam disponíveis em `content/drafts/`.

## Caminho seguro

Solicitar aprovação dos briefs em ordem cronológica; para cada um, verificar fontes primárias, escrever EN e PT-BR como par de revisão, validar canonical/hreflang/SEO e manter as aprovações de texto pendentes até revisão humana. O artigo só entra no buffer depois de passar todos os gates estáticos; nenhuma publicação é necessária para reconstruir o buffer.
