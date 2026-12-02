import type { Metadata, Viewport } from "next";
import { Anton, Archivo, DM_Sans, Inter } from "next/font/google";
import { site } from "@/data/site";
import { SmoothScroll } from "@/components/effects/SmoothScroll";
import "./globals.css";

// Archivo expandida (eixo de largura "wdth") para os títulos
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["wdth"],
});

// Anton (condensada) para os títulos gigantes + DM Sans para os textos das seções novas
const anton = Anton({
  variable: "--font-anton",
  subsets: ["latin"],
  weight: "400",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: site.title,
  description: site.description,
  icons: { icon: site.logo },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${archivo.variable} ${inter.variable} ${anton.variable} ${dmSans.variable}`}>
      <body>
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
