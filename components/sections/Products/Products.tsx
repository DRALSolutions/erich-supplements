import { links, products } from "@/data/site";
import { Container } from "@/components/ui/Container/Container";
import { Section, SectionHeader } from "@/components/ui/Section/Section";
import { Eyebrow, TextLink, Title } from "@/components/ui/Typography/Typography";
import { ProductCard } from "./ProductCard";
import styles from "./Products.module.css";

/** Para adicionar produto: inclua um item em `products` (data/site.ts) e a foto em public/images/produtos. */
export function Products() {
  return (
    <Section tone="cream" id="destaques">
      <Container>
        <SectionHeader row>
          <div>
            <Eyebrow>Os mais pedidos</Eyebrow>
            <Title>
              Direto da <em>prateleira.</em>
            </Title>
          </div>
          <TextLink href={links.catalog}>Ver catálogo completo ↗</TextLink>
        </SectionHeader>

        <div className={styles.grid}>
          {products.map((product) => (
            <ProductCard key={product.name} product={product} />
          ))}
        </div>
      </Container>
    </Section>
  );
}
