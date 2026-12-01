# Erich Supplements — landing page

Landing page da **Erich Supplements**, loja de suplementos em Porciúncula/RJ.
Feita com **Next.js 16 + React 19**, CSS Modules e fontes do `next/font`.

## Rodando o projeto

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # build de produção
npm run lint
```

## Onde editar o conteúdo

Todo o texto, links, produtos, categorias, horários e fotos ficam em **`data/site.ts`**.

| O que                         | Onde em `data/site.ts`          |
| ----------------------------- | ------------------------------- |
| Links (catálogo, WhatsApp…)   | `links`                         |
| Endereço, nome, logo          | `site`                          |
| Categorias (cards com foto)   | `categories` + `catalogCategories` |
| Produtos "Mais pedidos"       | `products`                      |
| Horários                      | `openingHours`                  |
| Fotos da loja                 | `heroPhoto`, `galleryPhotos`    |

### Fotos da loja (pendentes)

Os espaços de foto da loja já estão na página com um **marcador listrado** com o nome da foto.
Para colocar uma foto: salve o arquivo em `public/images/loja/` e preencha o `src` dela em `data/site.ts`
(ex.: `src: "/images/loja/fachada.webp"`). Fotos esperadas:

- `heroPhoto` — foto principal, horizontal, logo abaixo do hero (ponta a ponta).
- `galleryPhotos` — "Ambiente geral" (horizontal), "Prateleiras de suplementos" e "Atendimento no balcão".

### Cards de categoria → catálogo filtrado

Cada card abre o catálogo (vercatalogo) já filtrado. Os códigos das categorias ficam em `catalogCategories`;
para achar um código novo, marque a categoria no filtro do catálogo e copie o valor de `categoria=` da URL.

## Estrutura da página (`app/page.tsx`)

1. **Header** — barra branca: logo · "Porciúncula — RJ" · botão Catálogo.
2. **Hero** — frase gigante condensada ("Treino sério pede suplemento sério.") com fotos encaixadas nas linhas, botão do catálogo e 3 notas (loja física, originais, entrega).
3. **Foto principal da loja** — de ponta a ponta (marcador até a foto chegar).
4. **Mais pedidos** — lista grande de produtos; no desktop a foto do produto aparece num painel ao lado (sem card), no celular uma miniatura na linha.
5. **Categorias** — 4 cards de ponta a ponta com foto, cada um abrindo o catálogo filtrado.
6. **Manifesto** — foto do dono + texto da loja + números (5+ marcas, 100% originais, 6 dias por semana).
7. **Por dentro da loja** — galeria com fotos grandes de ponta a ponta.
8. **Visite** — horários (dia de hoje destacado) e endereço com "Abrir no mapa" / "Pedir com entrega".
9. **Bora evoluir?** — seção escura com a lista de contatos (WhatsApp, catálogo, Instagram, como chegar).
10. **Rodapé** — "ERICH SUPPLEMENTS" grande, colunas Loja / Horários / Fale com a gente e o dono de costas.

---

## O que mudou em relação à versão anterior (`erich-supplements-main`)

### Visual

- **Novo design do zero**: fundo branco, títulos gigantes em fonte condensada (**Anton**) e textos em **DM Sans**, linhas finas pretas e o verde da marca só como destaque. Os cards de categoria, o "Bora evoluir?" e o rodapé seguem o estilo itálico/expandido (Archivo).
- **Sem overlines** (os textinhos acima dos títulos foram removidos em todo o site).
- **Header**: saiu o menu de links; ficou só logo + catálogo.
- **Hero** totalmente novo (antes: "Mais força. Mais resultado." com o pote 3D).
- **Faixa verde de marcas** (BrandsMarquee) removida.

### Pote 3D removido

- Saiu o pote 3D em Three.js e tudo ligado a ele: `components/three/`, a seção "Só o que importa" (`Inside`), as texturas em `public/3d/` e a dependência `three` / `@types/three` do `package.json`.
- O produto em destaque agora usa a foto normal (PNG sem fundo).

### Seções

| Antes                               | Agora                                                        |
| ----------------------------------- | ------------------------------------------------------------ |
| `Hero` (pote 3D)                    | `Hero` tipográfico + `HeroPhoto` (foto grande da loja)       |
| `BrandsMarquee`                     | removida                                                     |
| `Inside` ("Só o que importa", 3D)   | removida                                                     |
| `Categories` (bento escuro)         | cards de ponta a ponta com **fotos**, maiores, e **link para o catálogo filtrado** por categoria |
| `Products` (grade de cards)         | **lista grande** com painel da foto ao lado                  |
| `Store` (foto + texto)              | `About` — manifesto + dono + números                         |
| —                                   | `Gallery` — "Por dentro da loja" (espaços para fotos)        |
| `Visit` (3 cards)                   | `Info` — "Visite": horários + endereço                       |
| `FinalCta` (título centralizado + botões) | seção escura com frase grande e lista de contatos            |
| `Footer` (linha simples)            | rodapé grande com nome, colunas de informações e o dono de costas |

### Componentes novos

- `components/ui/PhotoSlot` — espaço de foto que mostra um marcador enquanto a imagem não existe.
- `components/sections/About`, `Gallery`, `Info`.

### Dados (`data/site.ts`)

- `categories` ganhou `image` (foto do card) e links filtrados via `catalogFor(...)` + `catalogCategories`.
- `products`: o Whey 100% Pure virou o primeiro (`featured`), no lugar do antigo `is3d`.
- Novos: `heroPhoto`, `galleryPhotos` (tipo `StorePhoto`).
- Removidos: `navItems`, `heroStats`, `brands`, `insideNutrition`, `storeHighlights`.

### Imagens novas em `public/images/`

- `categorias/` — whey (morango), creatina, pré-treino, snacks.
- `dono/` — recortes do dono (frente e costas, sem fundo).
- `logo-dark.webp` — logo com "ERICH" preto para fundos claros.
- `loja-hero.webp` — foto da loja ampliada.
