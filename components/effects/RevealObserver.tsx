"use client";

import { useEffect } from "react";

/**
 * Faz os elementos com o atributo `data-reveal` aparecerem ao entrar na tela.
 * Basta colocar `data-reveal` em qualquer elemento.
 */
export function RevealObserver() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );

    document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el, i) => {
      el.style.setProperty("--reveal-delay", `${(i % 4) * 70}ms`);
      io.observe(el);
    });

    return () => io.disconnect();
  }, []);

  return null;
}
