"use client";

import Image, { type ImageLoaderProps, type ImageProps } from "next/image";

/** larguras pedidas ao Cloudinary: poucas, para cada foto gerar poucas versões */
const WIDTHS = [160, 320, 480, 640, 960, 1280];

const CLOUDINARY = /^https?:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\//;

/** Coloca a largura no link do Cloudinary (e troca o f_auto/q_auto que já estiver nele). */
function cloudinaryLoader({ src, width }: ImageLoaderProps) {
  const w = WIDTHS.find((step) => step >= width) ?? WIDTHS[WIDTHS.length - 1];
  return src.replace(/\/upload\/(?:[fq]_auto[,/])*/, `/upload/f_auto,q_auto,c_limit,w_${w}/`);
}

/**
 * Foto que vem da planilha. No Cloudinary, pede o tamanho em que ela aparece na tela
 * (o original chega a 3 MB); de outros sites, o link entra direto, sem precisar liberar domínio.
 * Fotos do próprio site (/images/…) passam pela otimização do Next.
 */
export function SheetImage({ alt, ...props }: ImageProps & { src: string }) {
  const cloudinary = CLOUDINARY.test(props.src);
  return (
    <Image
      {...props}
      alt={alt}
      loader={cloudinary ? cloudinaryLoader : undefined}
      unoptimized={!cloudinary && /^https?:\/\//.test(props.src)}
    />
  );
}
