# Revisão humana — seis pares de recuperação Q4

Data da preparação: 2026-11-06. Todos os documentos listados abaixo continuam em `content/review/`, com `humanDraftApproval: pending` e `publicationApproval: pending`. Os slugs, canonical gerado, `translationKey` compartilhado e rotas recíprocas EN/PT-BR foram mantidos. A validação estrutural de conteúdo e tradução passa; os pontos abaixo são prompts para revisão editorial humana, não aprovações presumidas.

## 1. Revenue forecasting — 2026-10-20

- Par: `local-government-revenue-forecasting` / `previsao-de-receitas-governo-local`.
- PT-BR: revisar se property tax, assessed value, sales tax, grants, appropriations e forecast ficaram claramente identificados como instituições/receitas dos EUA, sem parecer orientação sobre tributos brasileiros.
- Revisar a tradução de assumptions, forecast ranges, scenario e monitoring; manter distinção entre projeção e previsão garantida.
- Fontes do artigo apontam para páginas oficiais GFOA sobre forecasting, processo orçamentário e recursos de forecasting. Links exatos foram localizados; o validador Node recebe 403 do domínio, conforme diagnóstico do checkpoint.

## 2. User fee policy — 2026-10-22

- Par: `user-fee-policy-explained` / `politica-de-taxas-por-servicos-publicos`.
- A versão PT-BR explica que “user fee” é uma cobrança dos EUA ligada a serviço específico e que “taxa” não é equivalência jurídica automática. Confirmar se a ressalva está clara ao leitor leigo.
- Confirmar a distinção entre user fees, multas e imposed fees; custo, acesso, capacidade de pagamento e objetivos de política não devem virar recomendação universal de recuperação integral de custos.
- Fontes GFOA validadas incluem best practice de user fees, exemplos da Financial Policy Challenge, template e política para imposed fees/fines. Um dos links leva a um template, não à best practice; o rótulo já o identifica como template.

## 3. Debt affordability — 2026-10-27

- Par: `local-government-debt-affordability` / `capacidade-de-endividamento-governo-local`.
- Conferir se county, district, authority, taxable value, general obligation e revenue debt estão explicados sem sugerir que todos os governos locais dos EUA usam as mesmas regras.
- Confirmar que métricas sugeridas são exemplos de política e não limites universais de segurança; separar capacidade legal de capacidade financeira.
- GFOA e MSRB são fontes institucionais correspondentes às referências. Seus domínios respondem 403 ao verificador automatizado local; não há evidência de URL quebrada.

## 4. Debt service — 2026-10-29

- Par: `debt-service-in-local-budget` / `servico-da-divida-no-orcamento-local`.
- Revisar a tradução dos termos principal, juros, sinking fund, term bonds, optional redemption, GO/revenue bonds e EMMA; conferir se os termos em inglês aparecem só para esclarecer o contexto dos EUA.
- Confirmar que o artigo descreve como pagamentos podem aparecer em fundos/linhas diferentes, sem afirmar uma apresentação orçamentária única.
- O glossário MSRB foi acrescentado ao PT-BR e o restante das referências oficiais MSRB/GFOA foi localizado. O verificador automatizado recebe 403 de ambos os domínios.

## 5. Capital asset management — 2026-11-03

- Par: `capital-asset-management-explained` / `gestao-de-ativos-de-capital-governo-local`.
- A falha SEO técnica era a meta description PT-BR com 168 caracteres; ela foi reduzida para caber no limite de 120–165. SEO title, keyword e descrição agora atendem ao validador.
- Revisar se “capital asset” fica contextualizado como termo contábil/administrativo dos EUA e se condição, manutenção, renovação e reposição não são apresentadas como método único aplicável a todo governo.
- Conferir que as afirmações sobre ciclo de vida e manutenção são apoiadas pela orientação GFOA; canonical, hreflang, `translationKey` e slugs continuam intactos.

## 6. Deferred maintenance — 2026-11-05

- Par: `deferred-maintenance-public-infrastructure` / `manutencao-adiada-infraestrutura-publica`.
- Confirmar que “pode elevar custos” e “pode reduzir capacidade de serviço” são apresentados como riscos dependentes da condição e criticidade do ativo, e não consequência inevitável em todo caso.
- Distinguir manutenção adiada de manutenção preventiva planejada e conferir o uso em PT-BR de backlog, condição do ativo, nível de serviço e reposição.
- GFOA fornece orientação direta sobre gestão/manutenção de ativos; seus links foram localizados, mas o verificador local recebe 403 do domínio.

## Gates compartilhados

- Não há decisão editorial humana gravada por este documento.
- A aprovação da capa é separada da aprovação do texto e não autoriza publicação.
- Nenhum dos seis artigos tem `featuredImage` ou alt text integrado enquanto a capa correspondente aguarda aprovação.
- Depois da revisão humana: registrar ajustes solicitados, revisar a tradução bilateralmente, aprovar cada capa individualmente se for o caso, integrar somente capas aprovadas e então rodar novamente conteúdo, SEO, fontes, build, sitemap/hreflang, exposição pública e preflight.
