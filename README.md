# 🛍️ Muitas Ofertas

Portal responsivo de **ofertas, promoções e cupons**, com catálogo público e painel administrativo. Desenvolvido em HTML, CSS e JavaScript, com Supabase como backend e publicação gratuita no GitHub Pages. Também é um projeto de portfólio para praticar desenvolvimento web, banco de dados, automação e fluxo de trabalho com Git.

🌐 **[Acessar o site](https://mattosrj.github.io/muitas-ofertas/)** · 🎟️ **[Página de cupons](https://mattosrj.github.io/muitas-ofertas/cupons.html)**

## Funcionalidades

### Área pública

- Catálogo de ofertas publicadas com pesquisa, categorias e filtros.
- Cupons por produto e campanhas de cupons em página dedicada.
- Preço promocional e, quando informado, preço anterior riscado.
- Data da **última postagem** no formato `DD/MM/AAAA`, com ordenação por postagem mais recente.
- Compartilhamento de ofertas por WhatsApp, favoritos locais (`localStorage`) e tema claro/escuro responsivo.
- Avisos sobre alterações de preço, estoque e condições das lojas.

### Painel administrativo

- Autenticação Supabase e autorização por perfil de administrador, reforçada por RLS no banco.
- Cadastro, edição, publicação, retirada do ar e exclusão de ofertas; suporte a rascunhos.
- Edição de ofertas **fora do ar** e **republicação automática ao salvar**, sem exigir um link diferente; o administrador deve conferir preço, estoque e destino antes de republicar.
- Categorias gerenciáveis, alertas de possíveis duplicidades e campo opcional de preço anterior.
- Geração de textos para divulgação no WhatsApp.
- Campanhas de cupons com múltiplos códigos, imagens e avisos de códigos repetidos ou semelhantes.
- Consulta de ofertas arquivadas, pesquisa e exclusão em lote (irreversível).

### Ajustes de usabilidade — v5.4.1

- **Campanhas de cupons:** o botão **+ Adicionar cupom** insere um formulário vazio **no início da lista** e posiciona o cursor no campo de código. Ao abrir uma campanha para edição, os cupons existentes continuam na ordem salva.
- **Admin de ofertas:** o botão **📋 Copiar WhatsApp** confirma a cópia no próprio botão, exibindo **✓ Copiado!** temporariamente, sem abrir uma janela de alerta. Se houver falha na cópia, o botão apresenta uma indicação discreta de erro.
- Atualização apenas de interface: **não exige migração SQL** adicional à v5.4.

## Política de exibição e validade — v5.4

O prazo abaixo é a **política de exibição do Muitas Ofertas**, e não a validade técnica de um link de afiliado. Uma oferta pode acabar ou mudar de preço antes do prazo; o site não verifica automaticamente a disponibilidade do anúncio.

| Loja | Prazo de exibição automática |
| --- | --- |
| **Mercado Livre** | **30 dias** |
| Amazon | 24 horas |
| Magalu | 24 horas |
| Shopee | 7 dias |
| AliExpress | 3 dias |

**Mercado Livre — distinção importante:** segundo a orientação recebida do suporte do programa de afiliados, o link pode continuar ativo enquanto o anúncio existir. A janela de **24 horas após o clique** se refere à atribuição de comissão, **não ao vencimento da URL**. Um novo clique no mesmo link pode iniciar uma nova janela, conforme as regras informadas pelo programa. A retirada automática em 30 dias é uma escolha de manutenção do portal, não uma regra do Mercado Livre.

O banco mantém datas separadas:

- `publicado_em`: marco usado para contar o prazo de exibição por loja; atualizado ao publicar, republicar ou substituir o link de uma oferta publicada.
- `postagem_em`: data apresentada aos visitantes; atualizada ao publicar, republicar ou alterar preço/preço anterior/link em oferta publicada.
- `encerrado_em`: registra a retirada do ar. O produto é **arquivado**, não apagado.

**Alterar só o preço não reinicia o prazo de exibição.** Republicar uma oferta arquivada reinicia esse prazo, mesmo reutilizando o mesmo link, mas **não verifica** se o produto ainda está disponível. As regras de outras lojas continuam com os prazos já configurados e devem ser conferidas periodicamente.

### Ofertas retiradas do ar antes da atualização

Alterar o prazo de 24 horas para 30 dias **não restaura automaticamente** ofertas já arquivadas. Para recuperá-las, acesse **Admin → Publicações fora do ar → Editar / republicar**, confira se o anúncio ainda está ativo e se o preço está correto e salve. O link do Mercado Livre não precisa ser diferente para republicação.

A consulta `supabase/consulta-ofertas-ml-v54.sql` mostra a quantidade e uma lista das ofertas do Mercado Livre arquivadas, **sem modificar registros**. Não é recomendável republicar tudo em lote sem conferir os anúncios.

## Monitoramento de visitas — v5.4.2

- **Cloudflare Web Analytics:** o script de medição de tráfego foi adicionado somente às páginas públicas `index.html` e `cupons.html`, preservando o funcionamento do GitHub Pages e do Supabase.
- A área administrativa em `admin/` **não** inclui o script, para que as ações administrativas não sejam registradas como visitas dessas páginas. Acessos do administrador às páginas públicas, contudo, podem ser contabilizados.
- As métricas ficam disponíveis no painel **Cloudflare → Web Analytics**, incluindo visitas estimadas, visualizações de páginas e caminhos acessados. Os relatórios são agregados e podem sofrer atrasos, limitações ou bloqueios pelo navegador.
- O monitoramento passa a coletar dados após a publicação da alteração; **não recupera visitas antigas** e **não mede cliques nos links de afiliado nem vendas**.
- A medição foi cadastrada para o hostname `mattosrj.github.io`. Para examinar apenas este projeto, filtre as páginas que começam por `/muitas-ofertas/`, se houver outros sites no mesmo hostname.
- O token do Web Analytics identifica o site e é usado no JavaScript público. Ele **não** substitui credenciais, senhas ou chaves administrativas.

## Tecnologias

- **HTML5, CSS3, JavaScript (ES modules)** — páginas responsivas sem framework de interface.
- **Supabase / PostgreSQL** — catálogo, autenticação, RLS, triggers e funções SQL.
- **pg_cron** — execução agendada das rotinas de manutenção no banco.
- **Git / GitHub e Pull Requests** — versionamento e revisão de alterações.
- **GitHub Pages** — hospedagem do front-end estático.
- **Web APIs** — Clipboard API, `localStorage` e links de compartilhamento WhatsApp.

## Estrutura do projeto

```text
muitas-ofertas/
├── index.html                 # Catálogo público
├── cupons.html                # Campanhas públicas
├── admin/
│   ├── index.html             # Cadastro, edição e publicação de ofertas
│   ├── admin.js
│   ├── cupons.html            # Administração de campanhas
│   ├── cupons.js
│   ├── fora-do-ar.html        # Consulta e recuperação de ofertas arquivadas
│   └── fora-do-ar.js
├── js/                        # Catálogo, utilitários e tema
├── css/                       # Estilos
├── images/                    # Artes e imagens locais
└── supabase/                  # Migrações, funções e consultas SQL
```

## Executar localmente

1. Clone o projeto: `git clone https://github.com/mattosrj/muitas-ofertas.git`.
2. Abra o diretório no VS Code e inicie o **Live Server** (ou um servidor HTTP estático).
3. Acesse `index.html`, `cupons.html` e `admin/index.html` pelo servidor local.
4. Para usar dados reais, é necessário configurar o projeto Supabase e aplicar as migrações SQL correspondentes na sequência correta. O repositório não fornece um banco novo pré-configurado.

> A chave **publishable** do Supabase pode ficar no front-end. Nunca coloque chaves secretas ou `service_role` em HTML/JS público. Autorizações administrativas devem ser garantidas no banco pelas políticas RLS, não apenas pela interface.

## Manutenção e migrações

- A migração incremental **`supabase/11-prazo-mercado-livre-v54.sql`** altera somente o prazo do Mercado Livre para 30 dias, mantendo as demais lojas. Executar **uma vez** no SQL Editor após backup; não requer reagendar o `pg_cron`.
- **Não execute novamente** `08-prazos-por-loja-v51.sql` depois da v5.4, porque o arquivo é histórico e contém a configuração antiga de 24 horas para Mercado Livre.
- A função `mo_previa_rotina_v5()` permite conferir quantidades antes de operações de manutenção. A tarefa `muitas-ofertas-validade-v5`, quando ativada, executa `mo_executar_rotina_v5()` a cada cinco minutos.
- Ofertas fora do prazo são **despublicadas e arquivadas**, não excluídas automaticamente.
- Campanhas de cupons **publicadas** são **excluídas definitivamente** após sua data de validade (horário de Brasília) ou, sem data, 24 horas após a publicação. Rascunhos de cupons permanecem preservados.
- A antiga rotina v4 de 30 dias/1.000 registros foi descontinuada. **Não execute `02-limpeza-v4.sql` nem `03-ativar-rotina-diaria.sql`.**
- Antes de alterar regras ou executar ações em lote no banco, faça backup dos dados.

## Cuidados com dados e segurança

- Somente ofertas publicadas devem aparecer no catálogo, de acordo com as políticas de leitura configuradas no Supabase.
- Criar, editar, publicar e excluir são operações restritas a administradores autorizados.
- Links de afiliado podem gerar comissão para apoiar o projeto. Preços, estoque e condições são responsabilidade das lojas e podem variar.
- O envio de mensagens para WhatsApp exige ação humana; abrir o compartilhamento não envia mensagens automaticamente a grupos.
- A disponibilidade dos anúncios **não é verificada automaticamente**; revisar manualmente ofertas antigas evita exibir produtos indisponíveis.

## Fluxo de desenvolvimento

`feature branch → Pull Request para dev → testes → Pull Request para main → GitHub Pages`

A `main` representa a versão em produção; o trabalho acontece em branches separadas e é integrado após conferência.

## Próximas melhorias

- Verificação segura de disponibilidade de ofertas sem depender de métodos de coleta bloqueados pelas lojas.
- Aprimorar acessibilidade, validações e testes automatizados.
- Paginação e desempenho do Admin para catálogos maiores.
- Indicadores de ofertas arquivadas e revisão periódica de preço/estoque.
- Evoluir a experiência mobile e a busca do catálogo.

---

**Muitas Ofertas** — projeto de portfólio e aprendizado contínuo, com foco em soluções práticas e ferramentas gratuitas.

## Estatísticas privadas — v5.4.3

O Admin oferece a página `admin/estatisticas.html` com gráfico diário e resumos de visitas,
visualizações, páginas mais acessadas e referências de tráfego. Os dados são agregados e
consultados na **Cloudflare Web Analytics** por uma Supabase Edge Function protegida.

**Atenção:** o beacon em `index.html` e `cupons.html` coleta os dados, mas **não autoriza consultas**.
A nova página requer configuração adicional no Supabase:

1. Na Cloudflare, encontre o **Account ID** e o **Web Analytics Site Tag** da propriedade.
   O *Site Tag* não deve ser presumido igual ao token público do beacon.
2. Crie um API Token separado, com a permissão **Account → Account Analytics → Read**,
   limitado à conta do site. **Não copie esse token para GitHub, HTML ou mensagens.**
3. Configure os secrets da Edge Function no projeto Supabase:
   `CF_ANALYTICS_TOKEN`, `CF_ACCOUNT_ID` e `CF_SITE_TAG`.
4. Com o Supabase CLI vinculado ao projeto, publique a função:
   `supabase functions deploy analytics-cloudflare --no-verify-jwt`
   (o código verifica a sessão do Supabase e a permissão `perfis.papel=admin`).
5. Acesse `admin/estatisticas.html` após entrar no Admin. Se as páginas públicas ainda
   não estiverem publicadas com o beacon, não haverá histórico a mostrar.

A página é **privada em termos de dados**, não em termos de URL: o HTML estático pode ser
aberto por qualquer pessoa, mas a API só devolve informações ao administrador autenticado.
Dados e limites dependem do plano e das permissões da Cloudflare; acesso à API deve ser
validado antes de considerar a integração pronta. A API nunca deve ser chamada diretamente
no navegador com credenciais privadas. O carregamento do painel não registra visitas extras
no Cloudflare Web Analytics, já que não contém o beacon.
