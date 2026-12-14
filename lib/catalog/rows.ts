import { normalizeKey } from "./csv";
import type { Catalog, CatalogCategory, Product } from "./types";

/**
 * A planilha tem 3 abas, ligadas pelos IDs (maiúsculas, acentos e "(observações)" nos cabeçalhos não importam):
 *
 * Produtos
 * | ID | Nome | Marca | ID Categoria | Preço (R$) | Imagem 1 (URL Cloudinary) | Imagem 2 (URL Cloudinary) | Descrição | Ativo | Destaque |
 *   - Imagem 1: foto do card. Imagem 2: aparece ao passar o mouse. Só uma preenchida: ela vira a foto do card.
 *   - Ativo FALSE: o produto não aparece.
 *   - Destaque TRUE: selo "Destaque" e vem primeiro na ordem "Destaques".
 *   - Opcionais: Tamanho, Preço promocional, Opções (sabores separados por ";"), Tipo opção, Objetivo.
 *
 * Categorias
 * | ID | Nome da categoria | Descrição | Ativa | Ordem de exibição | Imagem (opcional) |
 *   - Ativa FALSE: a categoria e os produtos dela saem do site.
 *   - Imagem: URL da foto (Cloudinary ou Drive), usada nos cards de categoria da home e do catálogo.
 *
 * Promocoes
 * | ID Promoção | ID Produto | Preço promocional (R$) | Desconto (%) | Data início | Data fim | Ativa | Descrição |
 *   - Vale só com Ativa TRUE e com a data de hoje (horário de Brasília) entre o início e o fim, os dois dias inclusive.
 *     Data vazia = sem limite daquele lado.
 *   - Preço promocional tem prioridade; sem ele, usa o Desconto (%) sobre o preço da aba Produtos.
 *   - Só vale se ficar abaixo do preço normal. Duas promoções valendo para o mesmo produto: fica a mais barata.
 *
 * Estoque
 * | ID Produto | Quantidade | Estoque mínimo | Status (calculado) |
 *   - Quantidade 0 (ou status "Esgotado"): "Esgotado".
 *   - Quantidade no mínimo ou abaixo: "Últimas unidades". Ninguém pede mais do que tem.
 *   - Produto sem linha no Estoque: aparece como disponível.
 *
 * Também funciona com uma aba só (coluna "Categoria" com o nome escrito).
 */

/** apelidos aceitos para os cabeçalhos */
const ALIASES: Record<string, string> = {
  produto: "nome",
  nome_do_produto: "nome",
  nome_da_categoria: "nome",
  categoria_nome: "nome",
  preco_de: "preco",
  valor: "preco",
  preco_por: "preco_promocional",
  promocao: "preco_promocional",
  promo: "preco_promocional",
  sabores: "opcoes",
  variacoes: "opcoes",
  objetivos: "objetivo",
  selo: "destaque",
  tag: "destaque",
  foto: "imagem",
  imagem_url: "imagem",
  url_imagem: "imagem",
  descricao_curta: "descricao",
  peso: "tamanho",
  disponivel: "estoque",
  codigo: "id",
  sku: "id",
  ativa: "ativo",
  ordem_de_exibicao: "ordem",
  ordem_exibicao: "ordem",
  categoria_id: "id_categoria",
  produto_id: "id_produto",
  qtd: "quantidade",
  quantidade_em_estoque: "quantidade",
  minimo: "estoque_minimo",
};

const pick = (row: Record<string, string>, key: string) =>
  (row[key] ?? "").trim();

function canonical(row: Record<string, string>) {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(row)) {
    const key = normalizeKey(k);
    out[ALIASES[key] ?? key] = v;
  }
  return out;
}

/** "R$ 1.299,90" / "1299.9" / "129,9" -> 1299.9 */
export function parsePrice(value: string): number | null {
  const clean = value.replace(/[^\d,.-]/g, "");
  if (!clean) return null;
  const normalized = clean.includes(",")
    ? clean.replace(/\./g, "").replace(",", ".")
    : clean;
  const n = Number(normalized);
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : null;
}

/** "15" / "15,0" -> 15; vazio ou texto -> null */
function parseCount(value: string): number | null {
  const v = value.trim().replace(",", ".");
  if (!v) return null;
  const n = Number(v);
  return Number.isFinite(n) ? Math.max(0, Math.floor(n)) : null;
}

const NO = [
  "nao",
  "n",
  "false",
  "falso",
  "esgotado",
  "inativo",
  "inativa",
  "off",
  "0",
];
const YES = [
  "sim",
  "s",
  "true",
  "verdadeiro",
  "ativo",
  "ativa",
  "on",
  "1",
  "x",
];

/** vazio = sim; "não", "FALSE", "inativo"… = não; número: maior que zero = sim */
function parseYes(value: string) {
  const v = normalizeKey(value);
  if (!v) return true;
  if (/^\d+$/.test(v)) return Number(v) > 0;
  return !NO.includes(v);
}

/**
 * Coluna "destaque": TRUE/sim vira o selo "Destaque"; FALSE/vazio, sem selo;
 * texto ("Mais vendido", "Novo") vira o próprio selo.
 */
function parseBadge(value: string): string | null {
  const v = normalizeKey(value);
  if (!v || NO.includes(v)) return null;
  if (YES.includes(v)) return "Destaque";
  return value.trim();
}

const parseList = (value: string) =>
  value
    .split(/[;|\n]/)
    .map((s) => s.trim())
    .filter(Boolean);

export const slugify = (value: string) =>
  normalizeKey(value).replace(/_/g, "-");

/**
 * Links de foto do Google Drive ("…/file/d/ID/view") viram link direto de imagem.
 * A foto precisa estar compartilhada como "Qualquer pessoa com o link".
 */
export function imageUrl(value: string): string | null {
  const v = value.trim();
  if (!v) return null;
  const drive = v.match(
    /drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]+)/,
  );
  if (drive) return `https://lh3.googleusercontent.com/d/${drive[1]}`;
  return v;
}

/**
 * Mesmo nome escrito de jeitos diferentes ("Growth", " growth", "GROWTH") vira um só,
 * usando a primeira forma que aparece na planilha.
 */
function unifier() {
  const first = new Map<string, string>();
  return (value: string) => {
    const v = value.trim().replace(/\s+/g, " ");
    if (!v) return v;
    const key = slugify(v);
    if (!first.has(key)) first.set(key, v);
    return first.get(key)!;
  };
}

/** "Imagem 1" (ou "Imagem") é a foto do card; "Imagem 2" aparece ao passar o mouse */
function productImages(row: Record<string, string>) {
  const [image = null, hoverImage = null] = [
    pick(row, "imagem_1") || pick(row, "imagem"),
    pick(row, "imagem_2"),
  ]
    .map(imageUrl)
    .filter((url): url is string => url !== null);
  return { image, hoverImage };
}

/** IDs comparados sem espaços e sem diferença de maiúsculas ("12", " 12 ", "12.0" do Sheets) */
const idKey = (value: string) => normalizeKey(value.replace(/\.0+$/, ""));

type CategoryInfo = {
  name: string;
  description: string;
  active: boolean;
  order: number;
  image: string | null;
};
type StockInfo = {
  qty: number | null;
  min: number | null;
  soldOut: boolean | null;
  low: boolean;
};

/** aba Categorias -> mapa por ID */
function readCategories(rows: Record<string, string>[]) {
  const byId = new Map<string, CategoryInfo>();
  rows.map(canonical).forEach((row, i) => {
    const id = idKey(pick(row, "id"));
    const name = pick(row, "nome");
    if (!id || !name) return;
    byId.set(id, {
      name,
      description: pick(row, "descricao"),
      active: parseYes(pick(row, "ativo")),
      order: parseCount(pick(row, "ordem")) ?? 1000 + i,
      image: imageUrl(pick(row, "imagem")),
    });
  });
  return byId;
}

/** aba Estoque -> mapa por ID do produto */
function readStock(rows: Record<string, string>[]) {
  const byId = new Map<string, StockInfo>();
  for (const row of rows.map(canonical)) {
    const id = idKey(pick(row, "id_produto") || pick(row, "id"));
    if (!id) continue;
    const qty = parseCount(pick(row, "quantidade"));
    const min = parseCount(pick(row, "estoque_minimo"));
    const status = normalizeKey(pick(row, "status"));
    byId.set(id, {
      qty,
      min,
      soldOut: status
        ? /esgotad|indisponivel|sem_estoque|zerad/.test(status)
        : null,
      low: /baixo|ultimas|critico|repor/.test(status),
    });
  }
  return byId;
}

type Promotion = {
  price: number | null;
  percent: number | null;
  note: string;
  ends: string | null;
};

/** "15%" / "15" / "15,5" / "0,15" -> porcentagem (0 a 100, sem incluir os extremos) */
function parsePercent(value: string): number | null {
  const v = value.replace("%", "").replace(",", ".").trim();
  if (!v) return null;
  let n = Number(v);
  if (!Number.isFinite(n)) return null;
  if (n > 0 && n < 1 && !value.includes("%")) n *= 100; // 0,15 = 15%
  return n > 0 && n < 100 ? n : null;
}

/** "2026-12-31" / "31/12/2026" / "31/12/26" / "Date(2026,11,31)" -> "2026-12-31" */
export function parseDate(value: string): string | null {
  const v = value.trim();
  if (!v) return null;
  const pad = (n: number | string) => String(n).padStart(2, "0");
  let m = v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return `${m[1]}-${pad(m[2])}-${pad(m[3])}`;
  m = v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
  if (m)
    return `${m[3].length === 2 ? "20" + m[3] : m[3]}-${pad(m[2])}-${pad(m[1])}`;
  m = v.match(/^Date\((\d{4}),(\d{1,2}),(\d{1,2})/); // formato do Google com mês começando em 0
  if (m) return `${m[1]}-${pad(Number(m[2]) + 1)}-${pad(m[3])}`;
  return null;
}

/** hoje em Brasília, "AAAA-MM-DD" */
export function todayInBrazil(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/** aba Promocoes -> promoções valendo hoje, por ID do produto */
function readPromotions(rows: Record<string, string>[], today: string) {
  const byId = new Map<string, Promotion[]>();
  for (const row of rows.map(canonical)) {
    const id = idKey(pick(row, "id_produto"));
    if (!id) continue;
    // "Ativa" vazia não conta como ligada: promoção precisa ser marcada
    if (!pick(row, "ativo") || !parseYes(pick(row, "ativo"))) continue;
    const start = parseDate(pick(row, "data_inicio"));
    const end = parseDate(pick(row, "data_fim"));
    if ((start && today < start) || (end && today > end)) continue;
    const price = parsePrice(pick(row, "preco_promocional"));
    const percent = parsePercent(pick(row, "desconto"));
    if (price === null && percent === null) continue;
    const list = byId.get(id) ?? [];
    list.push({ price, percent, note: pick(row, "descricao"), ends: end });
    byId.set(id, list);
  }
  return byId;
}

/** melhor promoção que vale para o produto (a mais barata, abaixo do preço normal) */
function bestPromotion(price: number, promos: Promotion[] | undefined) {
  let best: { price: number; note: string; ends: string | null } | null = null;
  for (const p of promos ?? []) {
    const value =
      p.price ??
      (p.percent !== null
        ? Math.round(price * (1 - p.percent / 100) * 100) / 100
        : null);
    if (value === null || value <= 0 || value >= price) continue;
    if (!best || value < best.price)
      best = { price: value, note: p.note, ends: p.ends };
  }
  return best;
}

/**
 * TEMPORÁRIO: true mostra no catálogo todas as categorias ativas da aba Categorias,
 * mesmo sem produto cadastrado (só para ver como fica). Volte para false depois.
 */
export const SHOW_EMPTY_CATEGORIES = true;

export type SheetTables = {
  /** aba Promocoes (opcional) */
  promotions?: Record<string, string>[] | null;
  /** "hoje" para decidir quais promoções valem (padrão: hoje em Brasília) */
  today?: string;
  /** aba Categorias (opcional) */
  categories?: Record<string, string>[] | null;
  /** aba Estoque (opcional) */
  stock?: Record<string, string>[] | null;
};

/** Abas da planilha -> produtos + listas de filtros (categorias, marcas, objetivos). */
export function rowsToCatalog(
  productRows: Record<string, string>[],
  tables: SheetTables = {},
): Catalog {
  const categoryById = tables.categories
    ? readCategories(tables.categories)
    : null;
  const stockById = tables.stock ? readStock(tables.stock) : null;
  const promotionsById = tables.promotions
    ? readPromotions(tables.promotions, tables.today ?? todayInBrazil())
    : null;

  const products: Product[] = [];
  const seen = new Set<string>();
  const sameBrand = unifier();
  const sameCategory = unifier();
  const sameGoal = unifier();
  /** dados da categoria (descrição e ordem) pelo nome já unificado */
  const categoryMeta = new Map<
    string,
    { description: string; order: number; image: string | null }
  >();

  productRows.map(canonical).forEach((row, i) => {
    const rawId = pick(row, "id");
    const name = pick(row, "nome");
    const price = parsePrice(pick(row, "preco"));
    // sem nome ou sem preço, ou marcado como inativo: fica fora do site
    if (!name || price === null || !parseYes(pick(row, "ativo"))) return;

    // categoria: pelo "ID Categoria" (aba Categorias) ou pelo nome escrito na coluna "Categoria"
    let category = "";
    const categoryId = pick(row, "id_categoria");
    if (categoryById && categoryId) {
      const info = categoryById.get(idKey(categoryId));
      if (info && !info.active) return; // categoria desativada: produtos dela saem do site
      if (info) {
        category = sameCategory(info.name);
        if (!categoryMeta.has(category))
          categoryMeta.set(category, {
            description: info.description,
            order: info.order,
            image: info.image,
          });
      }
    }
    if (!category) category = sameCategory(pick(row, "categoria")) || "Outros";

    // estoque: aba Estoque pelo ID; sem aba, a coluna "Estoque" da própria linha (sim/não ou quantidade)
    const stockInfo = stockById?.get(idKey(rawId));
    let stock: number | null = null;
    let inStock = true;
    let lowStock = false;
    if (stockInfo) {
      stock = stockInfo.qty;
      inStock = stock !== null ? stock > 0 : stockInfo.soldOut !== true;
      if (stockInfo.soldOut === true) inStock = false;
      lowStock =
        inStock &&
        (stockInfo.low ||
          (stock !== null &&
            stockInfo.min !== null &&
            stockInfo.min > 0 &&
            stock <= stockInfo.min));
    } else {
      const own = pick(row, "estoque");
      inStock = parseYes(own);
      const n = /^\d+$/.test(own) ? Number(own) : null;
      if (n !== null) stock = n;
    }

    const size = pick(row, "tamanho");
    let id = slugify(rawId || `${name} ${size}`);
    while (seen.has(id)) id += "-2";
    seen.add(id);

    // promoção: aba Promocoes (com datas) ou, sem ela, a coluna "Preço promocional" da própria linha
    const sheetPromo = parsePrice(pick(row, "preco_promocional"));
    const promo = promotionsById
      ? bestPromotion(price, promotionsById.get(idKey(rawId)))
      : sheetPromo !== null && sheetPromo < price
        ? { price: sheetPromo, note: "", ends: null }
        : null;
    const badge = parseBadge(pick(row, "destaque"));
    products.push({
      id,
      name,
      brand: sameBrand(pick(row, "marca")),
      category,
      categorySlug: slugify(category),
      description: pick(row, "descricao"),
      size,
      price,
      promoPrice: promo?.price ?? null,
      promoNote: promo?.note || null,
      promoEnds: promo?.ends ?? null,
      options: parseList(pick(row, "opcoes")),
      optionLabel: pick(row, "tipo_opcao") || "Sabor",
      goals: parseList(pick(row, "objetivo")).map(sameGoal),
      badge,
      featured: badge !== null,
      inStock,
      stock,
      lowStock,
      ...productImages(row),
      order: i,
    });
  });

  // TEMPORÁRIO (prévia): mostra também as categorias ativas da aba Categorias sem nenhum produto
  const emptyCategories: { name: string; count: number }[] = [];
  if (SHOW_EMPTY_CATEGORIES)
    for (const info of categoryById?.values() ?? []) {
      if (!info.active) continue;
      const name = sameCategory(info.name);
      if (!categoryMeta.has(name))
        categoryMeta.set(name, {
          description: info.description,
          order: info.order,
          image: info.image,
        });
      if (!products.some((p) => p.category === name))
        emptyCategories.push({ name, count: 0 });
    }

  // categorias: na "Ordem de exibição" da aba Categorias (ou na ordem em que aparecem nos produtos);
  // só as que têm produto no site (a não ser com SHOW_EMPTY_CATEGORIES)
  const categories: CatalogCategory[] = [
    ...countBy(products, (p) => [p.category]),
    ...emptyCategories,
  ]
    .map(({ name, count }, i) => ({
      name,
      count,
      slug: slugify(name),
      description: categoryMeta.get(name)?.description ?? "",
      order: categoryMeta.get(name)?.order ?? 10_000 + i,
      image: categoryMeta.get(name)?.image ?? null,
    }))
    .sort((a, b) => a.order - b.order)
    .map(({ name, count, slug, description, image }) => ({
      name,
      count,
      slug,
      description,
      image,
    }));

  const categoryImages: Record<string, string> = {};
  for (const info of categoryById?.values() ?? [])
    if (info.active && info.image)
      categoryImages[slugify(info.name)] = info.image;

  const sheetCategories = [...(categoryById?.values() ?? [])]
    .filter((info) => info.active && info.image)
    .sort((a, b) => a.order - b.order)
    .map((info) => ({
      slug: slugify(info.name),
      name: info.name,
      image: info.image as string,
    }));

  return {
    products,
    categories,
    categoryImages,
    sheetCategories,
    brands: countBy(products, (p) => (p.brand ? [p.brand] : [])).sort((a, b) =>
      a.name.localeCompare(b.name, "pt-BR"),
    ),
    goals: countBy(products, (p) => p.goals).sort((a, b) => b.count - a.count),
  };
}

/** conta itens na ordem em que aparecem na planilha */
function countBy(products: Product[], keys: (p: Product) => string[]) {
  const map = new Map<string, number>();
  for (const p of products)
    for (const k of keys(p)) map.set(k, (map.get(k) ?? 0) + 1);
  return [...map].map(([name, count]) => ({ name, count }));
}
