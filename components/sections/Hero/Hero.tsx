import Image from "next/image";
import { heroPhoto, links, site } from "@/data/site";
import { PhotoSlot } from "@/components/ui/PhotoSlot/PhotoSlot";
import styles from "./Hero.module.css";

const notes = [
  { n: "01", title: "Loja física", text: `${site.address.street} · ${site.address.unit}, ${site.address.city}` },
  { n: "02", title: "Só originais", text: "As melhores marcas, com procedência e nota." },
  { n: "03", title: "Entrega na região", text: "Peça pelo catálogo ou WhatsApp e receba em casa." },
] as const;

/** Hero tipográfico: frase gigante com fotos nas linhas + notas. */
export function Hero() {
  return (
    <section className={styles.hero} id="inicio">
      <h1 className={styles.title}>
        <span className={styles.line}>
          Treino
          <span className={styles.pill} aria-hidden="true">
            <Image src="/images/loja-hero.webp" alt="" fill sizes="30vw" priority />
          </span>
          sério
        </span>
        <span className={styles.line}>
          pede
          <span className={`${styles.pill} ${styles.pillSmall}`} aria-hidden="true">
            <Image src="/images/categorias/whey-morango.webp" alt="" fill sizes="20vw" priority />
          </span>
          suplemento
        </span>
        <span className={styles.line}>
          sério.
          <a className={styles.go} href={links.catalog} target="_blank" rel="noopener">
            <span>Ver catálogo</span>
            <span aria-hidden="true">↗</span>
          </a>
        </span>
      </h1>

      <ul className={styles.notes}>
        {notes.map((note) => (
          <li key={note.n}>
            <span className={styles.n}>({note.n})</span>
            <strong>{note.title}</strong>
            <p>{note.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Foto grande da loja logo abaixo do hero, de ponta a ponta. */
export function HeroPhoto() {
  return <PhotoSlot photo={heroPhoto} className={styles.bigPhoto} sizes="100vw" priority />;
}
