# Plano de integração posterior

Este plano não é executado nesta missão.

1. Ler o JSON exportado pelo responsável humano e conferir schema, timestamp, comentários e os 18 estados.
2. Recalcular SHA-256 dos seis Markdown e das seis capas; rejeitar o pacote se qualquer arquivo divergir dos hashes registrados.
3. Confirmar as decisões humanas fora do painel; PENDING, decisões inconsistentes ou exportação não autenticada não podem alterar frontmatter.
4. Para cada capa aprovada, copiar uma única master para `src/assets`, registrar no manifesto com `human-approved`, e gravar o mesmo `featuredImage` nos dois idiomas com alt text localizado. A capa 3 deve usar somente um recorte derivado da master preservada se o ajuste for aprovado.
5. Revalidar visual policy, hash único, cards, OG image, responsividade, conteúdo, SEO, canonical, hreflang, fontes, sitemap, exposição pública e build.
6. Só após os gates técnicos e confirmação humana de publicação, avaliar o fluxo de publicação. Nenhuma data histórica deve ser retroagida.
7. Para o buffer 8/8, aprovar briefs seguintes, criar pares EN/PT-BR completos e validar cada par; não publicar material incompleto para alcançar a contagem.

O painel, o JSON e o Markdown exportado não executam nenhum passo deste plano.
