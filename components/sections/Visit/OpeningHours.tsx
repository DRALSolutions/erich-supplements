"use client";

import { useSyncExternalStore } from "react";
import { openingHours } from "@/data/site";
import { cx } from "@/lib/cx";
import styles from "./Visit.module.css";

const subscribe = () => () => {};

/** Lista de horários com o dia de hoje destacado (calculado no navegador). */
export function OpeningHours() {
  const today = useSyncExternalStore<number | null>(
    subscribe,
    () => new Date().getDay(),
    () => null,
  );

  return (
    <ul className={styles.hours}>
      {openingHours.map((row) => (
        <li
          key={row.label}
          className={cx(
            "closed" in row && row.closed && styles.closed,
            today !== null && (row.days as readonly number[]).includes(today) && styles.today,
          )}
        >
          <span>{row.label}</span>
          <strong>{row.hours}</strong>
        </li>
      ))}
    </ul>
  );
}
