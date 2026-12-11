"use client";

import { useEffect, useId, useRef, useState } from "react";
import { SORTS, type Sort } from "@/lib/catalog/state";
import { cx } from "@/lib/cx";
import styles from "./CatalogBrowser.module.css";

/**
 * Ordenação: só organiza a lista, nunca tira produto dela.
 * "select" na barra (computador); "list" dentro da gaveta de filtros (celular).
 */
export function ProductSort({
  value,
  onChange,
  variant,
}: {
  value: Sort;
  onChange: (sort: Sort) => void;
  variant: "select" | "list";
}) {
  if (variant === "list") {
    return (
      <div className={styles.group}>
        <h3>Ordenar por</h3>
        <div className={styles.pillList}>
          {SORTS.map((s) => (
            <button
              key={s.value}
              type="button"
              className={cx(styles.pill, value === s.value && styles.pillOn)}
              aria-pressed={value === s.value}
              onClick={() => onChange(s.value)}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
    );
  }
  return <SortMenu value={value} onChange={onChange} />;
}

/** Menu da barra: pílula que abre uma lista arredondada (no lugar do <select> nativo). */
function SortMenu({ value, onChange }: { value: Sort; onChange: (sort: Sort) => void }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const current = SORTS.find((s) => s.value === value) ?? SORTS[0];

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const show = () => {
    setActive(Math.max(0, SORTS.findIndex((s) => s.value === value)));
    setOpen(true);
  };
  const pick = (i: number) => {
    onChange(SORTS[i].value);
    setOpen(false);
    button.current?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        show();
      }
      return;
    }
    if (e.key === "ArrowDown") setActive((i) => (i + 1) % SORTS.length);
    else if (e.key === "ArrowUp") setActive((i) => (i - 1 + SORTS.length) % SORTS.length);
    else if (e.key === "Home") setActive(0);
    else if (e.key === "End") setActive(SORTS.length - 1);
    else if (e.key === "Enter" || e.key === " ") pick(active);
    else if (e.key === "Escape" || e.key === "Tab") return setOpen(false);
    else return;
    e.preventDefault();
  };

  return (
    <div ref={root} className={styles.sort}>
      <button
        ref={button}
        type="button"
        role="combobox"
        className={cx(styles.sortBtn, open && styles.sortBtnOpen)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        aria-label={`Ordenar por: ${current.label}`}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
      >
        {current.label}
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {open && (
        <ul id={listId} role="listbox" aria-label="Ordenar por" className={styles.sortMenu}>
          {SORTS.map((s, i) => {
            const on = s.value === value;
            return (
              <li
                key={s.value}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={on}
                className={cx(styles.sortOption, i === active && styles.sortOptionActive, on && styles.sortOptionOn)}
                onPointerEnter={() => setActive(i)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => pick(i)}
              >
                {s.label}
                {on && (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="m5 12.5 4.5 4.5L19 7.5" />
                  </svg>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
