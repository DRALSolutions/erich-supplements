import { SheetImage } from "@/components/ui/SheetImage/SheetImage";
import { catalogFor, categories } from "@/data/site";
import { getCatalog } from "@/lib/catalog/get-catalog";
import styles from "./Gallery.module.css";

type Card = { name: string; href: string; src?: string };

/** cards mínimos numa volta da faixa, para ela sempre cobrir a tela (sem "buraco" no loop) */
const MIN_CARDS = 8;

/**
 * Categorias da aba Categorias que têm foto, na "Ordem de exibição".
 * Se a planilha falhar (ou nenhuma tiver foto), usa as categorias da home, sem foto.
 */
async function sheetCards(): Promise<Card[]> {
  try {
    const list = (await getCatalog()).sheetCategories;
    if (list.length)
      return list.map((c) => ({ name: c.name, href: catalogFor(c.slug), src: c.image }));
  } catch {
    // segue para as categorias da home
  }
  return categories.map((c) => ({ name: c.title.join(" "), href: c.href }));
}

/** Faixa com as fotos das categorias da planilha passando sozinha; para com o mouse ou o foco em cima. */
export async function ShelfStrip() {
  const base = await sheetCards();
  // poucas categorias: repete a lista até encher a volta
  const cards = Array.from({ length: Math.ceil(MIN_CARDS / base.length) }, () => base).flat();
  // a faixa é repetida 2x para o loop não ter "buraco"; repetições ficam fora do teclado e do leitor de tela
  const row = (copy: boolean) => (
    <ul className={styles.row} aria-hidden={copy || undefined}>
      {cards.map((c, i) => {
        const hidden = copy || i >= base.length;
        return (
          <li key={i} aria-hidden={(!copy && hidden) || undefined}>
            <a href={c.href} className={styles.card} tabIndex={hidden ? -1 : undefined}>
              {c.src && <SheetImage src={c.src} alt="" fill sizes="(max-width: 860px) 45vw, 20vw" />}
              <span className={styles.tag}>Categoria</span>
              <span className={styles.cardName}>{c.name}</span>
              <span className={styles.cardGo}>Ver</span>
            </a>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className={styles.strip}>
      <div className={styles.stripTrack}>
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
