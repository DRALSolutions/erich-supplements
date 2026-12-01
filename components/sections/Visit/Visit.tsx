import { links, site } from "@/data/site";
import { Button } from "@/components/ui/Button/Button";
import { Container } from "@/components/ui/Container/Container";
import { Section } from "@/components/ui/Section/Section";
import { Eyebrow, TextLink } from "@/components/ui/Typography/Typography";
import { cx } from "@/lib/cx";
import { OpeningHours } from "./OpeningHours";
import styles from "./Visit.module.css";

/** Horários, entregas e endereço. */
export function Visit() {
  const { street, unit, city } = site.address;

  return (
    <Section id="visite" tight>
      <Container className={styles.visit}>
        <div className={cx(styles.card, styles.hoursCard)} data-reveal>
          <Eyebrow>Horário de funcionamento</Eyebrow>
          <OpeningHours />
        </div>

        <div className={cx(styles.card, styles.green)} id="entregas" data-reveal>
          <Eyebrow>Entregas</Eyebrow>
          <h3>Chega rápido até você.</h3>
          <p>Entregamos em Porciúncula e região. Escolha no catálogo online e receba em casa.</p>
          <Button href={links.catalog} external variant="dark">
            Fazer pedido ↗
          </Button>
        </div>

        <div className={cx(styles.card, styles.address)} data-reveal>
          <Eyebrow>Endereço</Eyebrow>
          <address>
            {street}
            <br />
            {unit} · {city}
          </address>
          <TextLink href={links.instagram}>{site.instagramHandle} ↗</TextLink>
        </div>
      </Container>
    </Section>
  );
}
