"use client";

import { useLenis } from "lenis/react";

/**
 * "Voltar ao topo": rola até o início da página em qualquer rota.
 * Usa a rolagem suave do site (Lenis); sem ela (quem pede menos movimento), pula direto.
 */
export function BackToTop({ className }: { className?: string }) {
  const lenis = useLenis();

  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        if (lenis) lenis.scrollTo(0);
        else window.scrollTo({ top: 0 });
        // leva o foco do teclado de volta ao começo da página
        document.querySelector<HTMLElement>("header a, header button")?.focus({ preventScroll: true });
      }}
    >
      Voltar ao topo ↑
    </button>
  );
}
