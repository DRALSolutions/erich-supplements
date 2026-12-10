import { cx } from "@/lib/cx";
import styles from "./QtyStepper.module.css";

/** Botões − quantidade + */
export function QtyStepper({
  value,
  onChange,
  label,
  min = 1,
  max = 20,
  small,
}: {
  value: number;
  onChange: (qty: number) => void;
  label: string;
  min?: number;
  max?: number;
  small?: boolean;
}) {
  return (
    <div
      className={cx(styles.stepper, small && styles.small)}
      role="group"
      aria-label={`Quantidade de ${label}`}
    >
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label="Diminuir"
      >
        −
      </button>
      <output aria-live="polite">{value}</output>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label="Aumentar"
      >
        +
      </button>
    </div>
  );
}
