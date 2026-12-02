import { galleryPhotos } from "@/data/site";
import { PhotoSlot } from "@/components/ui/PhotoSlot/PhotoSlot";
import styles from "./Gallery.module.css";

/** Por dentro da loja: mosaico de fotos (marcadores até as fotos chegarem). */
export function Gallery() {
  return (
    <section className={styles.gallery} id="galeria">
      <header className={styles.head}>
        <h2 className={styles.title}>Por dentro da loja</h2>
        <p>Um espaço pensado pra quem treina: prateleiras organizadas, atendimento no balcão e produto na hora.</p>
      </header>

      <div className={styles.mosaic}>
        {galleryPhotos.map((photo, i) => (
          <PhotoSlot
            key={photo.label}
            photo={photo}
            className={styles.cell}
            sizes={i === 0 ? "100vw" : "(max-width: 760px) 100vw, 50vw"}
          />
        ))}
      </div>
    </section>
  );
}
