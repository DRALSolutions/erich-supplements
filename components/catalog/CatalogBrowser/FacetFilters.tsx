import { slugify } from "@/lib/catalog/rows";
import type { CatalogState, Facets } from "@/lib/catalog/state";
import type { Catalog } from "@/lib/catalog/types";
import { cx } from "@/lib/cx";
import styles from "./CatalogBrowser.module.css";

/**
 * Filtros laterais: só refinam o resultado (objetivo, marcas, condições).
 * Os números consideram os outros critérios ativos. Para um filtro novo
 * (preço, sabor, peso…), crie mais um <section className={styles.group}> aqui.
 */
export function FacetFilters({
  catalog,
  state,
  facets,
  set,
  onClear,
}: {
  catalog: Catalog;
  state: CatalogState;
  facets: Facets;
  set: (patch: Partial<CatalogState>) => void;
  onClear?: () => void;
}) {
  const toggleBrand = (slug: string) =>
    set({
      marcas: state.marcas.includes(slug) ? state.marcas.filter((m) => m !== slug) : [...state.marcas, slug],
    });

  return (
    <>
      {catalog.goals.length > 0 && (
        <section className={styles.group}>
          <h3>Objetivo</h3>
          <div className={styles.pillList}>
            {catalog.goals.map((g) => {
              const slug = slugify(g.name);
              const on = state.objetivo === slug;
              return (
                <button
                  key={slug}
                  type="button"
                  className={cx(styles.pill, on && styles.pillOn)}
                  aria-pressed={on}
                  disabled={!facets.goals.get(slug) && !on}
                  onClick={() => set({ objetivo: on ? "" : slug })}
                >
                  {g.name}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {catalog.brands.length > 0 && (
        <section className={styles.group}>
          <h3>Marca</h3>
          <ul className={styles.checks}>
            {catalog.brands.map((b) => {
              const slug = slugify(b.name);
              const n = facets.brands.get(slug) ?? 0;
              const on = state.marcas.includes(slug);
              return (
                <li key={slug}>
                  <Check label={b.name} count={n} checked={on} dim={!n && !on} onChange={() => toggleBrand(slug)} />
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section className={styles.group}>
        <h3>Condições</h3>
        <ul className={styles.checks}>
          <li>
            <Check
              label="Em promoção"
              count={facets.promo}
              checked={state.promo}
              dim={!facets.promo && !state.promo}
              onChange={() => set({ promo: !state.promo })}
            />
          </li>
          <li>
            <Check
              label="Em estoque"
              count={facets.estoque}
              checked={state.estoque}
              dim={!facets.estoque && !state.estoque}
              onChange={() => set({ estoque: !state.estoque })}
            />
          </li>
        </ul>
      </section>

      {onClear && (
        <button type="button" className={styles.panelClear} onClick={onClear}>
          Limpar filtros
        </button>
      )}
    </>
  );
}

function Check({
  label,
  count,
  checked,
  dim,
  onChange,
}: {
  label: string;
  count: number;
  checked: boolean;
  dim: boolean;
  onChange: () => void;
}) {
  return (
    <label className={cx(styles.check, dim && styles.checkEmpty)}>
      <input type="checkbox" checked={checked} onChange={onChange} />
      <span className={styles.box} aria-hidden="true" />
      {label}
      <em>{count}</em>
    </label>
  );
}
