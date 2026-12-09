"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { whatsappLink, discount, finalPrice } from "@/lib/catalog/format";
import { slugify } from "@/lib/catalog/rows";
import type { Catalog, Product } from "@/lib/catalog/types";
import { cx } from "@/lib/cx";
import { useScrollLock } from "../CartProvider";
import { ProductCard } from "../ProductCard/ProductCard";
import { ProductSheet } from "../ProductSheet/ProductSheet";
import styles from "./CatalogBrowser.module.css";

/**
 * Vitrine do catálogo: busca, categorias, filtros e ordenação.
 * Tudo fica na URL (?q=&categoria=&marca=&objetivo=&ordem=&promo=1&disponivel=1&produto=),
 * então dá para mandar o link de uma busca ou de um produto para alguém.
 */

const SORTS = [
  { value: "destaques", label: "Destaques" },
  { value: "menor-preco", label: "Menor preço" },
  { value: "maior-preco", label: "Maior preço" },
  { value: "desconto", label: "Maior desconto" },
  { value: "a-z", label: "Nome (A–Z)" },
] as const;
type Sort = (typeof SORTS)[number]["value"];

type Filters = {
  q: string;
  categoria: string;
  marcas: string[];
  objetivo: string;
  ordem: Sort;
  promo: boolean;
  disponivel: boolean;
  produto: string;
};

function readFilters(sp: URLSearchParams): Filters {
  const ordem = sp.get("ordem");
  return {
    q: sp.get("q") ?? "",
    categoria: sp.get("categoria") ?? "",
    marcas: (sp.get("marca") ?? "").split(",").filter(Boolean),
    objetivo: sp.get("objetivo") ?? "",
    ordem: SORTS.some((s) => s.value === ordem) ? (ordem as Sort) : "destaques",
    promo: sp.get("promo") === "1",
    disponivel: sp.get("disponivel") === "1",
    produto: sp.get("produto") ?? "",
  };
}

function toQuery(f: Filters) {
  const sp = new URLSearchParams();
  if (f.q.trim()) sp.set("q", f.q.trim());
  if (f.categoria) sp.set("categoria", f.categoria);
  if (f.marcas.length) sp.set("marca", f.marcas.join(","));
  if (f.objetivo) sp.set("objetivo", f.objetivo);
  if (f.ordem !== "destaques") sp.set("ordem", f.ordem);
  if (f.promo) sp.set("promo", "1");
  if (f.disponivel) sp.set("disponivel", "1");
  if (f.produto) sp.set("produto", f.produto);
  const s = sp.toString();
  return s ? `?${s}` : "";
}

const fold = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** texto onde a busca procura */
const haystack = (p: Product) =>
  fold(
    [
      p.name,
      p.brand,
      p.category,
      p.size,
      p.description,
      p.badge,
      ...p.options,
      ...p.goals,
    ].join(" "),
  );

type Dimension = "categoria" | "marcas" | "objetivo" | "busca" | "extras";

function matches(p: Product, f: Filters, skip?: Dimension) {
  if (skip !== "busca" && f.q.trim()) {
    const h = haystack(p);
    if (
      !fold(f.q)
        .split(/\s+/)
        .filter(Boolean)
        .every((t) => h.includes(t))
    )
      return false;
  }
  if (skip !== "categoria" && f.categoria && p.categorySlug !== f.categoria)
    return false;
  if (
    skip !== "marcas" &&
    f.marcas.length &&
    !f.marcas.includes(slugify(p.brand))
  )
    return false;
  if (
    skip !== "objetivo" &&
    f.objetivo &&
    !p.goals.some((g) => slugify(g) === f.objetivo)
  )
    return false;
  if (skip !== "extras") {
    if (f.promo && !p.promoPrice) return false;
    if (f.disponivel && !p.inStock) return false;
  }
  return true;
}

function sortProducts(list: Product[], ordem: Sort) {
  const out = [...list];
  const byOrder = (a: Product, b: Product) => a.order - b.order;
  switch (ordem) {
    case "menor-preco":
      out.sort((a, b) => finalPrice(a) - finalPrice(b) || byOrder(a, b));
      break;
    case "maior-preco":
      out.sort((a, b) => finalPrice(b) - finalPrice(a) || byOrder(a, b));
      break;
    case "desconto":
      out.sort((a, b) => discount(b) - discount(a) || byOrder(a, b));
      break;
    case "a-z":
      out.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
      break;
    default:
      // "Destaque" na planilha vem primeiro, depois a ordem das linhas
      out.sort(
        (a, b) => Number(b.featured) - Number(a.featured) || byOrder(a, b),
      );
  }
  // esgotados sempre por último
  return out.sort((a, b) => Number(b.inStock) - Number(a.inStock));
}

/** Lê os filtros da URL (precisa ficar dentro de <Suspense>). */
export function CatalogBrowserFromUrl({ catalog }: { catalog: Catalog }) {
  const sp = useSearchParams();
  return <CatalogBrowser catalog={catalog} searchParams={sp} />;
}

const NO_PARAMS = new URLSearchParams();

/** Versão sem filtros para o HTML inicial (fallback do <Suspense>): todos os produtos já aparecem. */
export function CatalogBrowserStatic({ catalog }: { catalog: Catalog }) {
  return <CatalogBrowser catalog={catalog} searchParams={NO_PARAMS} />;
}

export function CatalogBrowser({
  catalog,
  searchParams,
}: {
  catalog: Catalog;
  searchParams: URLSearchParams;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const filters = useMemo(() => {
    const f = readFilters(searchParams);
    // categoria que não existe mais na planilha (ex.: link antigo da home): mostra tudo
    if (f.categoria && !catalog.categories.some((c) => c.slug === f.categoria))
      f.categoria = "";
    return f;
  }, [searchParams, catalog.categories]);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);

  // sempre parte da URL atual (evita gravar filtros antigos quando a busca dispara com atraso)
  const update = (patch: Partial<Filters>) => {
    const current = readFilters(new URLSearchParams(window.location.search));
    router.replace(`${pathname}${toQuery({ ...current, ...patch })}`, {
      scroll: false,
    });
  };

  // texto digitado; se a URL mudar por fora (voltar, link de categoria), o campo acompanha a URL
  const [draft, setDraft] = useState({ text: filters.q, base: filters.q });
  const query =
    draft.base === filters.q || draft.text.trim() === filters.q
      ? draft.text
      : filters.q;
  const setQuery = (text: string) => setDraft({ text, base: filters.q });

  // busca com um pequeno atraso enquanto digita
  useEffect(() => {
    if (query.trim() === filters.q) return;
    const t = setTimeout(() => {
      const current = readFilters(new URLSearchParams(window.location.search));
      router.replace(`${pathname}${toQuery({ ...current, q: query })}`, {
        scroll: false,
      });
    }, 250);
    return () => clearTimeout(t);
  }, [query, filters.q, pathname, router]);

  const { products } = catalog;
  const results = useMemo(
    () =>
      sortProducts(
        products.filter((p) => matches(p, filters)),
        filters.ordem,
      ),
    [products, filters],
  );

  // contagens de cada filtro considerando os outros filtros já escolhidos
  const facets = useMemo(() => {
    const count = (skip: Dimension, keys: (p: Product) => string[]) => {
      const map = new Map<string, number>();
      for (const p of products)
        if (matches(p, filters, skip))
          for (const k of keys(p)) map.set(k, (map.get(k) ?? 0) + 1);
      return map;
    };
    return {
      categories: count("categoria", (p) => [p.categorySlug]),
      brands: count("marcas", (p) => (p.brand ? [slugify(p.brand)] : [])),
      goals: count("objetivo", (p) => p.goals.map(slugify)),
      inCategory: products.filter((p) => matches(p, filters, "categoria"))
        .length,
      promo: products.filter(
        (p) => p.promoPrice && matches(p, { ...filters, promo: false }),
      ).length,
    };
  }, [products, filters]);

  const openProduct = useMemo(
    () => products.find((p) => p.id === filters.produto) ?? null,
    [products, filters.produto],
  );

  const activePills = [
    filters.q.trim() && {
      label: `“${filters.q.trim()}”`,
      clear: () => (setQuery(""), update({ q: "" })),
    },
    filters.categoria && {
      label:
        catalog.categories.find((c) => c.slug === filters.categoria)?.name ??
        filters.categoria,
      clear: () => update({ categoria: "" }),
    },
    ...filters.marcas.map((m) => ({
      label: catalog.brands.find((b) => slugify(b.name) === m)?.name ?? m,
      clear: () => update({ marcas: filters.marcas.filter((x) => x !== m) }),
    })),
    filters.objetivo && {
      label:
        catalog.goals.find((g) => slugify(g.name) === filters.objetivo)?.name ??
        filters.objetivo,
      clear: () => update({ objetivo: "" }),
    },
    filters.promo && {
      label: "Em promoção",
      clear: () => update({ promo: false }),
    },
    filters.disponivel && {
      label: "Disponíveis",
      clear: () => update({ disponivel: false }),
    },
  ].filter(Boolean) as { label: string; clear: () => void }[];

  const currentCategory = catalog.categories.find(
    (c) => c.slug === filters.categoria,
  );

  const clearAll = () => {
    setQuery("");
    router.replace(
      `${pathname}${toQuery({ ...readFilters(new URLSearchParams()), ordem: filters.ordem })}`,
      {
        scroll: false,
      },
    );
  };

  // ao trocar de categoria, volta para o topo da vitrine (se ela já passou)
  const pickCategory = (slug: string) => {
    update({ categoria: slug === filters.categoria ? "" : slug });
    const top = topRef.current;
    if (top && top.getBoundingClientRect().top < 0)
      top.scrollIntoView({ behavior: "smooth" });
  };

  const panel = (
    <FilterPanel
      catalog={catalog}
      filters={filters}
      facets={facets}
      update={update}
      onClear={activePills.length ? clearAll : undefined}
    />
  );

  return (
    <section className={styles.browser} id="produtos" aria-label="Produtos">
      <div ref={topRef} className={styles.anchor} />

      <div className={styles.bar}>
        <div className={styles.barInner}>
          <label className={styles.search}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <span className="sr-only">Buscar produtos</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar whey, creatina, sabor, marca…"
              enterKeyHint="search"
              autoComplete="off"
            />
            {query && (
              <button
                type="button"
                onClick={() => (setQuery(""), update({ q: "" }))}
                aria-label="Limpar busca"
              >
                ×
              </button>
            )}
          </label>

          <div className={styles.barEnd}>
            <button
              type="button"
              className={styles.filtersBtn}
              onClick={() => setFiltersOpen(true)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 6h16M7 12h10M10 18h4" />
              </svg>
              Filtros
              {activePills.length > 0 && <span>{activePills.length}</span>}
            </button>
            <label className={styles.sort}>
              <span className="sr-only">Ordenar por</span>
              <select
                value={filters.ordem}
                onChange={(e) => update({ ordem: e.target.value as Sort })}
              >
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <nav
          className={styles.chips}
          aria-label="Categorias"
          data-lenis-prevent
        >
          <button
            type="button"
            className={cx(styles.chip, !filters.categoria && styles.chipOn)}
            aria-pressed={!filters.categoria}
            onClick={() => pickCategory("")}
          >
            Tudo <span>{facets.inCategory}</span>
          </button>
          {catalog.categories.map((c) => {
            const n = facets.categories.get(c.slug) ?? 0;
            const on = filters.categoria === c.slug;
            return (
              <button
                key={c.slug}
                type="button"
                className={cx(
                  styles.chip,
                  on && styles.chipOn,
                  !n && !on && styles.chipEmpty,
                )}
                aria-pressed={on}
                onClick={() => pickCategory(c.slug)}
              >
                {c.name} <span>{n}</span>
              </button>
            );
          })}
          {facets.promo > 0 && (
            <button
              type="button"
              className={cx(
                styles.chip,
                styles.chipPromo,
                filters.promo && styles.chipOn,
              )}
              aria-pressed={filters.promo}
              onClick={() => update({ promo: !filters.promo })}
            >
              % Ofertas <span>{facets.promo}</span>
            </button>
          )}
        </nav>
      </div>

      <div className={styles.layout}>
        <aside className={styles.side} aria-label="Filtros">
          {panel}
        </aside>

        <div className={styles.results}>
          {currentCategory?.description && (
            <div className={styles.catIntro}>
              <h2>{currentCategory.name}</h2>
              <p>{currentCategory.description}</p>
            </div>
          )}

          <div className={styles.resultsHead}>
            <p className={styles.count} aria-live="polite">
              <strong>{results.length}</strong>{" "}
              {results.length === 1 ? "produto" : "produtos"}
            </p>
            {activePills.length > 0 && (
              <ul className={styles.pills}>
                {activePills.map((pill) => (
                  <li key={pill.label}>
                    <button
                      type="button"
                      onClick={pill.clear}
                      aria-label={`Tirar filtro ${pill.label}`}
                    >
                      {pill.label} <span aria-hidden="true">×</span>
                    </button>
                  </li>
                ))}
                {activePills.length > 1 && (
                  <li>
                    <button
                      type="button"
                      className={styles.clearAll}
                      onClick={clearAll}
                    >
                      Limpar tudo
                    </button>
                  </li>
                )}
              </ul>
            )}
          </div>

          {results.length > 0 ? (
            <ul className={styles.grid}>
              {results.map((p, i) => (
                <li key={p.id}>
                  <ProductCard
                    product={p}
                    onOpen={(prod) => update({ produto: prod.id })}
                    priority={i < 4}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <div className={styles.empty}>
              <p className={styles.emptyTitle}>Nada encontrado</p>
              <p>
                {filters.q.trim()
                  ? `Não achamos “${filters.q.trim()}” com esses filtros. Tente outra palavra ou chame a gente: a loja tem mais coisa do que cabe no site.`
                  : "Nenhum produto com essa combinação de filtros."}
              </p>
              <div className={styles.emptyActions}>
                <button type="button" onClick={clearAll}>
                  Limpar filtros
                </button>
                <a
                  href={whatsappLink(
                    filters.q.trim()
                      ? `Olá! Vocês têm ${filters.q.trim()}? Não achei no catálogo do site.`
                      : "Olá! Estou procurando um produto que não achei no catálogo do site.",
                  )}
                  target="_blank"
                  rel="noopener"
                >
                  Perguntar no WhatsApp ↗
                </a>
              </div>
            </div>
          )}
        </div>
      </div>

      <MobileFilters
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        total={results.length}
      >
        {panel}
      </MobileFilters>

      <ProductSheet
        product={openProduct}
        onClose={() => update({ produto: "" })}
      />
    </section>
  );
}

/* ---------- painel de filtros (lateral no computador, gaveta no celular) ---------- */

function FilterPanel({
  catalog,
  filters,
  facets,
  update,
  onClear,
}: {
  catalog: Catalog;
  filters: Filters;
  facets: {
    brands: Map<string, number>;
    goals: Map<string, number>;
    promo: number;
  };
  update: (patch: Partial<Filters>) => void;
  onClear?: () => void;
}) {
  const toggleBrand = (slug: string) =>
    update({
      marcas: filters.marcas.includes(slug)
        ? filters.marcas.filter((m) => m !== slug)
        : [...filters.marcas, slug],
    });

  return (
    <div className={styles.panel}>
      {/* ordenação aparece aqui só no celular (no computador fica na barra) */}
      <div className={cx(styles.group, styles.mobileOnly)}>
        <h3>Ordenar por</h3>
        <div className={styles.sortList}>
          {SORTS.map((s) => (
            <button
              key={s.value}
              type="button"
              className={cx(
                styles.goal,
                filters.ordem === s.value && styles.goalOn,
              )}
              aria-pressed={filters.ordem === s.value}
              onClick={() => update({ ordem: s.value })}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {catalog.goals.length > 0 && (
        <div className={styles.group}>
          <h3>Objetivo</h3>
          <div className={styles.goalList}>
            {catalog.goals.map((g) => {
              const slug = slugify(g.name);
              const n = facets.goals.get(slug) ?? 0;
              const on = filters.objetivo === slug;
              return (
                <button
                  key={slug}
                  type="button"
                  className={cx(styles.goal, on && styles.goalOn)}
                  aria-pressed={on}
                  disabled={!n && !on}
                  onClick={() => update({ objetivo: on ? "" : slug })}
                >
                  {g.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {catalog.brands.length > 0 && (
        <div className={styles.group}>
          <h3>Marca</h3>
          <ul className={styles.checks}>
            {catalog.brands.map((b) => {
              const slug = slugify(b.name);
              const n = facets.brands.get(slug) ?? 0;
              const on = filters.marcas.includes(slug);
              return (
                <li key={slug}>
                  <label
                    className={cx(styles.check, !n && !on && styles.checkEmpty)}
                  >
                    <input
                      type="checkbox"
                      checked={on}
                      onChange={() => toggleBrand(slug)}
                    />
                    <span className={styles.box} aria-hidden="true" />
                    {b.name}
                    <em>{n}</em>
                  </label>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className={styles.group}>
        <h3>Mostrar</h3>
        <ul className={styles.checks}>
          <li>
            <label className={styles.check}>
              <input
                type="checkbox"
                checked={filters.promo}
                onChange={() => update({ promo: !filters.promo })}
              />
              <span className={styles.box} aria-hidden="true" />
              Só promoções
              <em>{facets.promo}</em>
            </label>
          </li>
          <li>
            <label className={styles.check}>
              <input
                type="checkbox"
                checked={filters.disponivel}
                onChange={() => update({ disponivel: !filters.disponivel })}
              />
              <span className={styles.box} aria-hidden="true" />
              Só disponíveis
            </label>
          </li>
        </ul>
      </div>

      {onClear && (
        <button type="button" className={styles.panelClear} onClick={onClear}>
          Limpar filtros
        </button>
      )}
    </div>
  );
}

function MobileFilters({
  open,
  onClose,
  total,
  children,
}: {
  open: boolean;
  onClose: () => void;
  total: number;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useScrollLock(open);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={styles.mobileFilters}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      aria-label="Filtros"
      data-lenis-prevent
    >
      <div className={styles.mobileHead}>
        <h2>Filtros</h2>
        <button type="button" onClick={onClose} aria-label="Fechar filtros">
          ×
        </button>
      </div>
      <div className={styles.mobileBody}>{children}</div>
      <div className={styles.mobileFoot}>
        <button type="button" onClick={onClose}>
          Ver {total} {total === 1 ? "produto" : "produtos"}
        </button>
      </div>
    </dialog>
  );
}
