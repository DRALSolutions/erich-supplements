"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/data/site";
import {
  cartTotal,
  finalPrice,
  formatPrice,
  maxQty,
  orderMessage,
  whatsappLink,
  type Address,
  type Delivery,
} from "@/lib/catalog/format";
import { cx } from "@/lib/cx";
import { useCart } from "../CartProvider";
import { useScrollLock } from "../useScrollLock";
import { ProductImage } from "../ProductImage/ProductImage";
import { QtyStepper } from "../QtyStepper/QtyStepper";
import { DeliveryAddress } from "./DeliveryAddress";
import styles from "./CartDrawer.module.css";

/**
 * Painel lateral do pedido: revisa os itens, pergunta entrega, nome e endereço e manda
 * tudo pronto para o WhatsApp da loja. Serve para a sacola e para o "Pedir agora" (`quick`),
 * que leva um produto só e não mexe na sacola.
 */
export function CartDrawer() {
  const { lines: cartLines, quick, setQuickQty, setQty, remove, clear, isOpen, close } =
    useCart();
  const lines = quick ? [quick] : cartLines;
  const count = lines.reduce((n, l) => n + l.qty, 0);
  const title = quick ? "Pedido" : "Sacola";
  const ref = useRef<HTMLDialogElement>(null);
  const [delivery, setDelivery] = useState<Delivery>("retirada");
  const [name, setName] = useState("");
  const [address, setAddress] = useState<Address>({
    street: "",
    district: "",
    city: site.address.city,
    reference: "",
  });
  const form = useRef<HTMLFormElement>(null);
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
      aria-label={title}
      data-lenis-prevent
    >
      <div className={styles.panel}>
        <header className={styles.head}>
          <h2>
            {title} <span>{count}</span>
          </h2>
          <button
            type="button"
            className={styles.close}
            onClick={close}
            aria-label={`Fechar ${title.toLowerCase()}`}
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
          <form ref={form} className={styles.form} onSubmit={(e) => e.preventDefault()}>
            {/* produtos e dados rolam juntos; total e botão ficam sempre à vista */}
            <div className={styles.scroll}>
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
                          min={quick ? 1 : 0}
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
                          onChange={(q) => (quick ? setQuickQty(q) : setQty(l.key, q))}
                          label={l.product.name}
                        />
                        <strong>
                          {formatPrice(finalPrice(l.product) * l.qty)}
                        </strong>
                      </div>
                    </div>
                    {!quick && (
                      <button
                        type="button"
                        className={styles.remove}
                        onClick={() => remove(l.key)}
                        aria-label={`Tirar ${l.product.name} da sacola`}
                      >
                        Remover
                      </button>
                    )}
                  </li>
                ))}
              </ul>

              <div className={styles.details}>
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

                <label className={styles.field}>
                  <span>Seu nome (opcional)</span>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Para a loja saber quem é"
                    autoComplete="given-name"
                    maxLength={40}
                  />
                </label>

                {delivery === "entrega" && (
                  <DeliveryAddress value={address} onChange={setAddress} />
                )}
              </div>
            </div>

            <footer className={styles.foot}>
              <div className={styles.total}>
                <span>Total</span>
                <strong>{formatPrice(cartTotal(lines))}</strong>
              </div>
              <a
                className={styles.checkout}
                href={whatsappLink(
                  orderMessage(lines, { name: name.trim(), delivery, address }),
                )}
                target="_blank"
                rel="noopener"
                onClick={(e) => {
                  // entrega sem endereço: mostra o campo que falta em vez de abrir o WhatsApp
                  if (!form.current?.reportValidity()) e.preventDefault();
                }}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.4 14.2c-.2.6-1.3 1.2-1.8 1.3-.5 0-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9 0-1.4.7-2 1-2.3.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l1.9.9c.3.1.5.2.5.3.1.1.1.7-.1 1.3Z" />
                </svg>
                Finalizar pelo WhatsApp
              </a>
              <p className={styles.fine}>
                {lines.some((l) => l.product.promoPrice) &&
                  "O preço promocional pode valer só para algumas formas de pagamento. "}
                Pagamento e entrega são combinados na conversa.{" "}
                {!quick && (
                  <button type="button" onClick={clear}>
                    Esvaziar sacola
                  </button>
                )}
              </p>
            </footer>
          </form>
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
