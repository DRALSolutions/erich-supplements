import Image from "next/image";
import { catalogCategories, catalogFor, type BrandProduct } from "@/data/site";
import { cx } from "@/lib/cx";
import { ColorPicker } from "./ColorPicker";
import styles from "./BrandCard.module.css";

/**
 * Card da Linha Erich: vitrine clara de estúdio com o produto solto no meio.
 * As fotos são recortadas; as de fundo branco usam "multiply", que faz o branco sumir
 * no fundo do card. Com `colors` mostra uma cor por vez. Sem foto, mostra um marcador "foto em breve".
 * O card inteiro leva ao catálogo filtrado em Acessórios (as bolinhas de cor continuam clicáveis por cima).
 */
export function BrandCard({ product, index }: { product: BrandProduct; index: number }) {
  const { name, src, colors, alt, wide, whiteBackground } = product;

  return (
    <article className={cx(styles.card, wide && styles.wide)}>
      <a
        className={styles.link}
        href={catalogFor(catalogCategories.acessorios)}
        aria-label={`Ver ${name} no catálogo, em Acessórios`}
      />
      <header className={styles.top}>
        <span className={styles.num}>{String(index).padStart(2, "0")}</span>
        <span className={styles.tag}>Na loja</span>
      </header>

      <div className={styles.media}>
        {colors ? (
          <ColorPicker colors={colors} alt={alt} />
        ) : src ? (
          <Image
            className={cx(styles.img, whiteBackground && styles.onWhite)}
            src={src}
            alt={alt}
            fill
            sizes="(max-width: 860px) 80vw, 40vw"
          />
        ) : (
          <p className={styles.soon}>Foto em breve</p>
        )}
      </div>

      <h4 className={styles.name}>{name}</h4>
    </article>
  );
}
