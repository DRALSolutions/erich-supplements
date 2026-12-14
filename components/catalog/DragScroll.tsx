"use client";

import { useRef, type ComponentProps, type PointerEvent, type MouseEvent } from "react";

/** distância (px) a partir da qual o gesto vira arrasto e o clique é cancelado */
const THRESHOLD = 6;

/**
 * Faixa com rolagem lateral que também dá para arrastar com o mouse (no desktop).
 * Toque e trackpad continuam com a rolagem nativa; só o mouse ganha o arrasto.
 * Um arrasto não conta como clique, então os links dentro não abrem sem querer.
 */
export function DragScroll({ style, ...props }: ComponentProps<"nav">) {
  const ref = useRef<HTMLElement>(null);
  const drag = useRef({ active: false, moved: false, x: 0, left: 0 });

  function onPointerDown(e: PointerEvent<HTMLElement>) {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse" || e.button !== 0) return;
    if (el.scrollWidth <= el.clientWidth) return; // nada para rolar
    drag.current = { active: true, moved: false, x: e.clientX, left: el.scrollLeft };
  }

  function onPointerMove(e: PointerEvent<HTMLElement>) {
    const el = ref.current;
    const d = drag.current;
    if (!el || !d.active) return;
    const dx = e.clientX - d.x;
    if (!d.moved) {
      if (Math.abs(dx) < THRESHOLD) return;
      d.moved = true;
      el.setPointerCapture(e.pointerId);
      el.style.cursor = "grabbing";
    }
    el.scrollLeft = d.left - dx;
  }

  function onPointerUp(e: PointerEvent<HTMLElement>) {
    const el = ref.current;
    const d = drag.current;
    if (!el || !d.active) return;
    d.active = false;
    if (!d.moved) return;
    if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
    el.style.cursor = "";
  }

  function onClickCapture(e: MouseEvent<HTMLElement>) {
    if (drag.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      drag.current.moved = false;
    }
  }

  return (
    <nav
      {...props}
      ref={ref}
      style={{ cursor: "grab", ...style }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onClickCapture={onClickCapture}
      // sem isso o navegador começa a "arrastar o link/foto" e o gesto morre
      onDragStart={(e) => e.preventDefault()}
    />
  );
}
