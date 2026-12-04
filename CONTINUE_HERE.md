# HPMW — continuidade da recuperação editorial

Checkpoint: 04/12/2026, worktree `recovery/editorial-q4-2026-v1`.

V3 checkpoint commits: `a45a87c`, `c6fb04d`, `bf3d02a`. Draft PR: https://github.com/thierryboutsen/how-public-money-works/pull/29

- HEAD preservado: `9cce9d41d5a5c32a74953212585ac974df30766c`.
- O worktree já continha alterações editoriais, capas e gates da recuperação; elas foram preservadas.
- Pacote Jarvis isolado para inspeção em `work/jarvis-p0-v1.1-verified`; ZIP original não foi alterado.
- Baseline independente: `.editorial/source-baseline-independent.json` — 12 documentos, 46 ocorrências, 21 conceitos, 16 URLs e 6 pares.
- Evidências V2 continuam pendentes de revisor humano identificável; HTTP 403 não foi convertido em sucesso.
- V3 foi implementada somente em shadow. `NOT_CONFIGURED` agora identifica a ausência do bundle externo e/ou do cadastro independente pinado por `HPMW_SOURCE_GATE_V3_KEY_REGISTRY_SHA256`.
- O executor exige o baseline independente em `.editorial/source-baseline-independent.json` e rejeita qualquer baseline dentro de `work/jarvis-p0-v1.1-verified`.
- Cadastro, rotação, revogação e assinatura estão em `scripts/editorial/source-gate-v3-registry.js`, `provision-source-gate-identity-request.js`, `register-source-gate-identity.js` e `sign-source-gate-attestation.js`.
- Nenhuma chave privada operacional, identidade ou assinatura foi criada nesta sessão; os testes usam chaves descartáveis geradas apenas em memória.
- `publicationAuthorized` permanece sempre `false` nesta camada.

Testes deste checkpoint:

- `npm run editorial:test:source-evidence`
- `npm run editorial:source-baseline`
- `npm run editorial:test:source-gate-v3`
- `npm run editorial:test:source-gate-v3-registry`
- `npm run editorial:test:source-gate-v3-operation`

Próximo passo controlado: o responsável pelo controle de confiança deve fornecer
uma vez o trust bundle assinado, com chaves públicas e atestados reais
vinculados aos hashes calculados pelo sistema. Isso substitui revisões
repetitivas por artigo, mas não é uma aprovação de publicação. Ainda não houve
merge, deploy ou publicação; a branch foi publicada apenas para o PR draft.
