import { cacheLife, cacheTag } from "next/cache";
import { parseCsv } from "./csv";
import { rowsToCatalog } from "./rows";
import type { Catalog } from "./types";

/**
 * Catálogo da loja, lido do Google Sheets.
 *
 * CATALOG_SHEET_URL (no .env / na hospedagem) = link normal da planilha, compartilhada como
 * "Qualquer pessoa com o link: leitor". O site lê três abas, pelo nome:
 *   Produtos · Categorias · Estoque   (ver lib/catalog/rows.ts)
 * Categorias e Estoque são opcionais: sem elas, vale o que estiver na aba Produtos.
 *
 * Também aceita um link "Publicar na Web" em CSV (uma aba só).
 * Sem a variável, o catálogo fica vazio.
 *
 * A planilha é lida no servidor e guardada em cache: uma alteração aparece no site em alguns minutos.
 */
export const SHEET_TABS = {
  products: "Produtos",
  categories: "Categorias",
  stock: "Estoque",
  /** aceita "Promocoes" ou "Promoções" */
  promotions: ["Promocoes", "Promoções"],
} as const;

export async function getCatalog(): Promise<Catalog> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");

  const url = process.env.CATALOG_SHEET_URL?.trim().replace(/^["']|["']$/g, "");
  if (!url) return rowsToCatalog([]);

  const id = url.match(/\/spreadsheets\/d\/([\w-]+)/)?.[1];
  // link publicado em CSV (ou link sem ID de planilha): uma aba só
  if (!id || /output=csv|format=csv/.test(url) || url.includes("/d/e/")) {
    return rowsToCatalog(parseCsv(await download(url)));
  }

  const [products, categories, stock, promotions] = await Promise.all([
    readTab(id, SHEET_TABS.products),
    readTab(id, SHEET_TABS.categories).catch(() => null),
    readTab(id, SHEET_TABS.stock).catch(() => null),
    readFirstTab(id, SHEET_TABS.promotions, (rows) =>
      isTab(rows, ["id_produto"], ["preco", "quantidade"]),
    ),
  ]);

  return rowsToCatalog(products, {
    categories: isTab(categories, ["nome"], ["preco"]) ? categories : null,
    stock: isTab(stock, ["quantidade"], ["preco"]) ? stock : null,
    promotions,
  });
}

/** Uma aba da planilha, pelo nome, como linhas (cabeçalho = primeira linha). */
async function readTab(id: string, sheet: string) {
  const url =
    `https://docs.google.com/spreadsheets/d/${id}/gviz/tq?tqx=out:csv&headers=1` +
    `&sheet=${encodeURIComponent(sheet)}`;
  return parseCsv(await download(url));
}

/** Tenta cada nome de aba e fica com a primeira que for a aba certa. */
async function readFirstTab(
  id: string,
  names: readonly string[],
  check: (rows: Record<string, string>[]) => boolean,
) {
  for (const name of names) {
    const rows = await readTab(id, name).catch(() => null);
    if (rows && check(rows)) return rows;
  }
  return null;
}

async function download(url: string) {
  const res = await fetch(url);
  if (!res.ok)
    throw new Error(
      `Não foi possível ler a planilha do catálogo (HTTP ${res.status}).`,
    );
  const text = await res.text();
  if (text.trimStart().startsWith("<")) {
    throw new Error(
      "A planilha do catálogo não está pública. Compartilhe como 'Qualquer pessoa com o link'.",
    );
  }
  return text;
}

/**
 * Confere se a aba lida é mesmo a esperada: quando o nome não existe,
 * o Google devolve a primeira aba (Produtos) no lugar.
 */
function isTab(
  rows: Record<string, string>[] | null,
  need: string[],
  mustNotHave: string[],
) {
  const keys = new Set(
    Object.keys(rows?.[0] ?? {}).map((k) => ALIAS_HINT[k] ?? k),
  );
  return (
    !!rows?.length &&
    need.every((k) => keys.has(k)) &&
    mustNotHave.every((k) => !keys.has(k))
  );
}
const ALIAS_HINT: Record<string, string> = {
  nome_da_categoria: "nome",
  qtd: "quantidade",
  preco_r: "preco",
};
