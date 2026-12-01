import { heroStats, links } from "@/data/site";
import { Button, ButtonGroup } from "@/components/ui/Button/Button";
import { TubAnchor } from "@/components/three/TubAnchor";
import { cx } from "@/lib/cx";
import styles from "./Hero.module.css";

export function Hero() {
  return (
    <section className={styles.hero} id="inicio">
      <div className={styles.grid} aria-hidden="true" />
      <div className={styles.glow} aria-hidden="true" />

      <div className={styles.top}>
        <p className={styles.tag}>
          <span className={styles.dot} /> Porciúncula/RJ · Loja física + entrega
        </p>
        <p className={styles.scroll} aria-hidden="true">
          Role <span>↓</span>
        </p>
      </div>

      <h1 className={styles.title} aria-label="Mais força. Mais resultado.">
        <span className={styles.line}>
          <span>Mais</span>
          <span>força.</span>
        </span>
        <span className={cx(styles.line, styles.outline)}>
          <span>Mais</span>
          <span>resultado.</span>
        </span>
      </h1>

      {/* ponto de parada do pote 3D */}
      <TubAnchor className={styles.anchor} u={0.395} screenY={0.56} />

      <div className={styles.bottom}>
        <div className={styles.intro}>
          <p>Suplementos de qualidade com atendimento de quem treina. As melhores marcas em um só lugar.</p>
          <ButtonGroup>
            <Button href={links.catalog} external>
              Comprar agora <span aria-hidden="true">↗</span>
            </Button>
            <Button href="#destaques" variant="ghost">
              Ver produtos
            </Button>
          </ButtonGroup>
        </div>
        <ul className={styles.stats}>
          {heroStats.map((stat) => (
            <li key={stat.label}>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className={styles.hint} aria-hidden="true">
        Arraste o pote para girar · clique para abrir
      </p>
    </section>
  );
}
