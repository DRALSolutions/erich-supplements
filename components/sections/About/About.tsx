import Image from "next/image";
import styles from "./About.module.css";

const stats = [
  { value: "5+", label: "marcas", text: "Integralmédica, Max Titanium, Dark Wolf, Dux, Atlhetica e mais." },
  { value: "100%", label: "originais", text: "Produto lacrado, com procedência e nota. Sem surpresa." },
  { value: "6", label: "dias por semana", text: "De segunda a sábado na loja. No domingo, o catálogo não fecha." },
] as const;

/** Foto do dono à esquerda; manifesto e números à direita (preenchendo a altura). */
export function About() {
  return (
    <section className={styles.about} id="loja">
      <div className={styles.grid}>
        <figure className={styles.owner} data-reveal>
          <Image
            src="/images/dono/frente.webp"
            alt="Dono da Erich Supplements com a camiseta preta da marca"
            width={557}
            height={1014}
            sizes="(max-width: 860px) 80vw, 36vw"
          />
        </figure>

        <div className={styles.side}>
          <p className={styles.manifesto} data-reveal>
            A Erich nasceu de quem vive o treino. Aqui você <mark>não compra no escuro</mark>: a gente explica, compara
            e indica o suplemento certo pro seu objetivo, sempre com <mark>produto original</mark> e preço justo.
          </p>

          <ul className={styles.stats}>
            {stats.map((s) => (
              <li key={s.label} data-reveal>
                <strong>{s.value}</strong>
                <div>
                  <span>{s.label}</span>
                  <p>{s.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
