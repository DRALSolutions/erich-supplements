import { Header } from "@/components/layout/Header/Header";
import { Footer } from "@/components/layout/Footer/Footer";
import { WhatsAppFloat } from "@/components/layout/WhatsAppFloat/WhatsAppFloat";
import { RevealObserver } from "@/components/effects/RevealObserver";
import { HeroStack } from "@/components/sections/Hero/Hero";
import { Products } from "@/components/sections/Products/Products";
import { Categories } from "@/components/sections/Categories/Categories";
import { About } from "@/components/sections/About/About";
import { Info } from "@/components/sections/Info/Info";
import { Gallery } from "@/components/sections/Gallery/Gallery";
import { FinalCta } from "@/components/sections/FinalCta/FinalCta";
import styles from "./page.module.css";

export default function Home() {
  return (
    <>
      <Header />

      <main>
        <HeroStack />
        <Products />
        <Categories />
        <About />
        <Gallery />
        <Info />
      </main>

      {/* transição empilhada no final: "Bora evoluir?" fica parada e o rodapé sobe por cima */}
      <div className={styles.endStack}>
        <FinalCta />
        <Footer />
      </div>
      <WhatsAppFloat />
      <RevealObserver />
    </>
  );
}
