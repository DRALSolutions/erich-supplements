import { Fragment } from "react";
import type { Category } from "@/data/site";
import { cx } from "@/lib/cx";
import styles from "./Categories.module.css";

export function CategoryTile({ category, index }: { category: Category; index: number }) {
  const { title, description, href, variant } = category;

  return (
    <a href={href} target="_blank" rel="noopener" className={cx(styles.tile, variant && styles[variant])} data-reveal>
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
