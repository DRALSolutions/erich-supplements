import type { ComponentProps } from "react";
import { cx } from "@/lib/cx";
import styles from "./Container.module.css";

/** Centraliza o conteúdo com largura máxima e margens laterais. */
export function Container({ className, ...props }: ComponentProps<"div">) {
  return <div {...props} className={cx(styles.container, className)} />;
}
