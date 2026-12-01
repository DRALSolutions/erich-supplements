import type { ComponentProps, ReactNode } from "react";
import { cx } from "@/lib/cx";
import styles from "./Button.module.css";

type ButtonProps = ComponentProps<"a"> & {
  variant?: "primary" | "ghost" | "dark" | "outline";
  size?: "sm" | "md" | "lg";
  block?: boolean;
  /** Abre em nova aba (links externos). */
  external?: boolean;
};

/** Botão em forma de link (todas as ações da landing levam para algum lugar). */
export function Button({
  variant = "primary",
  size = "md",
  block,
  external,
  className,
  ...props
}: ButtonProps) {
  return (
    <a
      {...(external && { target: "_blank", rel: "noopener" })}
      {...props}
      className={cx(
        styles.btn,
        styles[variant],
        size !== "md" && styles[size],
        block && styles.block,
        className,
      )}
    />
  );
}

export function ButtonGroup({ children, center }: { children: ReactNode; center?: boolean }) {
  return <div className={cx(styles.group, center && styles.center)}>{children}</div>;
}
