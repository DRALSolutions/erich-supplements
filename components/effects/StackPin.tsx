"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./StackPin.module.css";

/**
 * Transição empilhada: o bloco rola normalmente até o fim dele encostar na base da tela,
 * fica preso ali e o que vem depois (no mesmo contêiner) sobe por cima — o próximo
 * elemento precisa de `position: relative; z-index: 1` e fundo próprio.
 * Funciona com blocos mais altos que a tela. Só no computador; no celular rola normal.
 */
export function StackPin({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // prende quando a base do bloco chega na base da tela
    const measure = () => el.style.setProperty("--pin-top", `${Math.min(0, window.innerHeight - el.offsetHeight)}px`);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <div ref={ref} className={styles.pin}>
      {children}
    </div>
  );
}
