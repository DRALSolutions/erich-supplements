import type { CatalogCategory } from "@/lib/catalog/types";
import { cx } from "@/lib/cx";
import styles from "./CatalogBrowser.module.css";

/**
 * Navegação entre categorias: uma por vez, sem contadores.
 * Só aparecem categorias que têm produto cadastrado (contagem do catálogo inteiro,
 * nunca a dos filtros ativos: categoria sem resultado agora continua visível).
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
  const items = [{ slug: "", name: "Tudo" }, ...categories.filter((c) => c.count > 0)];
  return (
    // só o gesto lateral fica com a faixa; a rodinha (vertical) continua rolando a página
    <nav className={styles.chips} aria-label="Categorias" data-lenis-prevent-horizontal>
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
    </nav>
  );
}
