"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import styles from "./About.module.css";

const SRC = "/images/personalizados/pote-erich-whey.webp";

/**
 * Pote Erich Whey interativo: inclina em 3D seguindo o mouse, com um reflexo de luz
 * que corre pelo rótulo; entra girando quando aparece na tela e flutua parado.
 */
export function TubShowcase() {
  const area = useRef<HTMLElement>(null);
  const tilt = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = area.current;
    const t = tilt.current;
    if (!el || !t) return;

    // entra girando quando a seção aparece
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add(styles.tubIn);
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => io.disconnect();

    // inclinação suave (mola) em direção ao mouse
    let tx = 0,
      ty = 0,
      x = 0,
      y = 0,
      raf = 0;
    const tick = () => {
      x += (tx - x) * 0.12;
      y += (ty - y) * 0.12;
      t.style.setProperty("--rx", `${(-y * 14).toFixed(2)}deg`);
      t.style.setProperty("--ry", `${(x * 18).toFixed(2)}deg`);
      t.style.setProperty("--mx", `${((x + 1) * 50).toFixed(1)}%`);
      t.style.setProperty("--my", `${((y + 1) * 50).toFixed(1)}%`);
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(tick) : 0;
    };
    const start = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
      ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
      el.classList.add(styles.tubHover);
      start();
    };
    const onLeave = () => {
      tx = ty = 0;
      el.classList.remove(styles.tubHover);
      start();
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <figure ref={area} className={styles.owner} data-reveal>
      <span className={styles.glow} aria-hidden="true" />
      <div ref={tilt} className={styles.tilt}>
        <div className={styles.float}>
          <Image
            className={styles.tub}
            src={SRC}
            alt="Pote de Whey Protein da Erich Supplements"
            fill
            sizes="(max-width: 860px) 60vw, 28vw"
          />
          {/* reflexo de luz recortado no formato do pote */}
          <span
            className={styles.shine}
            aria-hidden="true"
            style={{ maskImage: `url(${SRC})`, WebkitMaskImage: `url(${SRC})` }}
          />
        </div>
      </div>
    </figure>
  );
}
