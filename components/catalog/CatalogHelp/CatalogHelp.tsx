import { links } from "@/data/site";
import { whatsappLink } from "@/lib/catalog/format";
import styles from "./CatalogHelp.module.css";

/** Fecho do catálogo: "não achou?" com atalhos para falar com a loja. */
export function CatalogHelp() {
  return (
    <section className={styles.help}>
      <h2 className={styles.title}>
        Não achou?
        <br />
        <em>A loja tem mais.</em>
      </h2>
      <div className={styles.side}>
        <p>
          Nem tudo da prateleira está no site. Pergunte pelo sabor, marca ou
          tamanho que você procura.
        </p>
        <div className={styles.actions}>
          <a
            className={styles.primary}
            href={whatsappLink(
              "Olá! Estou procurando um produto que não achei no catálogo do site.",
            )}
            target="_blank"
            rel="noopener"
          >
            Perguntar no WhatsApp ↗
          </a>
          <a
            className={styles.ghost}
            href={links.instagram}
            target="_blank"
            rel="noopener"
          >
            Instagram ↗
          </a>
          <a
            className={styles.ghost}
            href={links.maps}
            target="_blank"
            rel="noopener"
          >
            Como chegar ↗
          </a>
        </div>
      </div>
    </section>
  );
}
