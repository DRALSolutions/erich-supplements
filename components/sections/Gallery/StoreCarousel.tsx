"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { links, site, storeSlides } from "@/data/site";
import { cx } from "@/lib/cx";
import styles from "./Gallery.module.css";

const COUNT = storeSlides.length;
const INTERVAL = 5500;
const mod = (n: number) => ((n % COUNT) + COUNT) % COUNT;

/**
 * Carrossel sem fim: a foto do meio em destaque e as vizinhas aparecendo dos lados.
 * `pos` cresce sem limite; só as posições em volta dela existem na página, e cada uma
 * mostra o slide `pos % total`. Assim não há "volta" ao passar da última para a primeira.
 */
export function StoreCarousel() {
  const [pos, setPos] = useState(0);
  const [paused, setPaused] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; dx: number } | null>(null);

  useEffect(() => {
    if (paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setPos((p) => p + 1), INTERVAL);
    return () => clearTimeout(t);
  }, [pos, paused]);

  const onDown = (e: PointerEvent) => {
    if (e.button === 0) drag.current = { x: e.clientX, dx: 0 };
  };
  const onMove = (e: PointerEvent) => {
    const d = drag.current;
    const el = ref.current;
    if (!d || !el) return;
    d.dx = e.clientX - d.x;
    // só vira arraste depois de alguns pixels; antes disso ainda pode ser um clique
    if (Math.abs(d.dx) < 6) return;
    if (!el.hasPointerCapture(e.pointerId)) el.setPointerCapture(e.pointerId);
    el.dataset.dragging = "";
    el.style.setProperty("--drag", `${d.dx}px`);
  };
  const onEnd = () => {
    const d = drag.current;
    const el = ref.current;
    drag.current = null;
    if (!d || !el) return;
    delete el.dataset.dragging;
    el.style.removeProperty("--drag");
    if (Math.abs(d.dx) > 50) setPos((p) => p - Math.sign(d.dx));
  };

  // pela bolinha: vai pelo lado mais curto
  const goTo = (i: number) =>
    setPos((p) => {
      const ahead = mod(i - p);
      return p + (ahead > COUNT / 2 ? ahead - COUNT : ahead);
    });

  return (
    <div
      className={styles.carousel}
      role="group"
      aria-roledescription="carrossel"
      aria-label="Fotos da loja"
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div
        ref={ref}
        className={styles.stage}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onEnd}
        onPointerCancel={onEnd}
      >
        {[-3, -2, -1, 0, 1, 2, 3].map((offset) => {
          const k = pos + offset;
          const slide = storeSlides[mod(k)];
          const active = offset === 0;
          return (
            <figure
              key={k}
              className={cx(styles.slide, active && styles.active, slide.layout && styles[slide.layout])}
              style={{ "--offset": offset } as React.CSSProperties}
              aria-hidden={!active}
              onClick={active ? undefined : () => setPos(k)}
            >
              <div className={styles.photo}>
                <Image
                  src={slide.photo.src}
                  alt={slide.photo.alt}
                  fill
                  sizes="(max-width: 860px) 86vw, 58vw"
                  // são poucas fotos: carrega todas já, senão a próxima entra preta e a foto chega no meio da animação
                  loading="eager"
                  // sem passar na frente das fotos que já estão na tela
                  fetchPriority="low"
                  draggable={false}
                  style={{ objectPosition: slide.photo.position }}
                />
              </div>
              <figcaption className={styles.caption}>
                {slide.logo && (
                  <Image className={styles.logo} src={site.logo} alt={site.name} width={1920} height={819} sizes="300px" loading="eager" draggable={false} />
                )}
                <p className={styles.headline}>{slide.headline}</p>
                <div className={styles.info}>
                  <a
                    className={styles.go}
                    {...(slide.cta ? { href: slide.cta.href } : { href: links.maps, target: "_blank", rel: "noopener" })}
                    draggable={false}
                    tabIndex={active ? undefined : -1}
                  >
                    {slide.cta?.label ?? "Como chegar"}
                  </a>
                  <p>
                    <strong>{slide.title}</strong> {slide.text}
                  </p>
                </div>
              </figcaption>
            </figure>
          );
        })}
      </div>

      <div className={styles.dots}>
        {storeSlides.map((s, i) => (
          <button
            key={s.title}
            type="button"
            aria-label={`Foto ${i + 1}: ${s.title}`}
            aria-current={i === mod(pos) || undefined}
            onClick={() => goTo(i)}
          />
        ))}
      </div>
    </div>
  );
}
