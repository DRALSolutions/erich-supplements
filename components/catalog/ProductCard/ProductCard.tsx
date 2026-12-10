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
}: {
  product: Product;
  onOpen: (product: Product) => void;
  priority?: boolean;
}) {
  const { add } = useCart();
  const off = discount(product);
  const choose = needsChoice(product);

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
            sizes="(max-width: 640px) 50vw, (max-width: 1100px) 33vw, 22vw"
            priority={priority}
          />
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
        </span>
        <span className={styles.body}>
          <span className={styles.brand}>{product.brand}</span>
          <span className={styles.name}>{product.name}</span>
          <span className={styles.meta}>
            {[
              product.size,
              product.options.length > 1 &&
                `${product.options.length} ${plural(product.optionLabel)}`,
            ]
              .filter(Boolean)
              .join(" · ")}
          </span>
          <span className={styles.price}>
            {product.promoPrice && <s>{formatPrice(product.price)}</s>}
            <strong>{formatPrice(finalPrice(product))}</strong>
          </span>
          {product.promoPrice && product.promoEnds && product.inStock && (
            <span className={styles.until}>
              Oferta até {shortDate(product.promoEnds)}
            </span>
          )}
        </span>
      </button>

      {product.inStock && (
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
