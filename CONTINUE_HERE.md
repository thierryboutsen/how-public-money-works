# HPMW — continuidade da recuperação editorial

Checkpoint: 08/12/2026, worktree `recovery/editorial-q4-2026-v1`.

V3/V3.1 checkpoint commits: `a45a87c`, `c6fb04d`, `bf3d02a`, `ecbc018`, `e547d00`, `b5cdd4b`, `3731c11`, `6d01288`. Draft PR: https://github.com/thierryboutsen/how-public-money-works/pull/29

- HEAD atual: `6d012882f3886352fcbe1d40b0e2f2fb17e08b44`.
- O worktree já continha alterações editoriais, capas e gates da recuperação; elas foram preservadas.
- Pacote Jarvis isolado para inspeção em `work/jarvis-p0-v1.1-verified`; ZIP original não foi alterado.
- Baseline independente: `.editorial/source-baseline-independent.json` — 12 documentos, 46 ocorrências, 21 conceitos, 16 URLs e 6 pares.
- Fingerprint canônico do baseline, estável entre duas execuções: `ba3ad1dd4eb3db9d9e2c8eb4a46871d38f916ea0a67c01e0ffb381ab044b45de`.
- Evidências V2 continuam pendentes de revisor humano identificável; HTTP 403 não foi convertido em sucesso.
- V3 foi implementada somente em shadow. `NOT_CONFIGURED` agora identifica a ausência do bundle externo e/ou do cadastro independente pinado por `HPMW_SOURCE_GATE_V3_KEY_REGISTRY_SHA256`.
- O executor exige o baseline independente em `.editorial/source-baseline-independent.json` e rejeita qualquer baseline dentro de `work/jarvis-p0-v1.1-verified`.
- Cadastro, rotação, revogação, custódia delegada e assinatura estão em `scripts/editorial/source-gate-v3-registry.js`, `provision-source-gate-identity-request.js`, `register-source-gate-identity.js` e `sign-source-gate-attestation.js`.
- Nenhuma chave privada operacional, identidade ou assinatura foi criada nesta sessão; os testes usam chaves descartáveis geradas apenas em memória. A custódia delegada está implementada, mas sem custodiante operacional provisionado.
- Modos autenticados: `DIRECT_PRODUCER_ATTESTATION` exige produtor + autoridade + verificador; `DELEGATED_CUSTODY_ATTESTATION` exige custodiante + autoridade + verificador e não exige chave nativa do Jarvis.
- `publicationAuthorized` permanece sempre `false` nesta camada.

Testes deste checkpoint:

- `npm run editorial:test:source-evidence`
- `npm run editorial:source-baseline`
- `npm run editorial:test:source-gate-v3`
- `npm run editorial:test:source-gate-v3-registry`
- `npm run editorial:test:source-gate-v3-operation`
- `npm run build`
- `npm run editorial:preflight` — bloqueado pelos gates de fonte dos 6 pares; próximo slot candidato 10/12/2026.

Próximo passo controlado: o responsável pelo controle de confiança deve
provisionar separadamente as quatro identidades (produtor, custodiante,
autoridade e verificador), instalar o cadastro externo pinado e fornecer os
atestados reais. Isso substitui revisões repetitivas por artigo, mas não é uma
aprovação de publicação. Ainda não houve merge, deploy ou publicação; a branch
foi publicada apenas para o PR draft.
