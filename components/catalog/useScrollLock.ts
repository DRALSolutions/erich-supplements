"use client";

import { useEffect } from "react";
import { useLenis } from "lenis/react";

// quantos painéis estão abertos: ao passar do produto para a sacola, um abre antes de o outro fechar
let open = 0;

/** Trava a rolagem da página (e o Lenis) enquanto houver algum painel aberto. */
export function useScrollLock(locked: boolean) {
  const lenis = useLenis();
  useEffect(() => {
    if (!locked) return;
    open++;
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    return () => {
      if (--open > 0) return;
      document.documentElement.style.overflow = "";
      lenis?.start();
    };
  }, [locked, lenis]);
}
