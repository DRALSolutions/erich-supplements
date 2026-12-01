import { links } from "@/data/site";
import { Button, ButtonGroup } from "@/components/ui/Button/Button";
import styles from "./FinalCta.module.css";

export function FinalCta() {
  return (
    <section className={styles.final} id="contato">
      <h2 className={styles.title} data-reveal>
        <span>Bora</span>
        <span>
          <em>evoluir?</em>
        </span>
      </h2>
      <div data-reveal>
        <ButtonGroup center>
          <Button href={links.catalog} external size="lg">
            Ver catálogo ↗
          </Button>
          <Button href={links.instagram} external variant="ghost" size="lg">
            Instagram
          </Button>
        </ButtonGroup>
      </div>
    </section>
  );
}
