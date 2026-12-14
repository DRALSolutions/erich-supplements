"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { ProductColor } from "@/data/site";
import { cx } from "@/lib/cx";
import styles from "./BrandCard.module.css";

const INTERVAL = 2600;

/** Um produto em várias cores: troca sozinho até a pessoa escolher uma nas bolinhas. */
export function ColorPicker({ colors, alt }: { colors: ProductColor[]; alt: string }) {
  const [current, setCurrent] = useState(0);
  const [picked, setPicked] = useState(false);

  useEffect(() => {
    if (picked || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setCurrent((c) => (c + 1) % colors.length), INTERVAL);
    return () => clearInterval(t);
  }, [picked, colors.length]);

  return (
    <>
      {colors.map((c, i) => (
        <div key={c.name} className={cx(styles.color, i === current && styles.shown)} aria-hidden={i !== current}>
          <Image
            className={cx(styles.img, styles.tilted)}
            src={c.src}
            alt={`${alt}, cor ${c.name}`}
            fill
            sizes="(max-width: 860px) 60vw, 25vw"
          />
        </div>
      ))}
      <div className={styles.swatches} role="group" aria-label="Cores">
        {colors.map((c, i) => (
          <button
            key={c.name}
            type="button"
            aria-label={c.name}
            aria-pressed={i === current}
            style={{ "--swatch": c.hex } as React.CSSProperties}
            onClick={() => {
              setCurrent(i);
              setPicked(true);
            }}
          />
        ))}
      </div>
    </>
  );
}
