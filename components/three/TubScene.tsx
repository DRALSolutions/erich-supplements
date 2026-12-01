"use client";

import { useEffect, useRef } from "react";
import styles from "./TubScene.module.css";

/**
 * Camada fixa com o pote 3D por cima da página.
 * O Three.js só é baixado no navegador (import dinâmico); sem WebGL a página
 * continua mostrando a foto do produto.
 */
export function TubScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let dispose: (() => void) | undefined;
    let cancelled = false;

    import("./tub-engine")
      .then(({ createTubScene }) => {
        if (cancelled || !canvasRef.current) return;
        dispose = createTubScene(canvasRef.current);
      })
      .catch((e) => console.warn("3D indisponível, usando foto:", e));

    return () => {
      cancelled = true;
      dispose?.();
    };
  }, []);

  return <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />;
}
