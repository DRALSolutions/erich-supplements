import { insideNutrition } from "@/data/site";
import { Eyebrow, Lead, Title } from "@/components/ui/Typography/Typography";
import { TubAnchor } from "@/components/three/TubAnchor";
import { Callouts } from "./Callouts";
import styles from "./Inside.module.css";

/** O pote para aqui, abre a tampa e mostra os rótulos nutricionais. */
export function Inside() {
  return (
    <section className={styles.inside} id="pote">
      <TubAnchor className={styles.anchor} u={0.7} lift={1} hold={0.9} screenY={0.54} />

      <div className={styles.sticky}>
        <div className={styles.text}>
          <Eyebrow>Dentro do pote · Whey 100% Pure</Eyebrow>
          <Title>
            Só o que
            <br />
            <em>importa.</em>
          </Title>
          <Lead className={styles.lead}>
            Proteína concentrada do soro do leite, com BCAAs naturalmente presentes e sabor de verdade. Sem
            enrolação.
          </Lead>
          <ul className={styles.chips}>
            {insideNutrition.chips.map((chip) => (
              <li key={chip.label}>
                <strong>{chip.value}</strong> {chip.label}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <Callouts items={insideNutrition.callouts} />
    </section>
  );
}
