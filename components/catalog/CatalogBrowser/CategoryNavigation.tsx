import type { CatalogCategory } from "@/lib/catalog/types";
import { cx } from "@/lib/cx";
import { DragScroll } from "../DragScroll";
import styles from "./CatalogBrowser.module.css";

/**
 * Navegação entre categorias: uma por vez, sem contadores.
 * Mostra as categorias do catálogo inteiro (não as dos filtros ativos: categoria
 * sem resultado agora continua visível). Quais entram é decidido em lib/catalog/rows.ts.
 */
export function CategoryNavigation({
  categories,
  value,
  onChange,
}: {
  categories: CatalogCategory[];
  value: string;
  onChange: (slug: string) => void;
}) {
  const items = [{ slug: "", name: "Tudo" }, ...categories];
  return (
    // só o gesto lateral fica com a faixa; a rodinha (vertical) continua rolando a página
    <DragScroll className={styles.chips} aria-label="Categorias" data-lenis-prevent-horizontal>
      {items.map((c) => {
        const on = value === c.slug;
        return (
          <button
            key={c.slug || "tudo"}
            type="button"
            className={cx(styles.chip, on && styles.chipOn)}
            aria-pressed={on}
            onClick={() => onChange(c.slug)}
          >
            {c.name}
          </button>
        );
      })}
    </DragScroll>
  );
}
