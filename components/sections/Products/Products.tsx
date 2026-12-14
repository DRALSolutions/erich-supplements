"use client";

import Image from "next/image";
import { useState } from "react";
import { links, products } from "@/data/site";
import { cx } from "@/lib/cx";
import styles from "./Products.module.css";

/** "900 g · 5,8 g de BCAAs": o espaço antes da unidade não quebra de linha */
const specsText = (specs: string[]) => specs.join(" · ").replace(/(\d) (m?g)\b/g, "$1\u00a0$2");

/**
 * O mais pedido de cada categoria: lista grande à esquerda e painel com a foto à direita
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
          O produto mais pedido de cada categoria. Escolha um e veja a categoria no catálogo.
          <a href={links.catalog}>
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
                className={cx(styles.row, i === active && styles.on)}
              >
                <span className={styles.idx}>{String(i + 1).padStart(2, "0")}</span>
                <span className={styles.thumb} aria-hidden="true">
                  <Image src={p.image.src} alt="" width={p.image.width} height={p.image.height} sizes="80px" />
                </span>
                <span className={styles.main}>
                  <span className={styles.name}>{p.name}</span>
                  <span className={styles.purpose}>{p.purpose}</span>
                </span>
                <span className={styles.meta}>
                  <span className={styles.category}>Nº 1 em {p.category}</span>
                  <strong>{p.brand}</strong>
                  {specsText(p.specs)}
                  {p.note && <em>{p.note}</em>}
                </span>
                <span className={styles.arrow} aria-hidden="true">
                  ↗
                </span>
              </a>
            </li>
          ))}
        </ol>

        <aside className={styles.preview} aria-hidden="true">
          <span className={styles.previewTag}>Mais pedido em {current.category}</span>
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
