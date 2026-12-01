import { Header } from "@/components/layout/Header/Header";
import { Footer } from "@/components/layout/Footer/Footer";
import { WhatsAppFloat } from "@/components/layout/WhatsAppFloat/WhatsAppFloat";
import { TubScene } from "@/components/three/TubScene";
import { RevealObserver } from "@/components/effects/RevealObserver";
import { Hero } from "@/components/sections/Hero/Hero";
import { BrandsMarquee } from "@/components/sections/BrandsMarquee/BrandsMarquee";
import { Inside } from "@/components/sections/Inside/Inside";
import { Categories } from "@/components/sections/Categories/Categories";
import { Products } from "@/components/sections/Products/Products";
import { Store } from "@/components/sections/Store/Store";
import { Visit } from "@/components/sections/Visit/Visit";
import { FinalCta } from "@/components/sections/FinalCta/FinalCta";

export default function Home() {
  return (
    <>
      {/* Pote 3D: camada fixa por cima da página que segue os pontos de parada (TubAnchor) */}
      <TubScene />

      <Header />

      <main>
        <Hero />
        <BrandsMarquee />
        <Inside />
        <Categories />
        <Products />
        <Store />
        <Visit />
        <FinalCta />
      </main>

      <Footer />
      <WhatsAppFloat />
      <RevealObserver />
    </>
  );
}
