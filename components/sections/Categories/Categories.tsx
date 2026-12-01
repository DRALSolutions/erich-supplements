import { categories } from "@/data/site";
import { Container } from "@/components/ui/Container/Container";
import { Section, SectionHeader } from "@/components/ui/Section/Section";
import { Thin, Title } from "@/components/ui/Typography/Typography";
import { CategoryTile } from "./CategoryTile";
import styles from "./Categories.module.css";

export function Categories() {
  return (
    <Section id="categorias" className={styles.section}>
      <Container>
        <SectionHeader>
          <Title>
            <Thin>Tudo pro seu</Thin>
            <em>objetivo.</em>
          </Title>
        </SectionHeader>
      </Container>

      {/* cards de ponta a ponta da tela (fora do Container) */}
      <div className={styles.bento}>
        {categories.map((category, i) => (
          <CategoryTile key={category.title.join(" ")} category={category} index={i + 1} />
        ))}
      </div>
    </Section>
  );
}
