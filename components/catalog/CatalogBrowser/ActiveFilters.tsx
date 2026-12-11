import { slugify } from "@/lib/catalog/rows";
import { NO_REFINEMENTS, type CatalogState } from "@/lib/catalog/state";
import type { Catalog } from "@/lib/catalog/types";
import styles from "./CatalogBrowser.module.css";

/**
 * Chips dos filtros laterais ativos: só mostram o estado e tiram um critério de cada vez.
 * Categoria (já marcada na navegação) e busca (já escrita no campo) não repetem aqui.
 */
export function ActiveFilters({
  catalog,
  state,
  set,
}: {
  catalog: Catalog;
  state: CatalogState;
  set: (patch: Partial<CatalogState>) => void;
}) {
  const nameOf = (list: { name: string }[], slug: string) => list.find((x) => slugify(x.name) === slug)?.name ?? slug;

  const chips = [
    ...state.marcas.map((m) => ({
      label: nameOf(catalog.brands, m),
      remove: () => set({ marcas: state.marcas.filter((x) => x !== m) }),
    })),
    state.objetivo && { label: nameOf(catalog.goals, state.objetivo), remove: () => set({ objetivo: "" }) },
    state.promo && { label: "Em promoção", remove: () => set({ promo: false }) },
    state.estoque && { label: "Em estoque", remove: () => set({ estoque: false }) },
  ].filter(Boolean) as { label: string; remove: () => void }[];

  if (!chips.length) return null;
  return (
    <ul className={styles.activeChips} aria-label="Filtros ativos">
      {chips.map((c) => (
        <li key={c.label}>
          <button type="button" onClick={c.remove} aria-label={`Tirar filtro ${c.label}`}>
            {c.label} <span aria-hidden="true">×</span>
          </button>
        </li>
      ))}
      {/* no computador o "Limpar filtros" fica na lateral; no celular a lateral é uma gaveta */}
      {chips.length > 1 && (
        <li className={styles.mobileOnly}>
          <button type="button" className={styles.clearAll} onClick={() => set(NO_REFINEMENTS)}>
            Limpar tudo
          </button>
        </li>
      )}
    </ul>
  );
}
