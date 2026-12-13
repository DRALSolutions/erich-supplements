"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { whatsappLink } from "@/lib/catalog/format";
import type { Catalog } from "@/lib/catalog/types";
import { useScrollLock } from "../useScrollLock";
import { ProductCard } from "../ProductCard/ProductCard";
import { ProductSheet } from "../ProductSheet/ProductSheet";
import { ActiveFilters } from "./ActiveFilters";
import { CategoryNavigation } from "./CategoryNavigation";
import { FacetFilters } from "./FacetFilters";
import { ProductSearch } from "./ProductSearch";
import { Pagination } from "./Pagination";
import { ProductSort } from "./ProductSort";
import { useCatalog } from "./useCatalog";
import styles from "./CatalogBrowser.module.css";

/**
 * Vitrine do catálogo. Cada parte tem um papel:
 *   CategoryNavigation = navegação · ProductSearch = descoberta · FacetFilters = refinamento
 *   ProductSort = organização · ActiveFilters = feedback
 * Todas leem e mudam o mesmo estado (useCatalog, guardado na URL); filtragem, contagens
 * e ordenação ficam em lib/catalog/state.ts. Dá para mandar o link de uma busca ou de um produto.
 */

/** Lê o estado da URL (precisa ficar dentro de <Suspense>). */
export function CatalogBrowserFromUrl({ catalog }: { catalog: Catalog }) {
  const sp = useSearchParams();
  return <CatalogBrowser catalog={catalog} searchParams={sp} />;
}

const NO_PARAMS = new URLSearchParams();

/** Versão sem filtros para o HTML inicial (fallback do <Suspense>): todos os produtos já aparecem. */
export function CatalogBrowserStatic({ catalog }: { catalog: Catalog }) {
  return <CatalogBrowser catalog={catalog} searchParams={NO_PARAMS} />;
}

export function CatalogBrowser({ catalog, searchParams }: { catalog: Catalog; searchParams: URLSearchParams }) {
  const { state, set, query, setQuery, results, page, facets, clearSearch, clearRefinements, hasRefinements } = useCatalog(
    catalog,
    searchParams,
  );
  const [filtersOpen, setFiltersOpen] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);
  const { products } = catalog;

  const openProduct = useMemo(() => products.find((p) => p.id === state.produto) ?? null, [products, state.produto]);
  const currentCategory = catalog.categories.find((c) => c.slug === state.categoria);
  const refinementCount = state.marcas.length + Number(!!state.objetivo) + Number(state.promo) + Number(state.estoque);

  // ao trocar de categoria, volta para o topo da vitrine (se ela já passou)
  const pickCategory = (slug: string) => {
    set({ categoria: slug });
    const top = topRef.current;
    if (top && top.getBoundingClientRect().top < 0) top.scrollIntoView({ behavior: "smooth" });
  };

  // troca de página: vai para o topo da vitrine
  const goToPage = (pagina: number) => {
    set({ pagina });
    topRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const facetFilters = (
    <FacetFilters
      catalog={catalog}
      state={state}
      facets={facets}
      set={set}
      onClear={hasRefinements ? clearRefinements : undefined}
    />
  );

  return (
    <section className={styles.browser} id="produtos" aria-label="Produtos">
      <div ref={topRef} className={styles.anchor} />

      {/* barra presa no topo: categorias à esquerda; busca e ordenação no canto direito */}
      <div className={styles.bar}>
        <div className={styles.barInner}>
          <div className={styles.barSearch}>
            <ProductSearch
              products={products}
              state={state}
              value={query}
              onChange={setQuery}
              onClear={clearSearch}
              onOpenProduct={(id) => set({ produto: id })}
            />
          </div>
          <div className={styles.barEnd}>
            <button type="button" className={styles.filtersBtn} onClick={() => setFiltersOpen(true)}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 6h16M7 12h10M10 18h4" />
              </svg>
              Filtros
              {refinementCount > 0 && <span>{refinementCount}</span>}
            </button>
            <div className={styles.desktopOnly}>
              <ProductSort variant="select" value={state.ordem} onChange={(ordem) => set({ ordem })} />
            </div>
          </div>
        </div>
        <CategoryNavigation categories={catalog.categories} value={state.categoria} onChange={pickCategory} />
      </div>

      <div className={styles.layout}>
        <aside className={styles.side} aria-label="Filtros">
          <div className={styles.panel}>{facetFilters}</div>
        </aside>

        <div className={styles.results}>
          {/* cabeçalho no estilo da home: título grande condensado + contagem */}
          <header className={styles.resultsHead}>
            <h2 className={styles.resultsTitle}>
              {currentCategory?.name ?? "Todos os produtos"}
              <sup aria-hidden="true">{String(results.length).padStart(2, "0")}</sup>
            </h2>
            <div className={styles.resultsSide}>
              {currentCategory?.description && <p>{currentCategory.description}</p>}
              <p className={styles.count} aria-live="polite">
                <strong>{results.length}</strong> {results.length === 1 ? "produto" : "produtos"}
                {state.q.trim() && <> para “{state.q.trim()}”</>}
                {page.pages > 1 && (
                  <>
                    {" "}
                    · mostrando {page.start + 1}–{page.start + page.items.length}
                  </>
                )}
              </p>
            </div>
          </header>
          <ActiveFilters catalog={catalog} state={state} set={set} />

          {results.length > 0 ? (
            <>
              <ul className={styles.grid}>
                {page.items.map((p, i) => (
                  <li key={p.id}>
                    <ProductCard
                      product={p}
                      index={page.start + i + 1}
                      onOpen={(prod) => set({ produto: prod.id })}
                      priority={i < 4}
                    />
                  </li>
                ))}
              </ul>
              <Pagination page={page.page} pages={page.pages} onChange={goToPage} />
            </>
          ) : (
            <div className={styles.empty}>
              <p className={styles.emptyTitle}>Nada encontrado</p>
              <p>
                {state.q.trim()
                  ? `Não achamos “${state.q.trim()}”${currentCategory ? ` em ${currentCategory.name}` : ""}${hasRefinements ? " com esses filtros" : ""}. Tente outra palavra ou chame a gente: a loja tem mais coisa do que cabe no site.`
                  : "Nenhum produto com essa combinação de filtros."}
              </p>
              <div className={styles.emptyActions}>
                {hasRefinements && (
                  <button type="button" onClick={clearRefinements}>
                    Limpar filtros
                  </button>
                )}
                {state.q.trim() && (
                  <button type="button" onClick={clearSearch}>
                    Limpar busca
                  </button>
                )}
                {state.categoria && (
                  <button type="button" onClick={() => set({ categoria: "" })}>
                    Ver todas as categorias
                  </button>
                )}
                <a
                  href={whatsappLink(
                    state.q.trim()
                      ? `Olá! Vocês têm ${state.q.trim()}? Não achei no catálogo do site.`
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

      {/* celular/tablet: ordenação + filtros numa gaveta */}
      <MobileFilters open={filtersOpen} onClose={() => setFiltersOpen(false)} total={results.length}>
        <div className={styles.panel}>
          <ProductSort variant="list" value={state.ordem} onChange={(ordem) => set({ ordem })} />
          {facetFilters}
        </div>
      </MobileFilters>

      <ProductSheet product={openProduct} onClose={() => set({ produto: "" })} />
    </section>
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
