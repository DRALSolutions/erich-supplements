import Image from "next/image";
import type { BrandProduct } from "@/data/site";
import { cx } from "@/lib/cx";
import styles from "./BrandCard.module.css";

/**
 * Card da Linha Erich: vitrine clara de estúdio com o produto solto no meio.
 * A foto (fundo branco) usa "multiply", então o branco some no fundo do card
 * e só o produto aparece. Sem `src` mostra um marcador "foto em breve".
 */
export function BrandCard({ product, index }: { product: BrandProduct; index: number }) {
  const { name, src, alt, angle, wide } = product;

  return (
    <article
      className={cx(styles.card, wide && styles.wide)}
      style={angle != null ? ({ "--angle": `${angle}deg` } as React.CSSProperties) : undefined}
    >
      <header className={styles.top}>
        <span className={styles.num}>{String(index).padStart(2, "0")}</span>
        <span className={styles.tag}>Na loja</span>
      </header>

      <div className={styles.media}>
        {src ? (
          <Image className={styles.img} src={src} alt={alt} fill sizes="(max-width: 860px) 80vw, 40vw" />
        ) : (
          <p className={styles.soon}>Foto em breve</p>
        )}
      </div>

      <h4 className={styles.name}>{name}</h4>
    </article>
  );
}
