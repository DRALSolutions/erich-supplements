import styles from "./BrandStrip.module.css";

const items = ["Erich Supplements", "Suplementos originais", "Porciúncula/RJ", "Entrega na região", "Feita por quem treina"];

/** Faixa fina da marca, de ponta a ponta, com o texto passando em loop. */
export function BrandStrip() {
  // o conteúdo é repetido 2x para o loop não ter "buraco"
  const row = (hidden: boolean) => (
    <div className={styles.row} aria-hidden={hidden || undefined}>
      {items.map((t) => (
        <span key={t} className={styles.item}>
          {t}
          <span className={styles.star} aria-hidden="true">
            ✦
          </span>
        </span>
      ))}
    </div>
  );

  return (
    <div className={styles.strip}>
      <div className={styles.track}>
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
