"use client";

import { useEffect } from "react";
import { useLenis } from "lenis/react";

/** Trava a rolagem da página (e o Lenis) enquanto um painel está aberto. */
export function useScrollLock(locked: boolean) {
  const lenis = useLenis();
  useEffect(() => {
    if (!locked) return;
    lenis?.stop();
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev;
      lenis?.start();
    };
  }, [locked, lenis]);
}
