import Image from "next/image";
import type { StorePhoto } from "@/data/site";
import { cx } from "@/lib/cx";
import styles from "./PhotoSlot.module.css";

type Props = {
  photo: StorePhoto;
  className?: string;
  /** Tamanho que a foto ocupa na tela (para o next/image escolher a resolução). */
  sizes?: string;
  priority?: boolean;
  /** Texto pequeno do marcador (sem foto). */
  note?: string;
};

/**
 * Espaço de foto da loja. Sem `src` mostra um marcador com o nome da foto
 * (para saber qual imagem vai em cada lugar); com `src` mostra a foto preenchendo o espaço.
 */
export function PhotoSlot({ photo, className, sizes = "50vw", priority, note = "Foto da loja em breve" }: Props) {
  return (
    <figure className={cx(styles.slot, !photo.src && styles.empty, className)}>
      {photo.src ? (
        <Image src={photo.src} alt={photo.alt} fill sizes={sizes} priority={priority} />
      ) : (
        <figcaption>
          <span className={styles.icon} aria-hidden="true">
            ◻
          </span>
          <strong>{photo.label}</strong>
          <span>{note}</span>
        </figcaption>
      )}
    </figure>
  );
}
