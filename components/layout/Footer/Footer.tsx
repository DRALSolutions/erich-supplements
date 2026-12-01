import Image from "next/image";
import { links, site } from "@/data/site";
import { CurrentYear } from "./CurrentYear";
import styles from "./Footer.module.css";

export function Footer() {
  const { street, unit, city } = site.address;

  return (
    <footer className={styles.footer}>
      <Image className={styles.logo} src={site.logo} alt={site.name} width={150} height={64} />
      <address>
        {street} – {unit} · {city}
      </address>
      <nav className={styles.links} aria-label="Redes">
        <a href={links.instagram} target="_blank" rel="noopener">
          Instagram
        </a>
        <a href={links.whatsapp} target="_blank" rel="noopener">
          WhatsApp
        </a>
      </nav>
      <p>
        © <CurrentYear /> {site.name}
      </p>
    </footer>
  );
}
