# Relatório de testes — pacote consolidado

Data: 2026-11-10  
Worktree: `C:\Projetos\SITES\how-public-money-works-editorial-recovery-q4-2026-v1`

## Passou

- Inventário local: 6 pares EN/PT-BR, 6 capas candidatas, mapa de integração, revisão visual, prontidão editorial, evidência de fontes, status de produção e checkpoint encontrados.
- `APPROVAL_DECISIONS_TEMPLATE.json`: JSON válido, schema `approval-packet-v1`, 6 registros e 18 decisões em `PENDING`.
- `APPROVAL_DASHBOARD.html`: 18 grupos de decisão independentes, 66 opções declaradas, seis referências de capa, seis seções de texto integral EN/PT-BR embutidas, campos de comentários, `localStorage`, exportação JSON e exportação Markdown.
- Caminhos relativos: todos os seis Markdown e seis PNGs resolvem a partir da pasta do painel.
- JavaScript do painel: `node --check` passou.
- Isolamento: busca estática não encontrou `fetch`, `XMLHttpRequest`, `sendBeacon` ou comandos de deploy/publicação no painel.
- `git diff --check` passou.

## Limitação comprovada

O browser in-app recusou abrir `file://` por política de segurança de protocolo antes de carregar o documento. Não foi usado servidor local, desativação de proteção, CDP bruto ou outro contorno. Por isso, a interação visual em navegador e o clique real dos botões não puderam ser automatizados nesta execução; foram cobertos por validação estrutural, sintaxe JavaScript, resolução dos assets e inspeção do código de persistência/exportação.

## Segurança do pacote

- O painel não altera arquivos, frontmatter, manifesto ou aprovações.
- As exportações são locais e não autenticadas; o JSON inclui timestamp, schema, decisões e comentários, enquanto o template inclui hashes dos arquivos analisados.
- O plano de leitura/aplicação posterior está em `APPROVAL_INTEGRATION_PLAN.md` e exige revalidação dos hashes antes de qualquer integração.
