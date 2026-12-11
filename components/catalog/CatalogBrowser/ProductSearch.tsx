"use client";

import { useId, useMemo, useRef, useState, type ReactNode } from "react";
import { discount, finalPrice, formatPrice } from "@/lib/catalog/format";
import { fold, searchTokens, suggestProducts, type CatalogState } from "@/lib/catalog/state";
import type { Product } from "@/lib/catalog/types";
import { cx } from "@/lib/cx";
import { ProductImage } from "../ProductImage/ProductImage";
import styles from "./ProductSearch.module.css";

/** Continuação do que foi digitado, se o nome (ou a marca) de um produto começa com o texto. */
function completion(list: Product[], text: string) {
  if (!text.trim() || /\s$/.test(text)) return "";
  const q = fold(text);
  for (const p of list) {
    for (const label of [p.name, `${p.brand} ${p.name}`]) {
      if (fold(label).startsWith(q) && label.length > text.length)
        return label.slice(text.length);
    }
  }
  return "";
}

/** Destaca no nome as partes que batem com o texto digitado. */
function Highlight({ text, query }: { text: string; query: string }) {
  const tokens = searchTokens(query);
  if (!tokens.length) return <>{text}</>;
  const folded = fold(text);
  const marks = new Array(text.length).fill(false);
  for (const t of tokens) {
    let i = folded.indexOf(t);
    while (i >= 0) {
      for (let k = i; k < i + t.length; k++) marks[k] = true;
      i = folded.indexOf(t, i + t.length);
    }
  }
  const out: ReactNode[] = [];
  let start = 0;
  for (let i = 1; i <= text.length; i++) {
    if (i === text.length || marks[i] !== marks[start]) {
      const part = text.slice(start, i);
      out.push(marks[start] ? <mark key={start}>{part}</mark> : part);
      start = i;
    }
  }
  return <>{out}</>;
}

function Price({ product }: { product: Product }) {
  const off = discount(product);
  return (
    <span className={styles.price}>
      {off > 0 && <s>{formatPrice(product.price)}</s>}
      <strong>{formatPrice(finalPrice(product))}</strong>
      {off > 0 && <em>-{off}%</em>}
    </span>
  );
}

/**
 * Busca (descoberta por nome, marca e palavras-chave), com sugestões enquanto digita:
 * completa o texto em cinza (Tab / → aceita), lista os produtos e mostra a prévia do destacado.
 * As sugestões usam os mesmos critérios da listagem (categoria e filtros ativos), de lib/catalog/state.
 * Enter / clique abre o produto.
 */
export function ProductSearch({
  products,
  state,
  value,
  onChange,
  onClear,
  onOpenProduct,
}: {
  products: Product[];
  state: CatalogState;
  value: string;
  onChange: (text: string) => void;
  onClear: () => void;
  onOpenProduct: (id: string) => void;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  // produto destacado (setas / mouse); -1 = nenhum escolhido ainda (prévia mostra o 1º)
  const [active, setActive] = useState(-1);

  const list = useMemo(() => suggestProducts(products, state, value), [products, state, value]);
  const ghost = open ? completion(list, value) : "";
  const shown = open && list.length > 0;
  const preview = shown ? list[Math.max(0, active)] : null;

  const change = (text: string) => {
    onChange(text);
    setActive(-1);
    setOpen(true);
  };
  const choose = (p: Product) => {
    setOpen(false);
    onOpenProduct(p.id);
    input.current?.blur();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const atEnd = e.currentTarget.selectionStart === value.length;
    if ((e.key === "Tab" || (e.key === "ArrowRight" && atEnd)) && ghost) {
      e.preventDefault();
      change(value + ghost);
    } else if (e.key === "ArrowDown" && list.length) {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (i + 1) % list.length);
    } else if (e.key === "ArrowUp" && list.length) {
      e.preventDefault();
      setActive((i) => (i <= 0 ? list.length - 1 : i - 1));
    } else if (e.key === "Enter") {
      if (shown && active >= 0) {
        e.preventDefault();
        choose(list[active]);
      } else {
        // Enter sem escolher: fica a busca filtrando a vitrine
        setOpen(false);
        input.current?.blur();
      }
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div
      className={styles.wrap}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <label className={styles.search}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <span className="sr-only">Buscar produtos</span>
        <span className={styles.field}>
          {/* continuação sugerida, em cinza, logo depois do que foi digitado */}
          {ghost && (
            <span className={styles.ghost} aria-hidden="true">
              <span>{value}</span>
              {ghost}
            </span>
          )}
          <input
            ref={input}
            type="search"
            value={value}
            onChange={(e) => change(e.target.value)}
            onFocus={() => value && setOpen(true)}
            onKeyDown={onKeyDown}
            placeholder="Buscar whey, creatina, sabor, marca…"
            enterKeyHint="search"
            autoComplete="off"
            role="combobox"
            aria-expanded={shown}
            aria-controls={`${id}-list`}
            aria-autocomplete="both"
            aria-activedescendant={shown && active >= 0 ? `${id}-${active}` : undefined}
          />
        </span>
        {ghost && (
          <kbd className={styles.tab} aria-hidden="true">
            Tab
          </kbd>
        )}
        {value && (
          <button
            type="button"
            className={styles.clear}
            onClick={() => (onClear(), setOpen(false), input.current?.focus())}
            aria-label="Limpar busca"
          >
            ×
          </button>
        )}
      </label>

      {shown && (
        // poucos resultados: prévia embaixo da lista (sem a coluna lateral alta e vazia)
        <div className={cx(styles.panel, list.length <= 2 && styles.compact)} data-lenis-prevent>
          <ul id={`${id}-list`} role="listbox" className={styles.list} aria-label="Sugestões">
            {list.map((p, i) => (
              <li
                key={p.id}
                id={`${id}-${i}`}
                role="option"
                aria-selected={i === Math.max(0, active)}
                className={cx(styles.item, i === Math.max(0, active) && styles.itemOn)}
                // mousedown + preventDefault: o campo não perde o foco antes do clique
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setActive(i)}
                onClick={() => choose(p)}
              >
                <span className={styles.thumb}>
                  <ProductImage product={p} sizes="48px" />
                </span>
                <span className={styles.itemText}>
                  {p.brand && <small>{p.brand}</small>}
                  <span className={styles.itemName}>
                    <Highlight text={p.name} query={value} />
                  </span>
                </span>
                <span className={styles.itemEnd}>
                  {p.inStock ? <Price product={p} /> : <span className={styles.out}>Esgotado</span>}
                </span>
              </li>
            ))}
          </ul>

          {preview && (
            <aside className={styles.preview} aria-live="polite">
              <div className={styles.previewImg}>
                <ProductImage product={preview} sizes="220px" />
                {discount(preview) > 0 && <span className={styles.badge}>-{discount(preview)}%</span>}
              </div>
              <div className={styles.previewInfo}>
                <small>
                  {[preview.brand, preview.category].filter(Boolean).join(" · ")}
                </small>
                <h3>{preview.name}</h3>
                {preview.size && <p className={styles.size}>{preview.size}</p>}
                <Price product={preview} />
                {preview.options.length > 0 && (
                  <p className={styles.options}>
                    <b>{preview.optionLabel || "Opções"}:</b> {preview.options.slice(0, 4).join(", ")}
                    {preview.options.length > 4 && ` +${preview.options.length - 4}`}
                  </p>
                )}
                <p
                  className={cx(
                    styles.stock,
                    !preview.inStock && styles.stockOut,
                    preview.inStock && preview.lowStock && styles.stockLow,
                  )}
                >
                  {!preview.inStock ? "Esgotado" : preview.lowStock ? "Últimas unidades" : "Disponível na loja"}
                </p>
                <button
                  type="button"
                  className={styles.open}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => choose(preview)}
                >
                  Ver produto <span aria-hidden="true">→</span>
                </button>
              </div>
            </aside>
          )}
        </div>
      )}
    </div>
  );
}
