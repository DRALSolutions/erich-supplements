"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import styles from "./Hero.module.css";

/**
 * Potes espalhados pela hero em profundidades diferentes.
 * depth: 1 = bem na frente (grande, nítido, acima da tinta); perto de 0 = lá no fundo
 * (pequeno, desfocado, atrás do título). Com o mouse, os da frente se mexem mais (paralaxe).
 */
const tubs = [
  { src: "/images/produtos/dux-whey-concentrado.webp", cls: styles.tubFar, depth: 0.2 },
  { src: "/images/produtos/darkwolf-whey-evolut.webp", cls: styles.tubBack, depth: 0.35 },
  { src: "/images/produtos/dux-whey-isolado.webp", cls: styles.tubMid, depth: 0.55 },
  { src: "/images/produtos/darkwolf-whey-pure.webp", cls: styles.tubFront, depth: 1 },
] as const;

export function HeroProducts() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    const area = root?.parentElement;
    if (!root || !area || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = [...root.querySelectorAll<HTMLElement>("[data-depth]")];
    let tx = 0,
      ty = 0,
      x = 0,
      y = 0,
      raf = 0;
    const tick = () => {
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      items.forEach((el) => {
        const d = Number(el.dataset.depth);
        el.style.translate = `${(x * 40 * d).toFixed(2)}px ${(y * 28 * d).toFixed(2)}px`;
      });
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e: PointerEvent) => {
      const r = area.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    area.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      area.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={ref} className={styles.products} aria-hidden="true">
      {tubs.map((t) => (
        <span key={t.src} className={`${styles.tub} ${t.cls}`} data-depth={t.depth}>
          <Image src={t.src} alt="" width={600} height={824} sizes="(max-width: 760px) 50vw, 22vw" priority={t.depth === 1} />
        </span>
      ))}
    </div>
  );
}
