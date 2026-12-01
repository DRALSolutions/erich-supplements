import type { ComponentProps } from "react";
import { cx } from "@/lib/cx";
import styles from "./Section.module.css";

type SectionProps = ComponentProps<"section"> & {
  /** paper = papel claro (padrão) · stone = papel um tom mais escuro · ink = preto */
  tone?: "paper" | "stone" | "ink";
  /** Remove o espaçamento de cima (para colar na seção anterior). */
  tight?: boolean;
};

export function Section({ tone = "paper", tight, className, ...props }: SectionProps) {
  return (
    <section {...props} className={cx(styles.section, styles[tone], tight && styles.tight, className)} />
  );
}

/** Cabeçalho da seção. `row` coloca um elemento extra à direita (ex.: link). */
export function SectionHeader({ row, className, ...props }: ComponentProps<"header"> & { row?: boolean }) {
  return <header data-reveal {...props} className={cx(styles.head, row && styles.row, className)} />;
}
