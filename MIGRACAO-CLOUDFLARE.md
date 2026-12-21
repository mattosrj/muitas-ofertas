# Migração do Muitas Ofertas para Cloudflare Pages

## Objetivo
Domínio novo: https://muitasofertas.mattosinfra.com.br/
Endereço anterior (manter acessível durante a transição): https://mattosrj.github.io/muitas-ofertas/

## Configuração de hospedagem
1. Cloudflare > Workers & Pages > Create application > Pages > Import an existing Git repository.
2. Escolher o repositório `mattosrj/muitas-ofertas`.
3. Project name: `muitas-ofertas` (ou outro nome livre informado pelo painel).
4. Branch de produção: `main`.
5. Framework: `None`. Build command: vazio. Build output directory: raiz do repositório (`/` na interface que já apresenta a barra ou `.`, conforme o campo). Root directory: padrão.
6. Publicar e conferir a URL `*.pages.dev` que o painel realmente criar (não presumir que estará disponível).
7. Conferir `/`, `/cupons` (e confirmar o redirecionamento de `/cupons.html`), carregamento das imagens, produtos, cupons, tema e o acesso a `/admin/`.
8. Pages > projeto > Custom domains > Set up a custom domain > `muitasofertas.mattosinfra.com.br`. Como a zona `mattosinfra.com.br` já está na Cloudflare, confirmar o CNAME automático e o certificado SSL.
9. Fazer as correções de SEO desta branch **somente depois de validar o Pages e o domínio**; então mesclar a PR na `main`.

## Integrações que exigem verificação
- **Supabase:** revisar catálogo, cupons, login/edição administrativos e permissões RLS no novo hostname; o site estático não migra o banco nem altera as credenciais existentes.
- **Supabase Auth:** caso haja links de redefinição de senha ou redirecionamento, incluir a nova URL na lista permitida no painel Supabase Auth; preservar o endereço antigo enquanto usado.
- **Função de analytics:** este repositório contém código de Edge Function com CORS. Alterar o arquivo Git não publica a função no Supabase; ela requer publicação separada se estiver em uso.
- **Web Analytics:** o beacon atual identifica a propriedade do domínio `mattosrj.github.io`. A branch mantém esse beacon apenas no endereço antigo. Ativar Web Analytics no **novo projeto Pages**, preferindo injeção automática (não duplicar beacon).
- **Worker de imagens:** o endpoint `muitas-ofertas-imagens.mattosde.workers.dev` é serviço separado e pode continuar funcionando; testar imagens após a migração.
- **Indexação:** verificar `/robots.txt` e `/sitemap.xml` no domínio novo e cadastrar o subdomínio no Google Search Console. Não publicar canonicals do novo domínio antes de o site estar acessível nele.

## Preservação
- Não mover arquivos para o repositório institucional `mattosinfra`.
- Não alterar DNS do domínio principal ou os nameservers do Registro.br.
- Não desativar o GitHub Pages antigo antes de validar tudo.
- Manter as alterações por PR, sem publicação direta em produção nesta etapa.
