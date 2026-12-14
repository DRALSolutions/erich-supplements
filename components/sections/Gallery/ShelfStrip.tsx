import Image from "next/image";
import { categories, products } from "@/data/site";
import { cx } from "@/lib/cx";
import { sheetImages } from "../Categories/Categories";
import styles from "./Gallery.module.css";

type Card = { name: string; tag: string; href: string; src?: string; loose?: boolean };

/** Alterna uma categoria (foto da planilha, preenchendo o card) e um dos mais pedidos (produto solto). */
function buildCards(images: Record<string, string>): Card[] {
  return categories.flatMap((c, i) => {
    const p = products[i];
    const category: Card = { name: c.title.join(" "), tag: "Categoria", href: c.href, src: images[c.slug] };
    return p ? [category, { name: p.name, tag: "Mais pedido", href: p.href, src: p.image.src, loose: true }] : [category];
  });
}

/** Faixa de cards do catálogo passando sozinha; para com o mouse ou o foco em cima. */
export async function ShelfStrip() {
  const cards = buildCards(await sheetImages());
  // repetida 2x para o loop não ter "buraco"; a cópia fica fora do teclado e do leitor de tela
  const row = (copy: boolean) => (
    <ul className={styles.row} aria-hidden={copy || undefined}>
      {cards.map((c) => (
        <li key={c.name}>
          <a href={c.href} className={cx(styles.card, c.loose && styles.loose)} tabIndex={copy ? -1 : undefined}>
            {c.src && (
              <Image src={c.src} alt="" fill sizes="(max-width: 860px) 45vw, 20vw" unoptimized={!c.loose} />
            )}
            <span className={styles.tag}>{c.tag}</span>
            <span className={styles.cardName}>{c.name}</span>
            <span className={styles.cardGo}>Ver</span>
          </a>
        </li>
      ))}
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
