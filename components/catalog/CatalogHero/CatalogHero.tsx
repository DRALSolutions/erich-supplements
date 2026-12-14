import { SheetImage } from "@/components/ui/SheetImage/SheetImage";
import Link from "next/link";
import type { Catalog } from "@/lib/catalog/types";
import { cx } from "@/lib/cx";
import { DragScroll } from "../DragScroll";
import styles from "./CatalogHero.module.css";

const notes = [
  { n: "01", title: "Loja física", text: "Retire em Porciúncula/RJ" },
  { n: "02", title: "Só originais", text: "Marcas com procedência e nota" },
  { n: "03", title: "Pedido no WhatsApp", text: "Monte a sacola e envie" },
];

/** Abertura do catálogo: título gigante, como funciona e atalhos por categoria (com foto). */
export function CatalogHero({ catalog }: { catalog: Catalog }) {
  const total = catalog.products.length;

  return (
    <section className={styles.hero}>
      {total === 0 && process.env.NODE_ENV !== "production" && (
        <p className={styles.devNote}>
          Nenhum produto lido — confira <code>CATALOG_SHEET_URL</code> no .env.
        </p>
      )}

      <div className={styles.top}>
        <h1 className={styles.title}>
          Catálogo
          <span className={styles.total}>{total} produtos</span>
        </h1>
        <div className={styles.side}>
          <p className={styles.lead}>
            Suplementos originais com preço de loja. Escolha, monte sua sacola e
            finalize o pedido pelo WhatsApp.
          </p>
          <ul className={styles.notes}>
            {notes.map((n) => (
              <li key={n.n}>
                <span>{n.n}</span>
                <strong>{n.title}</strong>
                {n.text}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <DragScroll
        className={styles.cats}
        aria-label="Categorias em destaque"
        // só o gesto lateral fica com a faixa; a rodinha (vertical) continua rolando a página
        data-lenis-prevent-horizontal
      >
        {catalog.categories.map((c, i) => {
          // foto da coluna "Imagem" da aba Categorias
          const photo = c.image;
          return (
            <Link
              key={c.slug}
              href={`/catalogo?categoria=${c.slug}#produtos`}
              className={cx(styles.cat, !photo && styles.catPlain)}
            >
              {photo && (
                <SheetImage
                  className={styles.photo}
                  src={photo}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 60vw, 280px"
                  priority={i < 3}
                />
              )}
              <span className={styles.num}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className={styles.catName}>{c.name}</span>
              <span className={styles.catCount}>
                {c.count} {c.count === 1 ? "produto" : "produtos"}
              </span>
              <span className={styles.go} aria-hidden="true">
                ↓
              </span>
            </Link>
          );
        })}
      </DragScroll>
    </section>
  );
}
