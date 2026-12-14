import { categories } from "@/data/site";
import { getCatalog } from "@/lib/catalog/get-catalog";
import { Container } from "@/components/ui/Container/Container";
import { Section, SectionHeader } from "@/components/ui/Section/Section";
import { Thin, Title } from "@/components/ui/Typography/Typography";
import { CategoryTile } from "./CategoryTile";
import styles from "./Categories.module.css";

/** Fotos dos cards: coluna "Imagem" da aba Categorias. Se a planilha falhar, os cards ficam sem foto. */
export async function sheetImages(): Promise<Record<string, string>> {
  try {
    return (await getCatalog()).categoryImages;
  } catch {
    return {};
  }
}

export async function Categories() {
  const images = await sheetImages();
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
          <CategoryTile
            key={category.title.join(" ")}
            category={category}
            sheetImage={images[category.slug]}
            index={i + 1}
          />
        ))}
      </div>
    </Section>
  );
}
