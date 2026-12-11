import { links, site } from "@/data/site";
import { whatsappLink } from "@/lib/catalog/format";
import styles from "./CatalogHelp.module.css";

const contacts = [
  {
    label: "Perguntar no WhatsApp",
    detail: "Pergunte por sabor, marca ou tamanho",
    href: whatsappLink("Olá! Estou procurando um produto que não achei no catálogo do site."),
    primary: true,
  },
  { label: "Instagram", detail: site.instagramHandle, href: links.instagram },
  { label: "Como chegar", detail: `${site.address.street}, ${site.address.city}`, href: links.maps },
];

/** Fecho do catálogo: "não achou?" + lista de contatos (mesma linguagem do fechamento da home). */
export function CatalogHelp() {
  return (
    <section className={styles.help}>
      <span className={styles.word} aria-hidden="true">
        Dúvidas
      </span>

      <div className={styles.inner}>
        <div className={styles.head}>
          <h2 className={styles.title}>
            Não achou?
            <br />
            <em>A loja tem mais.</em>
          </h2>
          <p>Nem tudo da prateleira está no site. Fala com a gente que a gente procura pra você.</p>
        </div>

        <ul className={styles.list}>
          {contacts.map((c) => (
            <li key={c.label}>
              <a href={c.href} target="_blank" rel="noopener" className={c.primary ? styles.primary : undefined}>
                <span className={styles.label}>{c.label}</span>
                <span className={styles.detail}>{c.detail}</span>
                <span className={styles.arrow} aria-hidden="true">
                  ↗
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
