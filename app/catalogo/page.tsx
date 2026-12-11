import type { Metadata } from "next";
import { Suspense } from "react";
import { site } from "@/data/site";
import { getCatalog } from "@/lib/catalog/get-catalog";
import { Footer } from "@/components/layout/Footer/Footer";
import { CartProvider } from "@/components/catalog/CartProvider";
import { CatalogHeader } from "@/components/catalog/CatalogHeader/CatalogHeader";
import { CatalogHero } from "@/components/catalog/CatalogHero/CatalogHero";
import { CatalogBrowserFromUrl, CatalogBrowserStatic } from "@/components/catalog/CatalogBrowser/CatalogBrowser";
import { CatalogHelp } from "@/components/catalog/CatalogHelp/CatalogHelp";
import { CartDrawer, CartNotice } from "@/components/catalog/CartDrawer/CartDrawer";
import { StackPin } from "@/components/effects/StackPin";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: `Catálogo | ${site.name}`,
  description:
    "Catálogo da Erich Supplements: whey, creatina, pré-treino, snacks proteicos e a Linha Erich. Monte sua sacola e peça pelo WhatsApp. Retirada em Porciúncula/RJ ou entrega na região.",
};

/**
 * /catalogo — produtos lidos da planilha do Google Sheets (lib/catalog/get-catalog.ts).
 * A lista fica em cache e entra no HTML estático; busca e filtros rodam no navegador, pela URL.
 */
export default async function CatalogPage() {
  const catalog = await getCatalog();

  return (
    <CartProvider products={catalog.products}>
      <div className={styles.page}>
        <CatalogHeader />
        <main>
          <CatalogHero catalog={catalog} />
          <Suspense fallback={<CatalogBrowserStatic catalog={catalog} />}>
            <CatalogBrowserFromUrl catalog={catalog} />
          </Suspense>
        </main>
        {/* fechamento: o "Não achou?" fica preso e o rodapé sobe por cima dele (computador) */}
        <div>
          <StackPin>
            <CatalogHelp />
          </StackPin>
          <div className={styles.over}>
            <Footer />
          </div>
        </div>
        <CartDrawer />
        <CartNotice />
      </div>
    </CartProvider>
  );
}
