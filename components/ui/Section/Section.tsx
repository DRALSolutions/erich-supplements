import type { ComponentProps } from "react";
import { cx } from "@/lib/cx";
import styles from "./Section.module.css";

export function Section({ className, ...props }: ComponentProps<"section">) {
  return <section {...props} className={cx(styles.section, className)} />;
}

export function SectionHeader({ className, ...props }: ComponentProps<"header">) {
  return <header data-reveal {...props} className={cx(styles.head, className)} />;
}
