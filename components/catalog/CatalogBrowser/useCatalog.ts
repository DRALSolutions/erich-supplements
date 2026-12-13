"use client";

import { useEffect, useEffectEvent, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  NO_REFINEMENTS,
  paginate,
  readState,
  runCatalog,
  toQuery,
  type CatalogState,
} from "@/lib/catalog/state";
import type { Catalog } from "@/lib/catalog/types";

/**
 * Estado do catálogo (a URL é a fonte de verdade) + resultados derivados dele.
 * Todos os componentes leem `state` e mudam tudo por `set`.
 */
export function useCatalog(catalog: Catalog, searchParams: URLSearchParams) {
  const router = useRouter();
  const pathname = usePathname();

  const state = useMemo(() => {
    const s = readState(searchParams);
    // categoria que não existe mais na planilha (ex.: link antigo da home): mostra tudo
    if (s.categoria && !catalog.categories.some((c) => c.slug === s.categoria)) s.categoria = "";
    return s;
  }, [searchParams, catalog.categories]);

  // sempre parte da URL atual (evita gravar um estado antigo quando a busca dispara com atraso).
  // Mudou busca, categoria, filtro ou ordem: volta para a página 1 (abrir/fechar produto mantém a página).
  const set = (patch: Partial<CatalogState>) => {
    const current = readState(new URLSearchParams(window.location.search));
    const resetPage = Object.keys(patch).some((k) => k !== "produto" && k !== "pagina");
    const next = { ...current, ...(resetPage && { pagina: 1 }), ...patch };
    router.replace(`${pathname}${toQuery(next)}`, { scroll: false });
  };

  // texto do campo enquanto digita: vai para a URL com um pequeno atraso.
  // Se a URL mudar por fora (voltar, link de categoria), o campo acompanha.
  const [draft, setDraft] = useState({ text: state.q, base: state.q });
  const query = draft.base === state.q || draft.text.trim() === state.q ? draft.text : state.q;
  const setQuery = (text: string) => setDraft({ text, base: state.q });
  const commitQuery = useEffectEvent((q: string) => set({ q }));
  useEffect(() => {
    if (query.trim() === state.q) return;
    const t = setTimeout(() => commitQuery(query), 250);
    return () => clearTimeout(t);
  }, [query, state.q]);

  const { results, facets } = useMemo(() => runCatalog(catalog.products, state), [catalog.products, state]);
  const page = useMemo(() => paginate(results, state.pagina), [results, state.pagina]);

  return {
    state,
    set,
    query,
    setQuery,
    results,
    page,
    facets,
    clearSearch: () => (setQuery(""), set({ q: "" })),
    clearRefinements: () => set(NO_REFINEMENTS),
    hasRefinements: !!(state.marcas.length || state.objetivo || state.promo || state.estoque),
  };
}
