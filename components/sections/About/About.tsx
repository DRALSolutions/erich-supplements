import Image from "next/image";
import { brandProducts } from "@/data/site";
import { PhotoSlot } from "@/components/ui/PhotoSlot/PhotoSlot";
import styles from "./About.module.css";

const stats = [
  { value: "5+", label: "marcas top", text: "Integralmédica, Max Titanium, Dark Wolf, Dux e mais." },
  { value: "100%", label: "originais", text: "Lacrado, com procedência e nota." },
  { value: "6", label: "dias por semana", text: "Segunda a sábado na loja." },
] as const;

/**
 * A loja (fundo escuro): pote Erich Whey à esquerda com brilho verde;
 * à direita título, manifesto e números em linha. Embaixo, a Linha Erich em faixa de 4 cards.
 */
export function About() {
  return (
    <section className={styles.about} id="loja">
      <div className={styles.top}>
        <figure className={styles.owner} data-reveal>
          <span className={styles.glow} aria-hidden="true" />
          <Image
            className={styles.tub}
            src="/images/personalizados/pote-erich-whey.webp"
            alt="Pote de Whey Protein da Erich Supplements"
            width={1070}
            height={1470}
            sizes="(max-width: 860px) 60vw, 28vw"
          />
        </figure>

        <div className={styles.text}>
          <p className={styles.eyebrow} data-reveal>
            A loja
          </p>
          <h2 className={styles.title} data-reveal>
            Feita por <br />
            quem <em>treina.</em>
          </h2>
          <p className={styles.manifesto} data-reveal>
            A Erich Supplements nasceu de quem vive o treino. Aqui você <mark>não compra no escuro</mark>: a gente explica,
            compara e indica o suplemento certo pro seu objetivo, sempre com <mark>produto original</mark> e preço justo.
          </p>

          <ul className={styles.stats}>
            {stats.map((s) => (
              <li key={s.label} data-reveal>
                <strong>{s.value}</strong>
                <span>{s.label}</span>
                <p>{s.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className={styles.brand} data-reveal>
        <div className={styles.brandHead}>
          <h3>
            Linha <em>Erich</em>
          </h3>
          <p>Produtos personalizados da loja</p>
        </div>
        <ul className={styles.brandGrid}>
          {brandProducts.map((p) => (
            <li key={p.label}>
              <PhotoSlot photo={p} className={styles.brandPhoto} note="Foto em breve" sizes="(max-width: 860px) 50vw, 25vw" />
              <span>{p.name}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
