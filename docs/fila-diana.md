# Fila de ofertas do Muitas Ofertas

- **Pendentes do Mattos:** os rascunhos já existentes, sem migração.
- **Pendentes da Diana:** fila administrativa separada. A primeira versão trabalha com Mercado Livre e importa lotes de achados. Não pesquisa nem publica automaticamente.

## Validação em ambiente de teste

Aplique `supabase/fila-diana-v1.sql` apenas a uma base de teste que já tenha `perfis` e `produtos`. Não use a configuração do Supabase de produção para validar publicação de teste. Configure a URL e chave publicável de teste na cópia local da página. Use um administrador de teste. No banco de teste, confirme que anônimos e usuários autenticados sem perfil admin não conseguem ler nem aprovar achados. Depois confira uma publicação fictícia e tente publicá-la uma segunda vez.

## Lote de exemplo

```json
[{"nome":"Oferta de teste","url_origem":"https://www.mercadolivre.com.br/p/MLB123456","preco_encontrado":99.90,"coletado_em":"2026-12-21T14:00:00Z"}]
```

O preço da coleta aparece com data. O valor pode ser atualizado antes de publicar. A URL comum é apenas para conferência; o catálogo recebe só o link de afiliado escolhido pelo administrador. A verificação de formato não garante comissão. Duplicatas por URL normalizada são ignoradas. Sem chave privilegiada no navegador e sem alterações no catálogo ao importar.

O limite de 25 novos achados por dia em Brasília não acumula. Publicar ou descartar não reinicia o limite do dia. A fila da Diana aceita até 20 pendentes. A busca programada no ChatGPT é diária às 7h, 10h, 13h, 16h e 19h de Brasília: adicionar no máximo o menor valor entre 5, a cota diária restante e as vagas na fila; se a fila estiver cheia, aguardar a próxima execução abaixo de 20. A tarefa depende da disponibilidade da fonte e de uma sessão administrativa no navegador conectado. Se a sessão estiver indisponível, o lote verificado pode ser importado pelo formulário. O banco mantém os limites mesmo quando uma importação é manual. Nenhum achado é publicado automaticamente.
