import { discount, finalPrice } from "./format";
import { slugify } from "./rows";
import type { Product } from "./types";

/**
 * Estado do catálogo: uma única fonte de verdade, guardada na URL
 * (?categoria=&q=&marca=&objetivo=&promo=1&estoque=1&ordem=&pagina=&produto=).
 *
 * Fluxo: estado -> filtragem (RULES) -> ordenação (sortProducts) -> renderização.
 * Categorias navegam, a busca descobre, os filtros laterais refinam e a ordenação só organiza.
 */

export const SORTS = [
  { value: "destaques", label: "Destaques" },
  { value: "menor-preco", label: "Menor preço" },
  { value: "maior-preco", label: "Maior preço" },
  { value: "desconto", label: "Maior desconto" },
  { value: "recentes", label: "Mais recentes" },
] as const;
export type Sort = (typeof SORTS)[number]["value"];

export type CatalogState = {
  /** navegação: uma categoria por vez ("" = Tudo) */
  categoria: string;
  /** descoberta: texto da busca */
  q: string;
  /** refinamento (filtros laterais) */
  marcas: string[];
  objetivo: string;
  promo: boolean;
  estoque: boolean;
  /** organização: nunca tira produto da lista */
  ordem: Sort;
  /** página da listagem (1, 2, 3…), PAGE_SIZE produtos por página */
  pagina: number;
  /** produto aberto na ficha */
  produto: string;
};

/** máximo de produtos por página */
export const PAGE_SIZE = 20;

/** Os filtros laterais (o que "Limpar filtros" zera). Categoria, busca e ordem ficam. */
export const NO_REFINEMENTS: Partial<CatalogState> = {
  marcas: [],
  objetivo: "",
  promo: false,
  estoque: false,
};

export function readState(sp: URLSearchParams): CatalogState {
  const ordem = sp.get("ordem");
  return {
    categoria: sp.get("categoria") ?? "",
    q: sp.get("q") ?? "",
    marcas: (sp.get("marca") ?? "").split(",").filter(Boolean),
    objetivo: sp.get("objetivo") ?? "",
    promo: sp.get("promo") === "1",
    // "disponivel" era o nome antigo (links já compartilhados continuam valendo)
    estoque: sp.get("estoque") === "1" || sp.get("disponivel") === "1",
    ordem: SORTS.some((s) => s.value === ordem) ? (ordem as Sort) : "destaques",
    pagina: Math.max(1, Math.floor(Number(sp.get("pagina"))) || 1),
    produto: sp.get("produto") ?? "",
  };
}

export function toQuery(s: CatalogState) {
  const sp = new URLSearchParams();
  if (s.categoria) sp.set("categoria", s.categoria);
  if (s.q.trim()) sp.set("q", s.q.trim());
  if (s.marcas.length) sp.set("marca", s.marcas.join(","));
  if (s.objetivo) sp.set("objetivo", s.objetivo);
  if (s.promo) sp.set("promo", "1");
  if (s.estoque) sp.set("estoque", "1");
  if (s.ordem !== "destaques") sp.set("ordem", s.ordem);
  if (s.pagina > 1) sp.set("pagina", String(s.pagina));
  if (s.produto) sp.set("produto", s.produto);
  const str = sp.toString();
  return str ? `?${str}` : "";
}

/* ---------- busca ---------- */

/** minúsculas e sem acento */
export const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** palavras digitadas, já normalizadas */
export const searchTokens = (q: string) => fold(q).split(/\s+/).filter(Boolean);

/** texto de cada produto onde a busca procura (calculado uma vez por produto) */
const haystacks = new WeakMap<Product, string>();
function haystack(p: Product) {
  let h = haystacks.get(p);
  if (h === undefined) {
    h = fold(
      [p.name, p.brand, p.category, p.size, p.description, p.badge, ...p.options, ...p.goals].join(" "),
    );
    haystacks.set(p, h);
  }
  return h;
}

/* ---------- filtragem ---------- */

/**
 * Uma regra por critério. Para um filtro novo (preço, sabor, peso…): um campo no
 * CatalogState, a leitura/escrita na URL e uma regra aqui; as contagens já funcionam.
 */
const RULES = {
  categoria: (p: Product, s: CatalogState) => !s.categoria || p.categorySlug === s.categoria,
  busca: (p: Product, s: CatalogState) => {
    const tokens = searchTokens(s.q);
    if (!tokens.length) return true;
    const h = haystack(p);
    return tokens.every((t) => h.includes(t));
  },
  marcas: (p: Product, s: CatalogState) => !s.marcas.length || s.marcas.includes(slugify(p.brand)),
  objetivo: (p: Product, s: CatalogState) => !s.objetivo || p.goals.some((g) => slugify(g) === s.objetivo),
  promo: (p: Product, s: CatalogState) => !s.promo || p.promoPrice !== null,
  estoque: (p: Product, s: CatalogState) => !s.estoque || p.inStock,
};
export type Rule = keyof typeof RULES;
const RULE_NAMES = Object.keys(RULES) as Rule[];

/** O produto passa em todos os critérios (menos o `skip`, usado nas contagens). */
export function matches(p: Product, s: CatalogState, skip?: Rule) {
  return RULE_NAMES.every((r) => r === skip || RULES[r](p, s));
}

/* ---------- ordenação ---------- */

export function sortProducts(list: Product[], ordem: Sort) {
  const byRow = (a: Product, b: Product) => a.order - b.order;
  const compare: Record<Sort, (a: Product, b: Product) => number> = {
    // "Destaque" na planilha vem primeiro, depois a ordem das linhas
    destaques: (a, b) => Number(b.featured) - Number(a.featured) || byRow(a, b),
    "menor-preco": (a, b) => finalPrice(a) - finalPrice(b) || byRow(a, b),
    "maior-preco": (a, b) => finalPrice(b) - finalPrice(a) || byRow(a, b),
    desconto: (a, b) => discount(b) - discount(a) || byRow(a, b),
    // a planilha não tem data de cadastro: produto novo entra embaixo, então a última linha é a mais recente
    recentes: (a, b) => byRow(b, a),
  };
  // esgotados sempre por último (só muda a posição; ninguém sai da lista)
  return [...list].sort((a, b) => Number(b.inStock) - Number(a.inStock) || compare[ordem](a, b));
}

/* ---------- resultado + contagens ---------- */

/** Contagem de cada opção de um filtro, considerando todos os outros critérios ativos. */
function countBy(products: Product[], s: CatalogState, skip: Rule, keys: (p: Product) => string[]) {
  const map = new Map<string, number>();
  for (const p of products) if (matches(p, s, skip)) for (const k of keys(p)) map.set(k, (map.get(k) ?? 0) + 1);
  return map;
}

export function runCatalog(products: Product[], s: CatalogState) {
  return {
    results: sortProducts(
      products.filter((p) => matches(p, s)),
      s.ordem,
    ),
    facets: {
      brands: countBy(products, s, "marcas", (p) => (p.brand ? [slugify(p.brand)] : [])),
      goals: countBy(products, s, "objetivo", (p) => p.goals.map(slugify)),
      promo: products.filter((p) => p.promoPrice !== null && matches(p, s, "promo")).length,
      estoque: products.filter((p) => p.inStock && matches(p, s, "estoque")).length,
    },
  };
}
export type Facets = ReturnType<typeof runCatalog>["facets"];

/** Recorta a lista na página pedida (página fora do intervalo vira a última/primeira). */
export function paginate<T>(list: T[], pagina: number, size = PAGE_SIZE) {
  const pages = Math.max(1, Math.ceil(list.length / size));
  const page = Math.min(Math.max(1, pagina), pages);
  const start = (page - 1) * size;
  return { items: list.slice(start, start + size), page, pages, start };
}

/**
 * Sugestões do autocomplete: os mesmos critérios da listagem (categoria e filtros ativos)
 * com o texto que está sendo digitado, ordenadas pela relevância do nome.
 */
export function suggestProducts(products: Product[], s: CatalogState, text: string, max = 6) {
  const q = fold(text.trim());
  if (!q) return [];
  const tokens = searchTokens(q);
  const state = { ...s, q: text };
  const rank = (p: Product) => {
    const name = fold(p.name);
    const brand = fold(p.brand);
    if (name.startsWith(q) || brand.startsWith(q)) return 0;
    const words = `${brand} ${name}`.split(/\s+/);
    if (tokens.every((t) => words.some((w) => w.startsWith(t)))) return 1;
    return name.includes(q) ? 2 : 3;
  };
  return products
    .filter((p) => matches(p, state))
    .map((p) => ({ p, r: rank(p) + (p.inStock ? 0 : 0.5) }))
    .sort((a, b) => a.r - b.r || a.p.order - b.p.order)
    .slice(0, max)
    .map((x) => x.p);
}
