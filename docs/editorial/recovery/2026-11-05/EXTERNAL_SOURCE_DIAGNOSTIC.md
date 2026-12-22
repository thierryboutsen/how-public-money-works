# Diagnóstico de fontes externas — seis pares Q4

Data: 2026-11-06.

## Resultado

- Foram verificadas 21 ocorrências de links nos seis pares (16 URLs únicas).
- O `fetch` do validador editorial recebeu HTTP 403 em todas as tentativas contra `www.gfoa.org` e `www.msrb.org`; não ocorreu timeout nem resposta HTTP 404. A resposta é `SOURCE_ACCESS_RESTRICTED`, não evidência de link quebrado.
- A pesquisa/abertura web independente localizou as páginas institucionais exatas e confirmou títulos ou conteúdos correspondentes. Por isso, não substituí fontes corretas apenas para passar o teste automatizado.
- O gate continua fechado por segurança: um 401/403 permanece falha de validação automática até que o validador consiga acessar o recurso ou uma revisão humana registre a fonte. Uma resposta restrita não é tratada como aprovação.
- A regression test agora cobre timeout/transient, HTTP 403/access-restricted e HTTP 404/hard failure.

## URLs verificadas

Todas as 16 URLs abaixo responderam 403 ao `fetch` local e foram localizadas pela pesquisa/abertura de fontes institucionais:

- GFOA: `https://www.gfoa.org/materials/financial-forecasting-in-the-budget-preparation-process`
- GFOA: `https://www.gfoa.org/long-form/the-steps-of-the-budget-process`
- GFOA: `https://www.gfoa.org/materials/informed-decision-making-forecasting`
- GFOA: `https://www.gfoa.org/forecastbook`
- GFOA: `https://www.gfoa.org/bp-user-fee-policy`
- GFOA: `https://www.gfoa.org/fpc-user-fees`
- GFOA: `https://www.gfoa.org/materials/imposed-fee-and-fine-use-by-local-governments`
- GFOA: `https://www.gfoa.org/fees-fine-policies`
- GFOA: `https://www.gfoa.org/materials/debt-management-policy`
- GFOA: `https://www.gfoa.org/best-practices/debt-best-practices`
- MSRB: `https://www.msrb.org/Sources-Repayment`
- MSRB: `https://www.msrb.org/Official-Statements`
- MSRB: `https://www.msrb.org/Principal-Repayment`
- MSRB: `https://www.msrb.org/sites/default/files/2022-08/MSRB-Glossary-of-Municipal-Securities-Terms-Third_Edition-August-2013.pdf`
- GFOA: `https://www.gfoa.org/asset-management`
- GFOA: `https://www.gfoa.org/materials/capital-asset-management`

## Rótulos e correspondência

- As quatro referências de forecasting e as fontes de dívida, serviço da dívida e gestão de ativos apontam para recursos com o título/assunto correspondente.
- Em user-fee, `fpc-user-fees` é “Financial Policy Challenge - User Fees”; `materials/imposed-fee-and-fine-use-by-local-governments` resolve para “User Fee Policy Template” (rótulo atual correto); `fees-fine-policies` é a página “Imposed Fee and Fine Use by Local Governments”. Não encontrei evidência para trocar os URLs ou rótulos.

## Consequência operacional

Fontes podem ser revistas para aprovação editorial com as evidências acima, mas o código não registra revisão humana e não converte o gate em PASS. Uma próxima execução de preflight continuará marcando `externalSourceLinksValid` como bloqueado enquanto os domínios forem inacessíveis ao verificador local.
