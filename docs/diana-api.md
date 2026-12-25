# API privada da Diana — contrato de desenvolvimento

Status: proposta em desenvolvimento; não implantada.

## Interface
- GET /functions/v1/diana-ingest: retorna pendentes, adicionados_hoje e vagas_disponiveis.
- POST /functions/v1/diana-ingest: recebe array JSON de até 15 objetos com nome, url_origem, preco_encontrado e coletado_em. Retorna quantidade efetivamente inserida, duplicados e capacidade restante.
- Demais métodos: 405. Sem operações de publicação, descarte, atualização ou exclusão.
- Autenticação por token exclusivo de alta entropia em cabeçalho Authorization Bearer, armazenado em secrets do servidor e do executor. Nunca em URL, logs ou frontend. Falha fechada se ausente.

## Banco
Reutilizar public.mo_achados_diana e o lock transacional 1521202601. Criar RPCs restritas ao service_role, com grants explícitos e search_path vazio. A operação de inserção deve calcular capacidade sob o mesmo lock, contar todos os estados no dia America/Sao_Paulo e limitar a 20 pendentes e 15 inserções diárias. Não confiar na capacidade informada pelo cliente. Verificar URL, código MLB normalizado e nome normalizado contra a fila existente. Não alterar registros existentes. Revisar concorrência com inserções administrativas e preservar RLS.

## Validação
Aceitar somente URLs HTTPS diretas de produtos Mercado Livre Brasil, sem query, fragmentos, credenciais ou redirecionadores. Nome de 1 a 160 caracteres, preço positivo com até duas casas e dentro do tipo numeric(8,2), timestamp ISO 8601 com fuso. Rejeitar campos extras. Limitar tamanho do corpo. Não buscar URLs fornecidas pelo cliente no servidor. Não registrar tokens nem payloads completos.

## Execução
GitHub Actions é candidato a executor independente, condicionado à disponibilidade de fonte autorizada e verificável de ofertas. Não contornar bloqueios do Mercado Livre. Não usar token de gerenciamento Supabase para coleta. A integração com tarefas ChatGPT ainda não está validada. Não ativar agendamento antes de testes.

## Aceitação
Testar token ausente/incorreto, métodos proibidos, entradas inválidas, duplicidade por URL/MLB/nome, concorrência com painel, limites diário e total, virada do dia de Brasília, confirmação de quantidade inserida e ausência de alterações em produtos publicados ou fila do Mattos. Testar em ambiente isolado antes de produção. Rotacionar/revogar token sem alterar frontend.
