# Erich Supplements

Site da **Erich Supplements**, loja de suplementos em Porciúncula/RJ: página inicial, catálogo com pedido pelo WhatsApp e páginas legais.

Next.js 16 (App Router, Cache Components) · React 19 · TypeScript · CSS Modules · Lenis (rolagem suave).

## Rodando o projeto

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm run lint
```

Variável de ambiente (ver `.env.example`): `CATALOG_SHEET_URL`, o link da planilha do catálogo.

## Rotas

| Rota | Conteúdo |
| --- | --- |
| `/` | Página inicial (`app/page.tsx`, seções em `components/sections/`) |
| `/catalogo` | Catálogo lido da planilha, com busca, filtros e sacola (`components/catalog/`, `lib/catalog/`) |
| `/privacidade`, `/termos`, `/trocas` | Política de Privacidade, Termos de Uso e Trocas e Devoluções (`components/legal/LegalPage.tsx`) |

## Onde editar o conteúdo

Textos, links, fotos e dados da loja ficam em **`data/site.ts`**:

| O que | Onde |
| --- | --- |
| Links (WhatsApp, Instagram, mapa, páginas) | `links` |
| Nome, endereço, número do WhatsApp | `site` |
| Razão social, CNPJ, e-mail de privacidade | `site.company` |
| Data de revisão das páginas legais | `legalUpdatedAt` |
| Cards de categoria da home | `categories` (links via `catalogFor` / `catalogCategories`) |
| "Mais pedidos" da home | `products` |
| Produtos da marca (Linha Erich) | `brandProducts` |
| Horários | `openingHours` |
| Fotos da loja | `heroPhotos` (abaixo do hero), `storeSlides` (carrossel) |

Foto sem `src` aparece como um marcador com o nome dela (`components/ui/PhotoSlot`).

Os cards de categoria da home abrem o `/catalogo` filtrado. `catalogCategories` guarda o nome da categoria da planilha em slug (ex.: "Pré-treino" → `pre-treino`); se a categoria deixar de existir, o link abre o catálogo sem filtro.

As fotos das categorias (home e topo do catálogo) vêm da coluna **Imagem (URL Cloudinary)** da aba Categorias da planilha. Categoria sem foto aparece com fundo escuro.

Os textos legais descrevem o funcionamento atual do site (sem cadastro, sem analytics, sacola só no navegador, pedido pelo WhatsApp). Se isso mudar, atualize as páginas e `legalUpdatedAt`.

## Catálogo (`/catalogo`)

Vitrine própria do site com busca, categorias, filtros (marca, objetivo, em promoção, em estoque), ordenação, detalhe do produto e sacola. O pedido sai pronto para o WhatsApp da loja. Os filtros ficam na URL (ex.: `/catalogo?categoria=creatina&promo=1&estoque=1`), então dá para mandar o link de uma busca ou de um produto (`?produto=<id>`).

### Planilha do Google Sheets

1. Compartilhe a planilha como **"Qualquer pessoa com o link: leitor"**. Tudo que estiver nela fica visível para quem tiver o link, então não guarde custo ou dados internos nas abas lidas.
2. Coloque o link normal da planilha em `.env` / `.env.local` e nas variáveis da Vercel:

   ```
   CATALOG_SHEET_URL=https://docs.google.com/spreadsheets/d/<ID>/edit
   ```

O site lê quatro abas **pelo nome** (`lib/catalog/get-catalog.ts` → `SHEET_TABS`) e junta tudo pelos IDs (`lib/catalog/rows.ts`):

| Aba | Colunas | Como o site usa |
| --- | --- | --- |
| **Produtos** | ID · Nome · Marca · ID Categoria · Preço (R$) · Imagem 1 (URL Cloudinary) · Imagem 2 (URL Cloudinary) · Descrição · Ativo · Destaque | `Ativo` FALSE esconde o produto. `Destaque` TRUE mostra o selo "Destaque" e coloca o produto primeiro na ordem "Destaques". `Imagem 1` é a foto do card; `Imagem 2` aparece ao passar o mouse (no celular fica só a primeira). Com só uma das duas preenchida, ela vira a foto do card. |
| **Categorias** | ID · Nome da categoria · Descrição · Ativa · Ordem de exibição | Os botões e cards de categoria seguem a `Ordem de exibição`. `Ativa` FALSE tira a categoria **e os produtos dela** do site. A descrição aparece quando a categoria é escolhida. Categoria sem produto ativo não aparece. |
| **Estoque** | ID Produto · Quantidade · Estoque mínimo · Status (calculado) | Quantidade 0 (ou status "Esgotado") mostra **Esgotado**. Quantidade no mínimo ou abaixo mostra **Últimas unidades**. A sacola não deixa pedir mais do que a quantidade. Produto sem linha no Estoque aparece como disponível. |
| **Promocoes** (ou Promoções) | ID Promoção · ID Produto · Preço promocional (R$) · Desconto (%) · Data início · Data fim · Ativa · Descrição | Vale só com `Ativa` TRUE e com a data de hoje (horário de Brasília) entre início e fim, **os dois dias inclusive**. Data vazia = sem limite daquele lado. O preço promocional tem prioridade; sem ele, aplica o `Desconto (%)` sobre o preço da aba Produtos. Só vale se ficar abaixo do preço normal. Se duas promoções valerem ao mesmo tempo para o mesmo produto, fica a mais barata. No site: preço antigo riscado, selo "-X%", filtro "Em promoção", "Oferta até dd/mm" no card e a descrição + validade no detalhe. Datas aceitas: `2026-12-31` ou `31/12/2026`. |

- Maiúsculas, acentos e textos entre parênteses nos cabeçalhos não importam (`Preço (R$)` = `preco`).
- Produto com `ID Categoria` que não existe na aba Categorias vai para "Outros".
- Colunas opcionais na aba Produtos: `Tamanho`, `Preço promocional`, `Opções` (sabores separados por `;`), `Tipo opção` (padrão "Sabor"), `Objetivo` (separados por `;`). Quando existem, aparecem o seletor de sabor, o desconto e o filtro de objetivo.
- Se as abas Categorias/Estoque não existirem, o site usa só a aba Produtos (com uma coluna `Categoria` escrita por extenso).
- O pedido pelo WhatsApp **não** baixa o estoque: a quantidade é atualizada à mão na aba Estoque.
- A vitrine mostra no máximo **20 produtos por página** (`PAGE_SIZE` em `lib/catalog/state.ts`). A página fica na URL (`?pagina=2`) e volta para a 1 ao buscar, trocar de categoria, filtrar ou mudar a ordem.

O site lê a planilha no servidor e guarda em cache por alguns minutos (`cacheLife("minutes")`): uma alteração (inclusive uma promoção começando ou terminando) aparece pouco depois, sem novo deploy. Sem `CATALOG_SHEET_URL`, o catálogo fica vazio.

### Número do WhatsApp

O pedido usa `wa.me/<número>?text=...`. Preencha `site.whatsappNumber` em `data/site.ts` (com DDI e DDD, ex.: `5522999999999`). O link curto `wa.me/message/...` não aceita texto pronto. Enquanto o número estiver vazio, o WhatsApp abre com a mensagem e pede para escolher o contato.
