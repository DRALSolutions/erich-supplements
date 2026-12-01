import { links, site } from "@/data/site";
import { OpeningHours } from "./OpeningHours";
import styles from "./Info.module.css";

/** Visite: palavra gigante + horários e endereço lado a lado. */
export function Info() {
  const { street, unit, city } = site.address;

  return (
    <section className={styles.info} id="visite">
      <h2 className={styles.title}>Visite</h2>

      <div className={styles.cols}>
        <div className={styles.col} data-reveal>
          <h3>Horários</h3>
          <OpeningHours />
        </div>

        <div className={styles.col} id="entregas" data-reveal>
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
  );
}
