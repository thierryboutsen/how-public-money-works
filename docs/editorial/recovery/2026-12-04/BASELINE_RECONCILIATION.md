# Reconciliação independente do baseline editorial

Data da execução: 04/12/2026.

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
