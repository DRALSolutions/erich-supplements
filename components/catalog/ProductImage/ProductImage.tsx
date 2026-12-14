import type { Product } from "@/lib/catalog/types";
import { SheetImage } from "@/components/ui/SheetImage/SheetImage";
import { cx } from "@/lib/cx";
import styles from "./ProductImage.module.css";

/**
 * Foto do produto (o tamanho pedido é resolvido em SheetImage).
 * Sem foto: arte com a marca e o tamanho, no estilo do site.
 */
export function ProductImage({
  product,
  sizes,
  className,
  priority,
  src = product.image,
}: {
  product: Product;
  /** outra foto do mesmo produto (ex.: a "Imagem 2"); padrão: a foto principal */
  src?: string | null;
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  if (!src) {
    return (
      <div className={cx(styles.placeholder, className)} aria-hidden="true">
        <span className={styles.brand}>{product.brand || "Erich"}</span>
        <span className={styles.name}>{product.name}</span>
        {product.size && <span className={styles.size}>{product.size}</span>}
      </div>
    );
  }
  return (
    <SheetImage
      className={cx(styles.img, className)}
      src={src}
      alt={`${product.name}${product.brand ? ` ${product.brand}` : ""}${product.size ? ` ${product.size}` : ""}`}
      width={600}
      height={824}
      sizes={sizes}
      priority={priority}
    />
  );
}
