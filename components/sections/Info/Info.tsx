import { BrandStrip } from "@/components/ui/BrandStrip/BrandStrip";
import { links, site } from "@/data/site";
import { OpeningHours, StoreStatus } from "./OpeningHours";
import styles from "./Info.module.css";

/** Visite: faixa da marca no topo; palavra gigante + status ao vivo; à direita horários e endereço. */
export function Info() {
  const { street, unit, city } = site.address;

  return (
    <>
      {/* faixa fina da marca no topo da seção */}
      <BrandStrip />
      <section className={styles.info} id="visite">
      <div className={styles.left}>
        <h2 className={styles.title}>Visite</h2>
        <StoreStatus />
      </div>

      <div className={styles.cards}>
        <div className={styles.card} data-reveal>
          <h3>Horários</h3>
          <OpeningHours />
        </div>

        <div className={`${styles.card} ${styles.dark}`} id="entregas" data-reveal>
          <h3>Endereço</h3>
          <address>
            {street}
            <br />
            {unit} · {city}
          </address>
          <div className={styles.actions}>
            <a className={styles.primary} href={links.maps} target="_blank" rel="noopener">
              Abrir no mapa ↗
            </a>
            <a className={styles.secondary} href={links.whatsapp} target="_blank" rel="noopener">
              Pedir com entrega ↗
            </a>
          </div>
        </div>
      </div>
      </section>
    </>
  );
}
