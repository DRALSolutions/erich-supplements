import type { ComponentProps } from "react";
import { cx } from "@/lib/cx";
import styles from "./Typography.module.css";

/**
 * Título grande de seção (itálico pesado).
 * <Thin> = linha de traço fino · <em> = parte em destaque (verde).
 */
export function Title({ className, ...props }: ComponentProps<"h2">) {
  return <h2 {...props} className={cx(styles.title, className)} />;
}

/** Linha de traço fino dentro do <Title> (contraste fino × pesado do hero). */
export function Thin({ className, ...props }: ComponentProps<"span">) {
  return <span {...props} className={cx(styles.thin, className)} />;
}

/** Parágrafo de apoio, maior e mais suave. */
export function Lead({ className, ...props }: ComponentProps<"p">) {
  return <p {...props} className={cx(styles.lead, className)} />;
}

/** Link de texto sublinhado na cor de destaque. */
export function TextLink({ className, ...props }: ComponentProps<"a">) {
  return <a target="_blank" rel="noopener" {...props} className={cx(styles.link, className)} />;
}
