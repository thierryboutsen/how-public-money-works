# Política V3 — status shadow

Status: `SHADOW_IMPLEMENTED_NOT_ACTIVATABLE`.

Implementada em `scripts/editorial/source-gate-v3-shadow.js`, com CLI em
`scripts/editorial/run-source-gate-v3-shadow.js` e cadastro independente em
`scripts/editorial/source-gate-v3-registry.js`. A feature flag de produção
permanece inexistente/desligada: a camada não é chamada pelo scheduler, não
altera `externalSourceLinksValid` e nunca retorna autorização de publicação.

O resultado positivo possível é somente `SOURCE_GATE_ONLY`. Sem um arquivo de
confiança externo fornecido por controle confiável, o resultado é
`NOT_CONFIGURED`; o pacote Jarvis não pode carregar sua própria política,
identidade de revisor ou autorização humana.

O controle externo precisa fornecer, fora do pacote do agente e do bundle de
confiança, atestados Ed25519 conforme o modo: produtor + autoridade + verificador
no modo direto; ou custodiante delegado + autoridade + verificador no modo
delegado. As chaves são resolvidas somente por um cadastro independente com
SHA-256 fixado externamente. Os três fingerprints do modo efetivo precisam ser
distintos e ativos. Todos os atestados incluem timestamp, ID único e vínculo ao
pacote, baseline, artigo, par e versão da política. A implementação rejeita
registros sem passagem (`PAGE_EXISTS_ONLY`), deriva de linhas/textos,
duplicação de fontes ou ocorrências, par não bilíngue, replay por binding
diferença de modo/versão, chave trocada/revogada e qualquer autoatestado humano. O executor
também rejeita baseline vindo do diretório do pacote Jarvis.

Não existe configuração de confiança assinada disponível neste checkpoint.
Portanto, a política não está pronta para ativação e nenhuma publicação fica
autorizada. A especificação operacional está em
`POLICY_V3_TRUST_CONFIG.md`.
