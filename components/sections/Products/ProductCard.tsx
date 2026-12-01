import Image from "next/image";
import type { Product } from "@/data/site";
import { Button } from "@/components/ui/Button/Button";
import { TubAnchor } from "@/components/three/TubAnchor";
import { cx } from "@/lib/cx";
import styles from "./Products.module.css";

export function ProductCard({ product }: { product: Product }) {
  const { tag, brand, name, info, image, href, is3d } = product;

  return (
    <article className={cx(styles.product, is3d && styles.is3d)} data-reveal {...(is3d && { "data-tub-dock": "" })}>
      <div className={styles.media}>
        <span className={styles.tag}>{tag}</span>
        {/* o pote 3D "pousa" neste card; a foto fica de reserva se não houver WebGL */}
        {is3d && <TubAnchor className={styles.anchor} u={0.395} />}
        <Image
          className={cx(is3d && styles.fallback)}
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes="(max-width: 560px) 66vw, (max-width: 1100px) 33vw, 200px"
        />
      </div>
      <div className={styles.body}>
        <p className={styles.brand}>{brand}</p>
        <h3 className={styles.name}>{name}</h3>
        <p className={styles.info}>{info}</p>
        <Button href={href} external variant={is3d ? "primary" : "dark"} block>
          Ver no catálogo ↗
        </Button>
      </div>
    </article>
  );
}
