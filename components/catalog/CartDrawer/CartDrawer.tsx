"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/data/site";
import {
  finalPrice,
  formatPrice,
  maxQty,
  orderMessage,
  whatsappLink,
  type Delivery,
} from "@/lib/catalog/format";
import { cx } from "@/lib/cx";
import { useCart } from "../CartProvider";
import { useScrollLock } from "../useScrollLock";
import { ProductImage } from "../ProductImage/ProductImage";
import { QtyStepper } from "../QtyStepper/QtyStepper";
import styles from "./CartDrawer.module.css";

/** Sacola lateral: revisa os itens e manda o pedido pronto para o WhatsApp da loja. */
export function CartDrawer() {
  const { lines, count, total, setQty, remove, clear, isOpen, close } =
    useCart();
  const ref = useRef<HTMLDialogElement>(null);
  const [delivery, setDelivery] = useState<Delivery>("retirada");
  const [name, setName] = useState("");
  useScrollLock(isOpen);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={ref}
      className={styles.drawer}
      onClose={close}
      onClick={(e) => e.target === e.currentTarget && close()}
      aria-label="Sacola"
      data-lenis-prevent
    >
      <div className={styles.panel}>
        <header className={styles.head}>
          <h2>
            Sacola <span>{count}</span>
          </h2>
          <button
            type="button"
            className={styles.close}
            onClick={close}
            aria-label="Fechar sacola"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </header>

        {lines.length === 0 ? (
          <div className={styles.empty}>
            <p className={styles.emptyTitle}>Sua sacola está vazia</p>
            <p>Toque no + de um produto para começar o pedido.</p>
            <button type="button" className={styles.ghost} onClick={close}>
              Ver produtos
            </button>
          </div>
        ) : (
          <>
            <ul className={styles.list}>
              {lines.map((l) => (
                <li key={l.key} className={styles.line}>
                  <span className={styles.thumb}>
                    <ProductImage product={l.product} sizes="72px" />
                  </span>
                  <div className={styles.lineInfo}>
                    <p className={styles.lineName}>{l.product.name}</p>
                    <p className={styles.lineMeta}>
                      {[l.product.brand, l.product.size, l.option]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    <div className={styles.lineRow}>
                      <QtyStepper
                        small
                        value={l.qty}
                        min={0}
                        max={
                          maxQty(l.product) -
                          lines
                            .filter(
                              (o) =>
                                o.product.id === l.product.id &&
                                o.key !== l.key,
                            )
                            .reduce((n, o) => n + o.qty, 0)
                        }
                        onChange={(q) => setQty(l.key, q)}
                        label={l.product.name}
                      />
                      <strong>
                        {formatPrice(finalPrice(l.product) * l.qty)}
                      </strong>
                    </div>
                  </div>
                  <button
                    type="button"
                    className={styles.remove}
                    onClick={() => remove(l.key)}
                    aria-label={`Tirar ${l.product.name} da sacola`}
                  >
                    Remover
                  </button>
                </li>
              ))}
            </ul>

            <footer className={styles.foot}>
              <fieldset className={styles.delivery}>
                <legend>Como prefere receber?</legend>
                {(
                  [
                    ["retirada", "Retirar na loja", site.address.city],
                    ["entrega", "Entrega", "Na região, a combinar"],
                  ] as const
                ).map(([value, label, hint]) => (
                  <label
                    key={value}
                    className={cx(
                      styles.choice,
                      delivery === value && styles.chosen,
                    )}
                  >
                    <input
                      type="radio"
                      name="entrega"
                      value={value}
                      checked={delivery === value}
                      onChange={() => setDelivery(value)}
                    />
                    <strong>{label}</strong>
                    <span>{hint}</span>
                  </label>
                ))}
              </fieldset>

              <label className={styles.nameField}>
                <span>Seu nome (opcional)</span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Para a loja saber quem é"
                  autoComplete="given-name"
                  maxLength={40}
                />
              </label>

              <div className={styles.total}>
                <span>Total</span>
                <strong>{formatPrice(total)}</strong>
              </div>
              <a
                className={styles.checkout}
                href={whatsappLink(
                  orderMessage(lines, { name: name.trim(), delivery }),
                )}
                target="_blank"
                rel="noopener"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.4 14.2c-.2.6-1.3 1.2-1.8 1.3-.5 0-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9 0-1.4.7-2 1-2.3.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l1.9.9c.3.1.5.2.5.3.1.1.1.7-.1 1.3Z" />
                </svg>
                Finalizar pelo WhatsApp
              </a>
              <p className={styles.fine}>
                Pagamento e entrega são combinados na conversa.{" "}
                <button type="button" onClick={clear}>
                  Esvaziar sacola
                </button>
              </p>
            </footer>
          </>
        )}
      </div>
    </dialog>
  );
}

/** Aviso "adicionado à sacola" que some sozinho. */
export function CartNotice() {
  const { notice, open } = useCart();
  if (!notice) return null;
  return (
    <div key={notice.id} className={styles.notice} role="status">
      <span className={styles.check} aria-hidden="true">
        {notice.limit ? "!" : "✓"}
      </span>
      <span className={styles.noticeText}>
        <strong>{notice.title}</strong>
        {notice.text}
      </span>
      <button type="button" onClick={open}>
        Ver sacola
      </button>
    </div>
  );
}
