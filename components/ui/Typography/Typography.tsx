import type { ComponentProps } from "react";
import { cx } from "@/lib/cx";
import styles from "./Typography.module.css";

/** Título grande de seção. Use <em> para a parte em destaque (verde itálico). */
export function Title({ className, ...props }: ComponentProps<"h2">) {
  return <h2 {...props} className={cx(styles.title, className)} />;
}

/** Texto pequeno acima do título, com bolinha. */
export function Eyebrow({ className, ...props }: ComponentProps<"p">) {
  return <p {...props} className={cx(styles.eyebrow, className)} />;
}

/** Parágrafo de apoio, maior e mais suave. */
export function Lead({ className, ...props }: ComponentProps<"p">) {
  return <p {...props} className={cx(styles.lead, className)} />;
}

/** Link de texto sublinhado na cor de destaque. */
export function TextLink({ className, ...props }: ComponentProps<"a">) {
  return <a target="_blank" rel="noopener" {...props} className={cx(styles.link, className)} />;
}
