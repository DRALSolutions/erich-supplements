import Image from "next/image";
import { brandProducts } from "@/data/site";
import { PhotoSlot } from "@/components/ui/PhotoSlot/PhotoSlot";
import { HorizontalRail } from "@/components/effects/HorizontalRail";
import { TubShowcase } from "./TubShowcase";
import { cx } from "@/lib/cx";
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
        <TubShowcase />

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

      {/* Linha Erich: fica presa na tela e os produtos passam para o lado enquanto rola */}
      <HorizontalRail
        className={styles.brand}
        header={
          <div className={styles.brandHead}>
            <h3>
              Linha <em>Erich</em>
            </h3>
            <p>Produtos personalizados da loja</p>
          </div>
        }
      >
        {/* modelo abrindo a vitrine: aponta para os produtos que vêm ao lado */}
        <div className={styles.brandLead}>
          <Image
            src="/images/personalizados/modelo-apontando.webp"
            alt="Modelo vestindo camiseta e bermuda Erich apontando para os produtos da Linha Erich"
            width={763}
            height={1410}
            sizes="(max-width: 860px) 45vw, 22vw"
          />
        </div>
        {brandProducts.map((p) => (
          <div
            key={p.label}
            className={cx(styles.brandItem, p.src && styles.brandFeature, p.angle != null && styles.tilted)}
            style={p.angle != null ? ({ "--angle": `${p.angle}deg` } as React.CSSProperties) : undefined}
          >
            <PhotoSlot photo={p} className={styles.brandPhoto} note="Foto em breve" sizes="(max-width: 860px) 85vw, 60vw" />
            <span>{p.name}</span>
          </div>
        ))}
      </HorizontalRail>
    </section>
  );
}
