import Image from "next/image";
import { heroPhotos, links, site } from "@/data/site";
import { PhotoSlot } from "@/components/ui/PhotoSlot/PhotoSlot";
import { HeroFluid } from "@/components/effects/HeroFluid";
import { HeroProducts } from "./HeroProducts";
import styles from "./Hero.module.css";

const notes = [
  { n: "01", title: "Loja física", text: `${site.address.street}, ${site.address.city}` },
  { n: "02", title: "Só originais", text: "As melhores marcas, com procedência e nota." },
  { n: "03", title: "Entrega na região", text: "Peça pelo catálogo ou WhatsApp e receba em casa." },
] as const;

/** Palavra quebrada em letras (cada uma pode ser empurrada pela "água" da hero). */
function Chars({ text }: { text: string }) {
  return (
    <span className={styles.word}>
      {[...text].map((c, i) => (
        <span key={i} className={styles.char} data-ink-char>
          {c}
        </span>
      ))}
    </span>
  );
}

/** Hero tipográfico: frase gigante com fotos nas linhas + notas. */
export function Hero() {
  return (
    <section className={styles.hero} id="inicio">
      <HeroFluid className={styles.fluid} />
      <h1 className={styles.title} data-ink-text>
        <span className={styles.line}>
          <Chars text="Suplementos" />
          <span className={styles.pill} aria-hidden="true">
            <Image src="/images/loja-hero.webp" alt="" fill sizes="30vw" priority />
          </span>
        </span>
        <span className={styles.line}>
          <span className={`${styles.pill} ${styles.pillSmall}`} aria-hidden="true">
            <Image src="/images/categorias/whey-morango.webp" alt="" fill sizes="20vw" priority />
          </span>
          <Chars text="originais" />
        </span>
        <span className={styles.line}>
          <Chars text="pra" />
          <Chars text="treinar." />
          <a className={styles.go} href={links.catalog}>
            <span>Ver catálogo</span>
            <span aria-hidden="true">↗</span>
          </a>
        </span>
      </h1>

      {/* potes de verdade em profundidades diferentes: mostram de cara o que a loja vende */}
      <HeroProducts />

      <ul className={styles.notes} data-ink-text>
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

/** Fotos da loja logo abaixo do hero: à esquerda foto, frase e foto; à direita uma foto inteira. */
function HeroPhotos() {
  const [inside, shelves, front] = heroPhotos;
  return (
    <div className={styles.photos}>
      <PhotoSlot photo={inside} className={styles.inside} sizes="(max-width: 860px) 100vw, 60vw" />
      <div className={styles.statement}>
        <h2>
          Aqui você vê, pega e <em>leva na hora.</em>
        </h2>
        <p>Loja física em {site.address.city}, com as marcas na prateleira e gente que treina pra te orientar.</p>
      </div>
      <PhotoSlot photo={shelves} className={styles.shelves} sizes="(max-width: 860px) 50vw, 60vw" />
      {/* foto deitada num espaço em pé: a largura usada vem da altura (4:3), por isso o `sizes` maior */}
      <PhotoSlot photo={front} className={styles.front} sizes="(max-width: 860px) 90vw, 134vh" />
    </div>
  );
}

/**
 * Transição empilhada: a hero fica parada (sticky) e as fotos da loja sobem por cima dela.
 * O bloco limita até onde a hero fica presa.
 */
export function HeroStack() {
  return (
    <div className={styles.stack}>
      <Hero />
      <HeroPhotos />
    </div>
  );
}
