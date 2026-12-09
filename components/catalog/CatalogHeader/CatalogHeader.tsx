"use client";

import Image from "next/image";
import Link from "next/link";
import { site } from "@/data/site";
import { cx } from "@/lib/cx";
import { useCart } from "../CartProvider";
import styles from "./CatalogHeader.module.css";

/** Barra do catálogo: logo (volta para a home) · navegação · sacola. */
export function CatalogHeader() {
  const { count, open } = useCart();

  return (
    <header className={styles.header}>
      <Link
        href="/"
        className={styles.logo}
        aria-label={`${site.name} - início`}
      >
        <Image
          src="/images/logo-dark.webp"
          alt={site.name}
          width={140}
          height={60}
          priority
        />
      </Link>

      <nav className={styles.nav} aria-label="Navegação">
        <Link href="/">Início</Link>
        <span aria-current="page">Catálogo</span>
      </nav>

      <button
        type="button"
        className={cx(styles.bag, count > 0 && styles.filled)}
        onClick={open}
        aria-label={`Abrir sacola (${count} ${count === 1 ? "item" : "itens"})`}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8Z" />
          <path d="M9 10V6.5a3 3 0 0 1 6 0V10" />
        </svg>
        <span className={styles.label}>Sacola</span>
        <span key={count} className={styles.count}>
          {count}
        </span>
      </button>
    </header>
  );
}
