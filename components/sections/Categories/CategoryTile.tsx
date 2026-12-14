import { Fragment } from "react";
import { SheetImage } from "@/components/ui/SheetImage/SheetImage";
import type { Category } from "@/data/site";
import { cx } from "@/lib/cx";
import styles from "./Categories.module.css";

export function CategoryTile({
  category,
  sheetImage,
  index,
}: {
  category: Category;
  /** foto da coluna "Imagem" da aba Categorias; sem foto, o card fica com fundo escuro */
  sheetImage?: string;
  index: number;
}) {
  const { title, description, href, variant } = category;

  return (
    <a href={href} className={cx(styles.tile, variant && styles[variant], !sheetImage && styles.plain)} data-reveal>
      {sheetImage && (
        <SheetImage
          className={styles.photo}
          src={sheetImage}
          alt=""
          fill
          sizes={variant ? "(max-width: 560px) 100vw, 50vw" : "(max-width: 560px) 100vw, (max-width: 1100px) 50vw, 25vw"}
        />
      )}
      <span className={styles.num}>{String(index).padStart(2, "0")}</span>
      <h3>
        {title.map((line, i) => (
          <Fragment key={line}>
            {i > 0 && <br />}
            {line}
          </Fragment>
        ))}
      </h3>
      <p>{description}</p>
      <span className={styles.go} aria-hidden="true">
        ↗
      </span>
    </a>
  );
}
