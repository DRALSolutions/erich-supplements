import { StoreCarousel } from "./StoreCarousel";
import { ShelfStrip } from "./ShelfStrip";
import styles from "./Gallery.module.css";

/** A loja em imagens: carrossel + faixa do catálogo, tudo na mesma tela e com os textos dentro das fotos. */
export function Gallery() {
  return (
    <section className={styles.gallery} id="galeria" aria-label="Por dentro da loja">
      <StoreCarousel />
      <ShelfStrip />
    </section>
  );
}
