"use client";

import { useSyncExternalStore } from "react";
import { openingHours } from "@/data/site";
import { cx } from "@/lib/cx";
import styles from "./Info.module.css";

// a hora muda: reavalia a cada minuto
const subscribe = (cb: () => void) => {
  const id = window.setInterval(cb, 60_000);
  return () => window.clearInterval(id);
};
const minuteKey = () => Math.floor(Date.now() / 60_000);

type Row = (typeof openingHours)[number];
const rowFor = (day: number): Row | undefined =>
  openingHours.find((r) => (r.days as readonly number[]).includes(day));
/** "9h – 16h" -> [9, 16] (null se fechado) */
const range = (row?: Row): [number, number] | null => {
  if (!row || ("closed" in row && row.closed)) return null;
  const m = row.hours.match(/(\d+)h\D+(\d+)h/);
  return m ? [Number(m[1]), Number(m[2])] : null;
};

function status(now: Date) {
  const day = now.getDay();
  const h = now.getHours() + now.getMinutes() / 60;
  const today = range(rowFor(day));
  if (today && h >= today[0] && h < today[1]) return { open: true, text: `Aberto agora · fecha às ${today[1]}h` };
  if (today && h < today[0]) return { open: false, text: `Fechado agora · abre hoje às ${today[0]}h` };
  for (let i = 1; i <= 7; i++) {
    const next = range(rowFor((day + i) % 7));
    if (next) return { open: false, text: `Fechado agora · abre ${i === 1 ? "amanhã" : "segunda"} às ${next[0]}h` };
  }
  return { open: false, text: "Fechado agora" };
}

/** Selo "Aberto agora / Fechado agora" (calculado no navegador). */
export function StoreStatus() {
  const key = useSyncExternalStore<number | null>(subscribe, minuteKey, () => null);
  if (key === null) return <p className={styles.status}>&nbsp;</p>;
  const s = status(new Date());
  return (
    <p className={cx(styles.status, s.open && styles.open)}>
      <span className={styles.statusDot} aria-hidden="true" />
      {s.text}
    </p>
  );
}

/** Lista de horários; o dia de hoje ganha uma etiqueta discreta "hoje". */
export function OpeningHours() {
  const key = useSyncExternalStore<number | null>(subscribe, minuteKey, () => null);
  const today = key === null ? null : new Date().getDay();

  return (
    <ul className={styles.hours}>
      {openingHours.map((row) => {
        const isToday = today !== null && (row.days as readonly number[]).includes(today);
        return (
          <li key={row.label} className={cx("closed" in row && row.closed && styles.closed, isToday && styles.today)}>
            <span>
              {row.label}
              {isToday && <em className={styles.todayTag}>hoje</em>}
            </span>
            <strong>{row.hours}</strong>
          </li>
        );
      })}
    </ul>
  );
}
