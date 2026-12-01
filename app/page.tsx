import { Header } from "@/components/layout/Header/Header";
import { Footer } from "@/components/layout/Footer/Footer";
import { WhatsAppFloat } from "@/components/layout/WhatsAppFloat/WhatsAppFloat";
import { RevealObserver } from "@/components/effects/RevealObserver";
import { Hero, HeroPhoto } from "@/components/sections/Hero/Hero";
import { Products } from "@/components/sections/Products/Products";
import { Categories } from "@/components/sections/Categories/Categories";
import { About } from "@/components/sections/About/About";
import { Info } from "@/components/sections/Info/Info";
import { Gallery } from "@/components/sections/Gallery/Gallery";
import { FinalCta } from "@/components/sections/FinalCta/FinalCta";

export default function Home() {
  return (
    <>
      <Header />

      <main>
        <Hero />
        <HeroPhoto />
        <Products />
        <Categories />
        <About />
        <Gallery />
        <Info />
        <FinalCta />
      </main>

      <Footer />
      <WhatsAppFloat />
      <RevealObserver />
    </>
  );
}
