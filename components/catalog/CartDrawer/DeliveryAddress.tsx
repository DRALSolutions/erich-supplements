"use client";

import { useState } from "react";
import type { Address } from "@/lib/catalog/format";
import styles from "./CartDrawer.module.css";

/** precisão mínima (em metros) para o ponto do mapa ajudar o entregador; no computador costuma ser bem pior */
const MAX_ERROR = 150;

/** Endereço da entrega. Vai só na mensagem do WhatsApp: nada é salvo nem enviado para outro lugar. */
export function DeliveryAddress({
  value,
  onChange,
}: {
  value: Address;
  onChange: (update: (prev: Address) => Address) => void;
}) {
  const [status, setStatus] = useState("idle");
  const set = (patch: Partial<Address>) => onChange((prev) => ({ ...prev, ...patch }));

  function locate() {
    if (!navigator.geolocation) {
      setStatus("Este navegador não informa a localização. O endereço escrito já basta.");
      return;
    }
    setStatus("loading");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (coords.accuracy > MAX_ERROR) {
          setStatus("Não deu para achar o ponto exato. O endereço escrito já basta.");
          return;
        }
        set({ mapUrl: `https://maps.google.com/?q=${coords.latitude.toFixed(6)},${coords.longitude.toFixed(6)}` });
        setStatus("idle");
      },
      (error) =>
        setStatus(
          error.code === error.PERMISSION_DENIED
            ? "A localização está bloqueada no navegador. O endereço escrito já basta."
            : "Não deu para pegar a localização. O endereço escrito já basta.",
        ),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 },
    );
  }

  return (
    <div className={styles.address} role="group" aria-label="Endereço da entrega">
      <label className={styles.field}>
        <span>Rua e número</span>
        <input
          value={value.street}
          onChange={(e) => set({ street: e.target.value })}
          placeholder="Ex.: Rua das Flores, 120"
          autoComplete="street-address"
          maxLength={120}
          pattern=".*\S.*"
          required
        />
      </label>
      <div className={styles.pair}>
        <label className={styles.field}>
          <span>Bairro</span>
          <input
            value={value.district}
            onChange={(e) => set({ district: e.target.value })}
            autoComplete="address-level3"
            maxLength={60}
            pattern=".*\S.*"
            required
          />
        </label>
        <label className={styles.field}>
          <span>Cidade</span>
          <input
            value={value.city}
            onChange={(e) => set({ city: e.target.value })}
            autoComplete="address-level2"
            maxLength={60}
            pattern=".*\S.*"
            required
          />
        </label>
      </div>
      <label className={styles.field}>
        <span>Complemento ou referência (opcional)</span>
        <input
          value={value.reference}
          onChange={(e) => set({ reference: e.target.value })}
          placeholder="Ex.: apto 2, perto da praça"
          maxLength={120}
        />
      </label>

      {value.mapUrl ? (
        <p className={styles.located} role="status">
          ✓ Sua localização vai junto no pedido.{" "}
          <button type="button" onClick={() => set({ mapUrl: undefined })}>
            Tirar
          </button>
        </p>
      ) : (
        <>
          <button type="button" className={styles.locate} onClick={locate} disabled={status === "loading"}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 21s7-6.3 7-11.5A7 7 0 0 0 5 9.5C5 14.7 12 21 12 21Z" />
              <circle cx="12" cy="9.5" r="2.5" />
            </svg>
            {status === "loading" ? "Procurando…" : "Adicionar minha localização (opcional)"}
          </button>
          <p className={styles.locateNote} role="status">
            {status !== "idle" && status !== "loading" && status}
          </p>
        </>
      )}
    </div>
  );
}
