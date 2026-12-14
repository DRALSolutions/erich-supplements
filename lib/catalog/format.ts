import { site } from "@/data/site";
import type { Product } from "./types";

const brl = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export const formatPrice = (value: number) => brl.format(value);

/** preço que vale (promoção, se houver) */
export const finalPrice = (p: Product) => p.promoPrice ?? p.price;

/** % de desconto arredondado, ou 0 */
export const discount = (p: Product) =>
  p.promoPrice ? Math.round((1 - p.promoPrice / p.price) * 100) : 0;

/** "2026-12-31" -> "31/12" */
export const shortDate = (iso: string) =>
  iso.slice(8, 10) + "/" + iso.slice(5, 7);

/** Mais de uma opção = o cliente escolhe (sabor, tamanho…). */
export const needsChoice = (p: Product) => p.options.length > 1;

/** Quanto dá para pedir de um produto: até 20, ou o que tiver no estoque. */
export const maxQty = (p: Product) => Math.max(0, Math.min(20, p.stock ?? 20));

export type CartLine = {
  key: string;
  product: Product;
  option: string | null;
  qty: number;
};

export const cartTotal = (lines: CartLine[]) =>
  lines.reduce((sum, l) => sum + finalPrice(l.product) * l.qty, 0);

export type Delivery = "retirada" | "entrega";

export type Address = {
  street: string;
  district: string;
  city: string;
  reference: string;
  /** link do Google Maps com o ponto da pessoa, quando ela quis informar */
  mapUrl?: string;
};

function addressLines(a: Address) {
  const reference = a.reference.trim();
  return [
    "Quero receber por entrega:",
    [a.street, a.district, a.city].map((s) => s.trim()).filter(Boolean).join(", "),
    ...(reference ? [`Referência: ${reference}`] : []),
    ...(a.mapUrl ? [`Localização: ${a.mapUrl}`] : []),
  ];
}

/** Texto do pedido que vai pronto para o WhatsApp da loja. */
function lineText(l: Pick<CartLine, "product" | "option" | "qty">) {
  const detail = [l.product.brand, l.product.size, l.option]
    .filter(Boolean)
    .join(" · ");
  return `• ${l.qty}x ${l.product.name}${detail ? ` (${detail})` : ""} — ${formatPrice(finalPrice(l.product) * l.qty)}`;
}

export function orderMessage(
  lines: CartLine[],
  opts: { name?: string; delivery: Delivery; address: Address },
) {
  return [
    `Olá! ${opts.name ? `Sou ${opts.name} e vi` : "Vi"} o catálogo no site e quero fazer um pedido:`,
    "",
    ...lines.map(lineText),
    "",
    `Total: ${formatPrice(cartTotal(lines))}`,
    "",
    ...(opts.delivery === "entrega"
      ? addressLines(opts.address)
      : ["Vou retirar na loja."]),
  ].join("\n");
}

/**
 * Link do WhatsApp com a mensagem pronta.
 * Com `site.whatsappNumber` preenchido, abre direto a conversa da loja;
 * sem o número, o WhatsApp abre e pede para escolher o contato.
 */
export function whatsappLink(message: string) {
  const number = site.whatsappNumber.replace(/\D/g, "");
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
