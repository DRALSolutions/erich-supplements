"use client";

import Image from "next/image";
import { useState } from "react";
import { links, products } from "@/data/site";
import { cx } from "@/lib/cx";
import styles from "./Products.module.css";

/**
 * Mais pedidos: lista grande à esquerda e painel com a foto à direita
 * (troca ao passar o mouse ou focar uma linha). No celular, miniatura na própria linha.
 * Para adicionar produto: inclua um item em `products` (data/site.ts).
 */
export function Products() {
  const [active, setActive] = useState(0);
  const current = products[active];

  return (
    <section className={styles.products} id="destaques">
      <header className={styles.head}>
        <h2 className={styles.title}>Mais pedidos</h2>
        <p className={styles.sub}>
          Os campeões da prateleira. Escolha um e abra direto no catálogo.
          <a href={links.catalog} target="_blank" rel="noopener">
            Ver catálogo completo ↗
          </a>
        </p>
      </header>

      <div className={styles.layout}>
        <ol className={styles.list}>
          {products.map((p, i) => (
            <li key={p.name} onPointerEnter={() => setActive(i)} onFocus={() => setActive(i)}>
              <a
                href={p.href}
                target="_blank"
                rel="noopener"
                className={cx(styles.row, i === active && styles.on)}
              >
                <span className={styles.idx}>{String(i + 1).padStart(2, "0")}</span>
                <span className={styles.thumb} aria-hidden="true">
                  <Image src={p.image.src} alt="" width={p.image.width} height={p.image.height} sizes="80px" />
                </span>
                <span className={styles.name}>{p.name}</span>
                <span className={styles.meta}>
                  <strong>{p.brand}</strong>
                  {p.info}
                </span>
                <span className={styles.arrow} aria-hidden="true">
                  ↗
                </span>
              </a>
            </li>
          ))}
        </ol>

        {/* painel da foto (desktop) */}
        <aside className={styles.preview} aria-hidden="true">
          <span className={styles.previewTag}>{current.tag}</span>
          {products.map((p, i) => (
            <Image
              key={p.name}
              className={cx(styles.previewImg, i === active && styles.shown)}
              src={p.image.src}
              alt=""
              width={p.image.width}
              height={p.image.height}
              sizes="340px"
            />
          ))}
          <p className={styles.previewName}>
            <strong>{current.name}</strong>
            {current.brand}
          </p>
        </aside>
      </div>
    </section>
  );
}
