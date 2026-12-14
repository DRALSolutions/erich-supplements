"use client";

import { useEffect, useRef } from "react";
import { startFluid } from "@/lib/fluid";

/**
 * Camada de "água colorida" atrás do texto da hero.
 * Ouve o mouse na seção inteira (o elemento pai).
 * Desligada no celular/tablet (tela de toque ou estreita) e para quem pede menos movimento.
 */
export function HeroFluid({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const area = canvas?.parentElement;
    if (!canvas || !area) return;
    if (matchMedia("(hover: none), (max-width: 760px), (prefers-reduced-motion: reduce)").matches) return;
    return startFluid(canvas, area);
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
