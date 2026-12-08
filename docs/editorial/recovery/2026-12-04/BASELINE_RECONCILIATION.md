# Reconciliação independente do baseline editorial

Data da execução: 04/12/2026.

Fingerprint canônico recalculado em 08/12/2026 diretamente dos arquivos reais
(exclui somente o campo volátil `generatedAt`):

`ba3ad1dd4eb3db9d9e2c8eb4a46871d38f916ea0a67c01e0ffb381ab044b45de`

O mesmo fingerprint foi obtido em duas execuções consecutivas. O valor antigo
`d991a356887f5c9c68cc081917691398cc23d4a475aca26258bb5ca8cd67c77c` não é
reutilizado. O valor `81584ec641964069029d2d6dfad4ea9f0f63818d5dfc8fa8981616cef1357dd5`
informado pelo Jarvis também não foi reproduzido pela função canônica atual;
permanece como divergência histórica não confirmada.

O baseline independente foi reconstruído diretamente dos 12 arquivos em
`content/review`, sem usar o pacote Jarvis como fonte de contagem. O artefato
gerado é `.editorial/source-baseline-independent.json` e não contém aprovação
editorial, aprovação de fonte ou autorização de publicação.

| Medida | Baseline independente | Dossiê Jarvis declarado |
|---|---:|---:|
| Documentos EN/PT-BR | 12 | não aplicável |
| Ocorrências de checklist | 46 | 42 vínculos de afirmação |
| Conceitos canônicos | 21 | 21 |
| URLs oficiais únicas | 16 | 16 |
| Pares bilíngues | 6 | 6 |

As 46 ocorrências são os registros efetivamente encontrados nos checklists dos
artigos, incluindo os dois idiomas e afirmações de variação jurisdicional. Os
42 vínculos declarados pelo pacote Jarvis são uma contagem de vínculos do
dossiê, não uma substituição da leitura dos artigos. O baseline preserva as
ocorrências brutas e usa IDs canônicos somente quando a equivalência semântica
foi identificada para os pares de idioma.

Essa diferença permanece registrada para revisão; não foi corrigida por
dedução nem tratada como aprovação. A camada V3 usa o baseline independente
para detectar deriva de arquivo, linha, idioma, par e texto ancorado.
