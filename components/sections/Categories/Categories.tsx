import { categories } from "@/data/site";
import { Container } from "@/components/ui/Container/Container";
import { Section, SectionHeader } from "@/components/ui/Section/Section";
import { Eyebrow, Title } from "@/components/ui/Typography/Typography";
import { CategoryTile } from "./CategoryTile";
import styles from "./Categories.module.css";

export function Categories() {
  return (
    <Section id="categorias">
      <Container>
        <SectionHeader>
          <Eyebrow>Categorias</Eyebrow>
          <Title>
            Tudo pro seu <em>objetivo.</em>
          </Title>
        </SectionHeader>

        <div className={styles.bento}>
          {categories.map((category, i) => (
            <CategoryTile key={category.title.join(" ")} category={category} index={i + 1} />
          ))}
        </div>
      </Container>
    </Section>
  );
}
