import { links, site } from "@/data/site";
import styles from "./FinalCta.module.css";

const contacts = [
  { label: "Chamar no WhatsApp", detail: "Resposta rápida", href: links.whatsapp, primary: true },
  { label: "Ver catálogo", detail: "Todos os produtos", href: links.catalog },
  { label: "Instagram", detail: site.instagramHandle, href: links.instagram },
  { label: "Como chegar", detail: `${site.address.street}, ${site.address.city}`, href: links.maps },
] as const;

/** Fechamento escuro: frase grande à esquerda e lista de contatos à direita. */
export function FinalCta() {
  return (
    <section className={styles.final} id="contato">
      <span className={styles.word} aria-hidden="true">
        Evoluir
      </span>

      <div className={styles.inner}>
        <h2 className={styles.title} data-reveal>
          <span className={styles.first}>Bora evoluir?</span> Fala com a gente e sai com o suplemento certo pro seu
          objetivo.
        </h2>

        <ul className={styles.list} data-reveal>
          {contacts.map((c) => (
            <li key={c.label}>
              <a
                href={c.href}
                {...(c.href.startsWith("/") ? {} : { target: "_blank", rel: "noopener" })}
                className={"primary" in c && c.primary ? styles.primary : undefined}
              >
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
