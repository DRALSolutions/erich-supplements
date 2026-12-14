"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useScrollLock } from "@/components/catalog/useScrollLock";
import { tribute } from "@/data/site";
import styles from "./Tribute.module.css";

const alt = `Quadro com os votos de sucesso à Erich Supplements, assinado por ${tribute.author}, em ${tribute.date}`;

/** Votos de sucesso da inauguração: quadro solto + trecho; um toque abre o documento inteiro para ler. */
export function Tribute() {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  useScrollLock(open);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <>
      <figure className={styles.tribute} data-reveal>
        <button type="button" className={styles.frame} onClick={() => setOpen(true)} aria-label="Ler os votos de sucesso">
          <Image {...tribute.image} alt={alt} sizes="(max-width: 700px) 60vw, 260px" />
        </button>
        <div className={styles.text}>
          <blockquote>“{tribute.quote}”</blockquote>
          <figcaption>
            <strong>{tribute.author}</strong>
            {tribute.role}, pela inauguração da loja
          </figcaption>
          <button type="button" className={styles.read} onClick={() => setOpen(true)}>
            Ler o documento
          </button>
        </div>
        {/* fecha o lado direito em telas largas (decorativa: o nome da loja já está na página) */}
        <Image className={styles.logo} src="/images/logo-dark.webp" alt="" width={1920} height={819} sizes="(max-width: 1000px) 1px, 26vw" />
      </figure>

      <dialog
        ref={dialog}
        className={styles.dialog}
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === e.currentTarget && setOpen(false)}
        aria-label="Votos de sucesso"
        data-lenis-prevent
      >
        {open && <Image {...tribute.paper} alt={alt} sizes="720px" />}
        <button type="button" className={styles.close} onClick={() => setOpen(false)} aria-label="Fechar">
          ×
        </button>
      </dialog>
    </>
  );
}
