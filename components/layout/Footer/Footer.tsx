import Image from "next/image";
import Link from "next/link";
import { companyLine, links, openingHours, privacyChannel, site } from "@/data/site";
import { BackToTop } from "./BackToTop";
import { CurrentYear } from "./CurrentYear";
import styles from "./Footer.module.css";

/** Rodapé: nome gigante, informações em colunas e o dono de costas (camiseta da marca). */
export function Footer() {
  const { street, city } = site.address;

  return (
    <footer className={styles.footer}>
      <div className={styles.main}>
        <div className={styles.info}>
          <p className={styles.brand} aria-label={site.name}>
            <span>Erich</span>
            <span>Supplements</span>
          </p>

          <div className={styles.cols}>
            <div>
              <h3>Loja</h3>
              <address>
                {street}
                <br />
                {city}
              </address>
              <a href={links.maps} target="_blank" rel="noopener">
                Como chegar ↗
              </a>
            </div>
            <div>
              <h3>Horários</h3>
              <ul>
                {openingHours.map((row) => (
                  <li key={row.label}>
                    {row.label}: <strong>{row.hours}</strong>
                  </li>
                ))}
              </ul>
            </div>
            <nav aria-label="Contato e redes">
              <h3>Fale com a gente</h3>
              <a href={links.whatsapp} target="_blank" rel="noopener">
                WhatsApp ↗
              </a>
              <a href={links.instagram} target="_blank" rel="noopener">
                {site.instagramHandle} ↗
              </a>
              <a href={links.catalog}>
                Catálogo online ↗
              </a>
            </nav>
          </div>
        </div>

        <figure className={styles.owner}>
          <span className={styles.disc} aria-hidden="true" />
          {/* sombra do corpo projetada só sobre o disco (recortada no formato dele) */}
          <span className={styles.castShadow} aria-hidden="true">
            <Image src="/images/dono/costas.webp" alt="" width={756} height={1016} sizes="(max-width: 860px) 70vw, 32vw" />
          </span>
          <Image
            className={styles.person}
            src="/images/dono/costas.webp"
            alt="Dono da loja de costas, com ERICH SUPPLEMENTS escrito na camiseta"
            width={756}
            height={1016}
            sizes="(max-width: 860px) 70vw, 32vw"
          />
        </figure>
      </div>

      <div className={styles.legal}>
        <p>{companyLine()}</p>
        <nav aria-label="Informações legais">
          <Link href={links.privacy}>Política de Privacidade</Link>
          <Link href={links.terms}>Termos de Uso</Link>
          <Link href={links.returns}>Trocas e Devoluções</Link>
          <a href={privacyChannel.href} target="_blank" rel="noopener">
            Canal de privacidade (LGPD) ↗
          </a>
        </nav>
      </div>

      <div className={styles.bar}>
        <p>
          © <CurrentYear /> {site.name}. Todos os direitos reservados.
        </p>
        <p className={styles.credit}>
          Site por{" "}
          <a href={links.dral} target="_blank" rel="noopener">
            DRAL Solutions ↗
          </a>
        </p>
        <BackToTop className={styles.toTop} />
      </div>
    </footer>
  );
}
