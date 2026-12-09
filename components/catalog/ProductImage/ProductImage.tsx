import Image from "next/image";
import type { Product } from "@/lib/catalog/types";
import { cx } from "@/lib/cx";
import styles from "./ProductImage.module.css";

/**
 * Foto do produto. Fotos do próprio site (/images/…) passam pela otimização do Next;
 * links externos (Drive, site da marca) entram direto, sem precisar liberar domínio.
 * Sem foto: arte com a marca e o tamanho, no estilo do site.
 */
export function ProductImage({
  product,
  sizes,
  className,
  priority,
}: {
  product: Product;
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  if (!product.image) {
    return (
      <div className={cx(styles.placeholder, className)} aria-hidden="true">
        <span className={styles.brand}>{product.brand || "Erich"}</span>
        <span className={styles.name}>{product.name}</span>
        {product.size && <span className={styles.size}>{product.size}</span>}
      </div>
    );
  }
  return (
    <Image
      className={cx(styles.img, className)}
      src={product.image}
      alt={`${product.name}${product.brand ? ` ${product.brand}` : ""}${product.size ? ` ${product.size}` : ""}`}
      width={600}
      height={824}
      sizes={sizes}
      priority={priority}
      unoptimized={/^https?:\/\//.test(product.image)}
    />
  );
}
