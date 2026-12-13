import styles from "./CatalogBrowser.module.css";

/** Páginas que aparecem: primeira, última e as vizinhas da atual; o resto vira "…". */
function pageList(page: number, pages: number): (number | "…")[] {
  const out: (number | "…")[] = [];
  for (let n = 1; n <= pages; n++) {
    if (n === 1 || n === pages || Math.abs(n - page) <= 1) out.push(n);
    else if (out[out.length - 1] !== "…") out.push("…");
  }
  return out;
}

/** Navegação entre as páginas da vitrine (só aparece com mais de uma página). */
export function Pagination({
  page,
  pages,
  onChange,
}: {
  page: number;
  pages: number;
  onChange: (page: number) => void;
}) {
  if (pages <= 1) return null;
  return (
    <nav className={styles.pagination} aria-label="Páginas de produtos">
      <button
        type="button"
        className={styles.pageStep}
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        aria-label="Página anterior"
      >
        ←
      </button>
      <ol>
        {pageList(page, pages).map((n, i) =>
          n === "…" ? (
            <li key={`gap-${i}`} className={styles.pageGap} aria-hidden="true">
              …
            </li>
          ) : (
            <li key={n}>
              <button
                type="button"
                className={styles.pageNum}
                onClick={() => onChange(n)}
                aria-current={n === page ? "page" : undefined}
                aria-label={`Página ${n}`}
              >
                {n}
              </button>
            </li>
          ),
        )}
      </ol>
      <button
        type="button"
        className={styles.pageStep}
        onClick={() => onChange(page + 1)}
        disabled={page === pages}
        aria-label="Próxima página"
      >
        →
      </button>
    </nav>
  );
}
