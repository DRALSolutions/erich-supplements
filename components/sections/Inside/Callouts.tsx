import { cx } from "@/lib/cx";
import styles from "./Callouts.module.css";

type Callout = { side: "left" | "right"; u: number; v: number; text: string };

/**
 * Rótulos presos ao pote 3D. A posição é calculada pelo tub-engine
 * (u = volta do rótulo, v = altura; 0–1).
 */
export function Callouts({ items }: { items: readonly Callout[] }) {
  return (
    <div className={styles.callouts} aria-hidden="true" data-tub-callouts="">
      {items.map((item) => (
        <div
          key={item.text}
          className={cx(styles.callout, item.side === "left" ? styles.left : styles.right)}
          data-tub-callout=""
          data-u={item.u}
          data-v={item.v}
        >
          <span>{item.text}</span>
        </div>
      ))}
    </div>
  );
}
