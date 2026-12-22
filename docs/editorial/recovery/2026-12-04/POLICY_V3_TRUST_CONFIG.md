# Configuração externa única da Política V3

O estado `NOT_CONFIGURED` significa que o bundle externo e/ou o cadastro
independente de chaves não foi instalado. O executor exige os dois arquivos e
um pin SHA-256 do cadastro:

```powershell
$env:HPMW_SOURCE_GATE_V3_TRUST_CONFIG = 'C:\caminho-seguro\hpmw-source-gate-trust-v1.json'
$env:HPMW_SOURCE_GATE_V3_KEY_REGISTRY = 'C:\caminho-seguro\hpmw-source-gate-key-registry-v1.json'
$env:HPMW_SOURCE_GATE_V3_KEY_REGISTRY_SHA256 = '<SHA-256 do arquivo instalado>'
```

Nenhum desses arquivos deve ser salvo no repositório, no pacote Jarvis ou em
qualquer artigo.

A configuração exigida é `hpmw.source-gate-trust.v1` e referencia somente
chaves previamente cadastradas; ela não pode carregar sua própria chave
pública. Há dois modos explícitos:

- `DIRECT_PRODUCER_ATTESTATION`: produtor, autoridade e verificador assinam;
  compatibilidade segura com a modalidade anterior.
- `DELEGATED_CUSTODY_ATTESTATION`: Jarvis permanece como produtor declarado,
  mas não precisa possuir assinatura nativa; custodiante, autoridade e
  verificador assinam. A ausência do produtor não aciona fallback.

1. Em modo direto, `producer`: `actorId` igual ao produtor registrado (`NEO-DOT-001`) e
   atestado Ed25519 sobre projeto, par, `packageSha256`, `actorId`, versão,
   `issuedAt` e `attestationId`.
2. Em modo delegado, `custody`: custodiante delegado registrado, `deliveryId`, `originRef`,
   `RECEIVED_INTEGRITY_CHECKED` e `NOT_CRYPTOGRAPHICALLY_VERIFIED` para a
   autoria original quando aplicável. O atestado vincula produtor declarado,
   pacote, projeto, par, política, timestamp e `attestationId`. Ele prova
   recebimento e integridade sob o custodiante, não autoria do Jarvis nem
   veracidade factual.
3. `policy`: a decisão autorizadora já registrada pelo responsável, com
   `approvedAt`, principal identificável e assinatura Ed25519 sobre projeto,
   par, digest do pacote, digest do baseline independente, digest do artigo,
   versão da política e `approved: true`.
4. `independentReview`: `keyId` de uma identidade com função
   `independent-verifier`, principal diferente de `NEO-DOT-001`, decisão
   `CONCUR`, data posterior ao pacote e assinatura Ed25519 sobre digests,
   binding, timestamp e decisão.

O cadastro separado é `hpmw.source-gate-key-registry.v1`. Ele contém
identidade, função, `keyId`, fingerprint SPKI SHA-256, data de cadastro,
estado, permissões e políticas. O executor só aceita o cadastro quando o
SHA-256 bruto coincide com `HPMW_SOURCE_GATE_V3_KEY_REGISTRY_SHA256`.

O sistema calcula e verifica automaticamente:

- `packageSha256` do material Jarvis;
- `baselineSha256` do baseline de 46 ocorrências;
- `articleDigest` das oito ocorrências EN/PT-BR de Revenue Forecasting;
- `binding` incluindo projeto, par, pacote, baseline, artigo, modo e versão
  efetiva (`hpmw-agent-shadow-v1` direto ou `hpmw-agent-shadow-v3.1` delegado).

Cada responsável ou serviço deve gerar e reter sua própria chave privada. O
repositório fornece somente os procedimentos, sem gerar chaves operacionais:

```powershell
node scripts/editorial/provision-source-gate-identity-request.js delegated-custodian CUSTODIAN-01 custodian-key request-custodian.json
node scripts/editorial/provision-source-gate-identity-request.js policy-authority POLICY-AUTH policy-key request-policy.json
node scripts/editorial/provision-source-gate-identity-request.js independent-verifier FACTUAL-REVIEWER verifier-key request-verifier.json
```

No modo delegado, esses são os únicos três papéis operacionais a provisionar.
Jarvis continua identificado no pacote como `NEO-DOT-001`; não se cria uma
chave falsa para ele. O pedido `producer` continua disponível apenas para a
modalidade direta compatível.

Depois de receber somente as chaves públicas, o operador do cadastro gera uma
proposta sem sobrescrever o cadastro atual:

```powershell
node scripts/editorial/register-source-gate-identity.js --registry C:\caminho-seguro\hpmw-source-gate-key-registry-v1.json --output C:\caminho-seguro\registry-proposal.json --role producer --id NEO-DOT-001 --key-id jarvis-key --public-key C:\caminho-seguro\jarvis-public.pem
```

O operador valida e instala a proposta em armazenamento protegido, atualizando
o pin SHA-256. O script recusa duplicações e nunca recebe ou gera chave
privada.

Para assinar um atestado, o próprio responsável/serviço executa localmente:

```powershell
node scripts/editorial/sign-source-gate-attestation.js --private-key C:\seguro\jarvis-private.pem --key-id jarvis-key --attestation-id att-unique-001 --payload C:\seguro\producer-payload.json --output C:\seguro\producer-attestation.json
```

A saída contém somente o atestado público. O mesmo procedimento é usado pela
autoridade da política e pelo verificador com seus próprios `keyId`s.

Rotação e revogação: nunca substitua uma chave existente nem reutilize seu
`keyId`. O responsável do cadastro deve adicionar a nova identidade com novo
`keyId`, testar a nova cadeia, mudar a identidade antiga para `revoked`, instalar
o cadastro em armazenamento protegido e atualizar o pin SHA-256. Uma identidade
revogada é rejeitada imediatamente; a janela de validade de atestados antigos
deve ser tratada pelo responsável da política, não por um agente que edite o
cadastro.

Depois de recebido o arquivo externo, a execução única é:

```powershell
$env:HPMW_SOURCE_GATE_V3_TRUST_CONFIG = 'C:\caminho-seguro\hpmw-source-gate-trust-v1.json'
$env:HPMW_SOURCE_GATE_V3_KEY_REGISTRY = 'C:\caminho-seguro\hpmw-source-gate-key-registry-v1.json'
$env:HPMW_SOURCE_GATE_V3_KEY_REGISTRY_SHA256 = '<SHA-256 do arquivo instalado>'
npm run editorial:source-gate:v3:shadow -- `
  work/jarvis-p0-v1.1-verified/SOURCE_REVIEW.json `
  .editorial/source-baseline-independent.json `
  revenue-forecasting
```

Essa execução pode produzir somente `SOURCE_GATE_ONLY`; a autorização de
publicação continua separada e permanece `false`.
