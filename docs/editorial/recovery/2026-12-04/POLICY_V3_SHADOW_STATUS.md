# Política V3 — status shadow

Status: `SHADOW_IMPLEMENTED_NOT_ACTIVATABLE`.

Implementada em `scripts/editorial/source-gate-v3-shadow.js`, com CLI em
`scripts/editorial/run-source-gate-v3-shadow.js`. A feature flag de produção
permanece inexistente/desligada: a camada não é chamada pelo scheduler, não
altera `externalSourceLinksValid` e nunca retorna autorização de publicação.

O resultado positivo possível é somente `SOURCE_GATE_ONLY`. Sem um arquivo de
confiança externo fornecido por controle confiável, o resultado é
`NOT_CONFIGURED`; o pacote Jarvis não pode carregar sua própria política,
identidade de revisor ou autorização humana.

O controle externo precisa fornecer, fora do pacote do agente, atestados
Ed25519 do produtor Jarvis, da política autorizada e da revisão independente,
todos vinculados ao hash do pacote, do baseline, do artigo e da versão da
política. O principal verificador deve ser distinto do agente produtor. A
implementação rejeita registros sem passagem (`PAGE_EXISTS_ONLY`), deriva de
linhas/textos, duplicação de fontes ou ocorrências, par não bilíngue, replay por
binding diferente e qualquer autoatestado humano.

Não existe configuração de confiança assinada disponível neste checkpoint.
Portanto, a política não está pronta para ativação e nenhuma publicação fica
autorizada. A especificação operacional está em
`POLICY_V3_TRUST_CONFIG.md`.
