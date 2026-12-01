import Image from "next/image";
import { links, site, storeHighlights } from "@/data/site";
import { Button } from "@/components/ui/Button/Button";
import { Container } from "@/components/ui/Container/Container";
import { Section } from "@/components/ui/Section/Section";
import { Eyebrow, Lead, Title } from "@/components/ui/Typography/Typography";
import styles from "./Store.module.css";

export function Store() {
  return (
    <Section id="loja">
      <Container className={styles.store}>
        <figure className={styles.photo} data-reveal>
          <Image
            src="/images/loja.webp"
            alt="Interior da loja Erich Supplements com prateleiras de suplementos"
            width={493}
            height={630}
            sizes="(max-width: 860px) 420px, 40vw"
          />
          <figcaption>
            {site.address.street} · {site.address.unit}
          </figcaption>
        </figure>

        <div className={styles.text} data-reveal>
          <Eyebrow>A loja</Eyebrow>
          <Title>
            Mantendo o nível <em>que você merece.</em>
          </Title>
          <Lead className={styles.lead}>
            Um espaço pensado pra quem leva o treino a sério. Aqui você encontra as melhores marcas, recebe
            orientação de quem vive a rotina de treino e sai com o suplemento certo para o seu objetivo.
          </Lead>
          <ul className={styles.checks}>
            {storeHighlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <Button href={links.maps} external variant="ghost">
            Como chegar ↗
          </Button>
        </div>
      </Container>
    </Section>
  );
}
