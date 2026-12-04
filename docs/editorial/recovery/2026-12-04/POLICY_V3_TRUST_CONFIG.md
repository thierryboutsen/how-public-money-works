# Configuração externa única da Política V3

O estado `NOT_CONFIGURED` significa especificamente que
`HPMW_SOURCE_GATE_V3_TRUST_CONFIG` não está definido para um arquivo externo
de confiança. O arquivo não deve ser salvo no repositório, no pacote Jarvis ou
em qualquer artigo.

A configuração exigida é `hpmw.source-gate-trust.v1` e precisa conter:

1. `producer`: `actorId` e `principal` iguais ao produtor real (`NEO-DOT-001`),
   mais atestado Ed25519 assinado sobre projeto, par, `packageSha256`,
   `actorId` e versão da política.
2. `policy`: a decisão autorizadora já registrada pelo responsável, com
   `approvedAt`, principal identificável e assinatura Ed25519 sobre projeto,
   par, digest do pacote, digest do baseline independente, digest do artigo,
   versão da política e `approved: true`.
3. `independentReview`: principal diferente de `NEO-DOT-001`, decisão
   `CONCUR`, data posterior ao pacote e assinatura Ed25519 sobre o mesmo
   conjunto de digests, binding e decisão.

O sistema calcula e verifica automaticamente:

- `packageSha256` do material Jarvis;
- `baselineSha256` do baseline de 46 ocorrências;
- `articleDigest` das oito ocorrências EN/PT-BR de Revenue Forecasting;
- `binding` incluindo projeto, par, pacote, baseline, artigo e
  `hpmw-agent-shadow-v1`.

O responsável deve fornecer as chaves públicas e atestados reais por um canal
de confiança já existente. Não há chave, assinatura ou identidade verificadora
disponível neste ambiente; portanto não foi criado um trust bundle fictício.

Depois de recebido o arquivo externo, a execução única é:

```powershell
$env:HPMW_SOURCE_GATE_V3_TRUST_CONFIG = 'C:\caminho-seguro\hpmw-source-gate-trust-v1.json'
npm run editorial:source-gate:v3:shadow -- `
  work/jarvis-p0-v1.1-verified/SOURCE_REVIEW.json `
  work/jarvis-p0-v1.1-verified/BASELINE_REVENUE_CANDIDATE.json `
  revenue-forecasting
```

Essa execução pode produzir somente `SOURCE_GATE_ONLY`; a autorização de
publicação continua separada e permanece `false`.
