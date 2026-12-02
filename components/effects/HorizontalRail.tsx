"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cx } from "@/lib/cx";
import styles from "./HorizontalRail.module.css";

/**
 * Rolagem lateral presa na tela (só no computador):
 * enquanto a página rola para baixo, o bloco fica parado e os itens andam para o lado.
 * Altura do bloco = 1 tela + o quanto a trilha precisa andar.
 * Extras: o card em foco fica em destaque e a trilha "entorta" de leve conforme a velocidade da rolagem.
 * No celular vira uma faixa normal que se arrasta com o dedo.
 *
 * Atenção: nenhum elemento acima pode ter `overflow: hidden` (quebra o "sticky");
 * use `overflow: clip` no lugar.
 */
export function HorizontalRail({
  header,
  children,
  className,
}: {
  header?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const pin = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const p = pin.current;
    const t = track.current;
    if (!p || !t) return;
    const desktop = matchMedia("(min-width: 861px)");
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let distance = 0;
    let raf = 0;
    let x = 0;
    let lastX = 0;
    let skew = 0;

    const focusCards = (progress: number) => {
      // ponto de destaque anda da esquerda para a direita junto com a trilha
      const mid = window.innerWidth * (0.25 + 0.5 * progress);
      Array.from(t.children).forEach((el) => {
        const r = el.getBoundingClientRect();
        const d = Math.abs(r.left + r.width / 2 - mid);
        const k = Math.min(1, d / (window.innerWidth * 0.6));
        (el as HTMLElement).style.setProperty("--focus", (1 - k).toFixed(3));
      });
    };

    const tick = () => {
      raf = 0;
      if (!desktop.matches) {
        const max = t.scrollWidth - t.clientWidth;
        focusCards(max > 0 ? t.scrollLeft / max : 0);
        return;
      }
      const r = p.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, -r.top / (r.height - window.innerHeight || 1)));
      x = -progress * distance;
      // inclinação pela velocidade, voltando ao normal suavemente
      const target = still.matches ? 0 : Math.max(-6, Math.min(6, (x - lastX) * 0.12));
      lastX = x;
      skew += (target - skew) * 0.2;
      if (Math.abs(skew) < 0.01) skew = 0;
      t.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0) skewX(${skew.toFixed(2)}deg)`;
      focusCards(progress);
      if (skew !== 0) raf = requestAnimationFrame(tick);
    };
    const measure = () => {
      if (!desktop.matches) {
        p.style.height = "";
        t.style.transform = "";
        tick();
        return;
      }
      // anda até o fim da trilha encostar na borda direita do bloco
      distance = Math.max(0, t.scrollWidth - p.clientWidth);
      p.style.height = `${window.innerHeight + distance}px`;
      tick();
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(t);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", onScroll, { passive: true });
    t.addEventListener("scroll", onScroll, { passive: true });
    desktop.addEventListener("change", measure);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", onScroll);
      t.removeEventListener("scroll", onScroll);
      desktop.removeEventListener("change", measure);
    };
  }, []);

  return (
    <div ref={pin} className={cx(styles.pin, className)}>
      <div className={styles.sticky}>
        {header}
        <div ref={track} className={styles.track}>
          {children}
        </div>
      </div>
    </div>
  );
}
