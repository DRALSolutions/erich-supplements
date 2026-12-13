"use client";

import {
  discount,
  finalPrice,
  formatPrice,
  shortDate,
  needsChoice,
} from "@/lib/catalog/format";
import type { Product } from "@/lib/catalog/types";
import { cx } from "@/lib/cx";
import { useCart } from "../CartProvider";
import { ProductImage } from "../ProductImage/ProductImage";
import styles from "./ProductCard.module.css";

/** Card do produto: abre os detalhes; o "+" põe na sacola (ou abre para escolher o sabor). */
export function ProductCard({
  product,
  onOpen,
  priority,
  index,
}: {
  product: Product;
  /** posição na vitrine ("01", "02"…), como as listas da home */
  index?: number;
  onOpen: (product: Product) => void;
  priority?: boolean;
}) {
  const { add } = useCart();
  const off = discount(product);
  const choose = needsChoice(product);
  // etiquetas embaixo do card: categoria, tamanho, quantos sabores e o primeiro objetivo
  const tags = [
    product.category,
    product.size,
    product.options.length > 1 && `${product.options.length} ${plural(product.optionLabel)}`,
    product.goals[0],
  ].filter(Boolean) as string[];

  return (
    <article className={cx(styles.card, !product.inStock && styles.soldOut)}>
      <button
        type="button"
        className={styles.open}
        onClick={() => onOpen(product)}
      >
        <span className={styles.media}>
          <ProductImage
            product={product}
            className={styles.photo}
            sizes="(max-width: 640px) 50vw, (max-width: 1100px) 33vw, 22vw"
            priority={priority}
          />
          {product.hoverImage && (
            // segunda foto: aparece por cima da primeira ao passar o mouse
            // eslint-disable-next-line @next/next/no-img-element
            <img
              className={cx(styles.photo, styles.photoHover)}
              src={product.hoverImage}
              alt=""
              loading="lazy"
              decoding="async"
            />
          )}
          <span className={styles.badges}>
            {!product.inStock ? (
              <span className={styles.badgeMuted}>Esgotado</span>
            ) : (
              <>
                {product.badge && (
                  <span className={styles.badge}>{product.badge}</span>
                )}
                {product.lowStock && (
                  <span className={styles.badgeLow}>Últimas unidades</span>
                )}
              </>
            )}
            {off > 0 && product.inStock && (
              <span className={styles.off}>-{off}%</span>
            )}
          </span>
          {/* recorte no canto onde o botão redondo se encaixa */}
          <span className={styles.socket} aria-hidden="true" />
        </span>
        <span className={styles.body}>
          <span className={styles.kicker}>
            {index !== undefined && <span className={styles.idx}>{String(index).padStart(2, "0")}</span>}
            <span className={styles.brand}>{product.brand}</span>
          </span>
          <span className={styles.name}>{product.name}</span>
          {product.description && <span className={styles.desc}>{product.description}</span>}
          <span className={cx(styles.price, styles.foot)}>
            {product.promoPrice && <s>{formatPrice(product.price)}</s>}
            <strong>{formatPrice(finalPrice(product))}</strong>
          </span>
          {product.promoPrice && product.promoEnds && product.inStock && (
            <span className={styles.until}>
              Oferta até {shortDate(product.promoEnds)}
            </span>
          )}
          {tags.length > 0 && (
            <span className={styles.tags}>
              {tags.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </span>
          )}
        </span>
      </button>

      {product.inStock ? (
        <button
          type="button"
          className={styles.add}
          aria-label={
            choose
              ? `Escolher ${product.optionLabel.toLowerCase()} de ${product.name}`
              : `Adicionar ${product.name} à sacola`
          }
          onClick={() =>
            choose ? onOpen(product) : add(product, product.options[0] ?? null)
          }
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      ) : (
        <button
          type="button"
          className={cx(styles.add, styles.view)}
          aria-label={`Ver ${product.name}`}
          onClick={() => onOpen(product)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M8 16 16 8M9 8h7v7" />
          </svg>
        </button>
      )}
    </article>
  );
}

/** "Sabor" -> "sabores", "Tamanho" -> "tamanhos", "Cor" -> "cores" */
function plural(label: string) {
  const l = label.toLowerCase();
  if (/[rsz]$/.test(l)) return `${l}es`;
  if (l.endsWith("l")) return `${l.slice(0, -1)}is`;
  return `${l}s`;
}
