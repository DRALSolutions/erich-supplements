"use client";

import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { useLenis } from "lenis/react";
import { finalPrice, maxQty, type CartLine } from "@/lib/catalog/format";
import type { Product } from "@/lib/catalog/types";

/** Sacola do catálogo: fica salva no navegador e vira mensagem de WhatsApp. */

type Saved = { id: string; option: string | null; qty: number }[];
const STORAGE_KEY = "erich-sacola-v1";

type CartContextValue = {
  lines: CartLine[];
  count: number;
  total: number;
  add: (product: Product, option: string | null, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  isOpen: boolean;
  open: () => void;
  close: () => void;
  /** aviso rápido "adicionado à sacola" (ou "limite do estoque") */
  notice: { title: string; text: string; id: number; limit?: boolean } | null;
};

const CartContext = createContext<CartContextValue | null>(null);

export function useCart() {
  const ctx = use(CartContext);
  if (!ctx) throw new Error("useCart precisa estar dentro de <CartProvider>");
  return ctx;
}

const lineKey = (id: string, option: string | null) => `${id}::${option ?? ""}`;

/* ---- sacola salva no navegador (localStorage), sincronizada entre abas ---- */
const listeners = new Set<() => void>();
function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => e.key === STORAGE_KEY && cb();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}
const readRaw = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? "[]";
  } catch {
    return "[]";
  }
};
function parseSaved(raw: string): Saved {
  try {
    const data = JSON.parse(raw);
    return Array.isArray(data)
      ? data.filter(
          (s) =>
            s &&
            typeof s.id === "string" &&
            Number.isInteger(s.qty) &&
            s.qty > 0,
        )
      : [];
  } catch {
    return [];
  }
}
function writeSaved(update: (prev: Saved) => Saved) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(update(parseSaved(readRaw()))),
    );
  } catch {}
  listeners.forEach((cb) => cb());
}

export function CartProvider({
  products,
  children,
}: {
  products: Product[];
  children: ReactNode;
}) {
  // no servidor (e na hidratação) a sacola começa vazia; depois lê o que estava salvo
  const raw = useSyncExternalStore(subscribe, readRaw, () => "[]");
  const saved = useMemo(() => parseSaved(raw), [raw]);
  const [isOpen, setOpen] = useState(false);
  const [notice, setNotice] = useState<CartContextValue["notice"]>(null);
  const noticeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // produtos sempre com os dados atuais da planilha (preço novo, item que saiu do site some)
  const byId = useMemo(
    () => new Map(products.map((p) => [p.id, p])),
    [products],
  );
  // a quantidade de cada produto (somando sabores) nunca passa do estoque atual; esgotado sai da sacola
  const lines = useMemo<CartLine[]>(() => {
    const used = new Map<string, number>();
    return saved.flatMap((s) => {
      const product = byId.get(s.id);
      if (!product || !product.inStock) return [];
      const left = maxQty(product) - (used.get(s.id) ?? 0);
      const qty = Math.min(s.qty, left);
      if (qty <= 0) return [];
      used.set(s.id, (used.get(s.id) ?? 0) + qty);
      return [{ key: lineKey(s.id, s.option), product, option: s.option, qty }];
    });
  }, [saved, byId]);

  const showNotice = useCallback(
    (notice: NonNullable<CartContextValue["notice"]>) => {
      clearTimeout(noticeTimer.current);
      setNotice(notice);
      noticeTimer.current = setTimeout(() => setNotice(null), 3200);
    },
    [],
  );

  const add = useCallback(
    (product: Product, option: string | null, qty = 1) => {
      const limit = maxQty(product);
      const already = lines
        .filter((l) => l.product.id === product.id)
        .reduce((n, l) => n + l.qty, 0);
      const adding = Math.min(qty, limit - already);
      const label = `${product.name}${option ? ` · ${option}` : ""}`;
      if (adding <= 0) {
        showNotice({
          title: "Limite do estoque",
          text: `Só temos ${limit} ${limit === 1 ? "unidade" : "unidades"} de ${product.name}`,
          id: Date.now(),
          limit: true,
        });
        return;
      }
      writeSaved((prev) => {
        const i = prev.findIndex(
          (s) => s.id === product.id && s.option === option,
        );
        if (i === -1) return [...prev, { id: product.id, option, qty: adding }];
        return prev.map((s, j) =>
          j === i ? { ...s, qty: s.qty + adding } : s,
        );
      });
      showNotice({ title: "Adicionado à sacola", text: label, id: Date.now() });
    },
    [lines, showNotice],
  );

  const setQty = useCallback(
    (key: string, qty: number) => {
      writeSaved((prev) => {
        if (qty <= 0)
          return prev.filter((s) => lineKey(s.id, s.option) !== key);
        const line = prev.find((s) => lineKey(s.id, s.option) === key);
        const product = line && byId.get(line.id);
        if (!line || !product) return prev;
        // o máximo desta linha é o estoque menos o que os outros sabores do mesmo produto já usam
        const others = prev
          .filter((s) => s.id === line.id && lineKey(s.id, s.option) !== key)
          .reduce((n, s) => n + s.qty, 0);
        const capped = Math.max(1, Math.min(qty, maxQty(product) - others));
        return prev.map((s) => (s === line ? { ...s, qty: capped } : s));
      });
    },
    [byId],
  );

  const value: CartContextValue = {
    lines,
    count: lines.reduce((n, l) => n + l.qty, 0),
    total: lines.reduce((sum, l) => sum + finalPrice(l.product) * l.qty, 0),
    add,
    setQty,
    remove: (key) => setQty(key, 0),
    clear: () => writeSaved(() => []),
    isOpen,
    open: () => {
      setNotice(null);
      setOpen(true);
    },
    close: () => setOpen(false),
    notice,
  };

  return <CartContext value={value}>{children}</CartContext>;
}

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
