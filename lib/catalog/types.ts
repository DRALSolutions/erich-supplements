/** Um produto do catálogo, já lido e limpo da planilha. */
export type Product = {
  id: string;
  name: string;
  brand: string;
  category: string;
  categorySlug: string;
  description: string;
  /** peso/tamanho/quantidade, ex.: "900g", "60 cápsulas" */
  size: string;
  price: number;
  /** preço de promoção (só quando menor que `price`) */
  promoPrice: number | null;
  /** texto da promoção (coluna "Descrição" da aba Promocoes) */
  promoNote: string | null;
  /** último dia da promoção, "AAAA-MM-DD" (null = sem data de fim) */
  promoEnds: string | null;
  /** sabores, tamanhos, cores… */
  options: string[];
  /** como chamar as opções: "Sabor", "Tamanho"… */
  optionLabel: string;
  /** objetivos de treino, ex.: "Ganho de massa" */
  goals: string[];
  /** selo do card, ex.: "Mais vendido", "Novo" */
  badge: string | null;
  /** "Destaque" = TRUE na planilha: aparece primeiro na ordem "Destaques" */
  featured: boolean;
  inStock: boolean;
  /** quantidade da aba Estoque (null quando a planilha não informa) */
  stock: number | null;
  /** quantidade no estoque mínimo ou abaixo: "Últimas unidades" */
  lowStock: boolean;
  /** URL da foto principal: "Imagem 1" (PNG sem fundo fica melhor) */
  image: string | null;
  /** segunda foto ("Imagem 2"), mostrada ao passar o mouse no card */
  hoverImage: string | null;
  /** posição na planilha (ordem "Destaques") */
  order: number;
};

export type CatalogCategory = {
  slug: string;
  name: string;
  count: number;
  description: string;
  /** foto da coluna "Imagem" da aba Categorias */
  image: string | null;
};

export type Catalog = {
  products: Product[];
  categories: CatalogCategory[];
  /** foto de cada categoria ativa da aba Categorias (mesmo sem produto), pelo slug do nome */
  categoryImages: Record<string, string>;
  /** categorias ativas da aba Categorias que têm foto (mesmo sem produto), na "Ordem de exibição" */
  sheetCategories: { slug: string; name: string; image: string }[];
  brands: { name: string; count: number }[];
  goals: { name: string; count: number }[];
};
