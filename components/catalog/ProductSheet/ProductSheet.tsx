"use client";

import { useEffect, useRef, useState } from "react";
import {
  discount,
  finalPrice,
  formatPrice,
  shortDate,
  maxQty,
  whatsappLink,
} from "@/lib/catalog/format";
import type { Product } from "@/lib/catalog/types";
import { SheetImage } from "@/components/ui/SheetImage/SheetImage";
import { cx } from "@/lib/cx";
import { useCart } from "../CartProvider";
import { useScrollLock } from "../useScrollLock";
import { ProductImage } from "../ProductImage/ProductImage";
import { QtyStepper } from "../QtyStepper/QtyStepper";
import styles from "./ProductSheet.module.css";

/** Detalhes do produto (janela no computador, painel de baixo para cima no celular). */
export function ProductSheet({
  product,
  onClose,
}: {
  product: Product | null;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useScrollLock(!!product);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (product && !dialog.open) dialog.showModal();
    if (!product && dialog.open) dialog.close();
  }, [product]);

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      aria-label={product ? product.name : "Produto"}
      data-lenis-prevent
    >
      {product && (
        <SheetBody key={product.id} product={product} onClose={onClose} />
      )}
    </dialog>
  );
}

function SheetBody({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
  const { add, open, buyNow, lines } = useCart();
  const [option, setOption] = useState<string | null>(
    product.options.length === 1 ? product.options[0] : null,
  );
  const [qty, setQty] = useState(1);
  const [missing, setMissing] = useState(false);
  // fotos do produto: "Imagem 1" e, se tiver, "Imagem 2"
  const photos = [product.image, product.hoverImage].filter(
    (url): url is string => !!url,
  );
  const [shown, setShown] = useState(0);
  const off = discount(product);
  const mustChoose = product.options.length > 1 && !option;
  // não deixa pedir mais do que tem no estoque (contando o que já está na sacola)
  const inCart = lines
    .filter((l) => l.product.id === product.id)
    .reduce((n, l) => n + l.qty, 0);
  const available = Math.max(0, maxQty(product) - inCart);
  const canAdd = available > 0;

  const addToCart = (thenOpen: boolean) => {
    if (mustChoose) return setMissing(true);
    if (!canAdd) return;
    add(product, option, Math.min(qty, available));
    onClose();
    if (thenOpen) open();
  };

  // abre o painel do pedido só com este produto (nome, entrega e endereço antes do WhatsApp)
  const orderNow = () => {
    if (mustChoose) return setMissing(true);
    onClose();
    buyNow(product, option, Math.min(qty, Math.max(1, available)));
  };

  return (
    <div className={styles.sheet}>
      <button
        type="button"
        className={styles.close}
        onClick={onClose}
        aria-label="Fechar"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>

      <div className={styles.media}>
        <ProductImage
          key={shown}
          product={product}
          src={photos[shown] ?? null}
          className={styles.photo}
          sizes="(max-width: 760px) 80vw, 40vw"
          priority
        />
        {photos.length > 1 && (
          <div className={styles.thumbs} role="group" aria-label="Fotos do produto">
            {photos.map((url, i) => (
              <button
                key={url}
                type="button"
                className={cx(styles.thumb, i === shown && styles.thumbOn)}
                onClick={() => setShown(i)}
                aria-label={`Foto ${i + 1} de ${photos.length}`}
                aria-pressed={i === shown}
              >
                <SheetImage src={url} alt="" width={64} height={88} />
              </button>
            ))}
          </div>
        )}
        {off > 0 && product.inStock && (
          <span className={styles.off}>-{off}%</span>
        )}
      </div>

      <div className={styles.info}>
        <p className={styles.kicker}>
          {product.category}
          {product.brand && <> · {product.brand}</>}
        </p>
        <h2 className={styles.name}>{product.name}</h2>
        <div className={styles.tags}>
          {product.size && <p className={styles.size}>{product.size}</p>}
          {product.inStock && product.lowStock && (
            <p className={styles.low}>
              {product.stock !== null
                ? `Últimas ${product.stock} ${product.stock === 1 ? "unidade" : "unidades"}`
                : "Últimas unidades"}
            </p>
          )}
        </div>

        <p className={styles.price}>
          {product.promoPrice && <s>{formatPrice(product.price)}</s>}
          <strong>{formatPrice(finalPrice(product))}</strong>
        </p>

        {product.promoPrice && (product.promoNote || product.promoEnds) && (
          <p className={styles.promo}>
            <span>Oferta</span>
            {product.promoNote}
            {product.promoEnds && (
              <em>Válida até {shortDate(product.promoEnds)}</em>
            )}
          </p>
        )}
        {product.promoPrice && (
          <p className={styles.promoPay}>
            O preço promocional pode valer só para algumas formas de pagamento. Confirme no WhatsApp.
          </p>
        )}

        {product.description && (
          <p className={styles.desc}>{product.description}</p>
        )}

        {product.goals.length > 0 && (
          <ul className={styles.goals} aria-label="Objetivos">
            {product.goals.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
        )}

        {product.options.length > 0 && (
          <fieldset
            className={cx(
              styles.options,
              missing && mustChoose && styles.missing,
            )}
          >
            <legend>
              {product.optionLabel}
              {missing && mustChoose && <em> — escolha uma opção</em>}
            </legend>
            <div>
              {product.options.map((o) => (
                <label
                  key={o}
                  className={cx(styles.option, option === o && styles.chosen)}
                >
                  <input
                    type="radio"
                    name="opcao"
                    value={o}
                    checked={option === o}
                    onChange={() => {
                      setOption(o);
                      setMissing(false);
                    }}
                  />
                  {o}
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {product.inStock ? (
          <div className={styles.actions}>
            <div className={styles.buyRow}>
              <QtyStepper
                value={Math.min(qty, Math.max(1, available))}
                onChange={setQty}
                max={Math.max(1, available)}
                label={product.name}
              />
              <button
                type="button"
                className={styles.primary}
                onClick={() => addToCart(true)}
                disabled={!canAdd}
              >
                {canAdd
                  ? `Adicionar · ${formatPrice(finalPrice(product) * Math.min(qty, available))}`
                  : "Todo o estoque já está na sacola"}
              </button>
            </div>
            <button
              type="button"
              className={cx(styles.secondary, mustChoose && styles.disabled)}
              onClick={orderNow}
            >
              Pedir agora pelo WhatsApp
            </button>
          </div>
        ) : (
          <div className={styles.actions}>
            <p className={styles.soldOut}>Esgotado no momento.</p>
            <a
              className={styles.secondary}
              href={whatsappLink(
                `Olá! O ${product.name}${product.brand ? ` (${product.brand})` : ""} vai voltar ao estoque?`,
              )}
              target="_blank"
              rel="noopener"
            >
              Avisar quando chegar ↗
            </a>
          </div>
        )}

        <ul className={styles.notes}>
          <li>Produto original, com nota</li>
          <li>Retirada na loja ou entrega na região</li>
        </ul>
      </div>
    </div>
  );
}
