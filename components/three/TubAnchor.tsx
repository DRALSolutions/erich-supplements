type TubAnchorProps = {
  /** Posição/tamanho do ponto de parada (definidos no CSS da seção). */
  className?: string;
  /** Qual ponto do rótulo fica de frente (0–1). */
  u?: number;
  /** Quanto a tampa sobe (0 = fechada, 1 = aberta e mostra os rótulos). */
  lift?: number;
  /** Quanto da altura da tela o pote fica parado nessa seção. */
  hold?: number;
  /** Altura na tela (0–1) onde o pote para. Pode ser sobrescrito por --screen-y no CSS. */
  screenY?: number;
};

/**
 * Caixa invisível que diz onde o pote 3D para em cada seção.
 * O TubScene lê todas elas na ordem da página e anima o pote entre elas.
 */
export function TubAnchor({ className, u, lift, hold, screenY }: TubAnchorProps) {
  return (
    <div
      aria-hidden="true"
      className={className}
      style={{ position: "absolute", pointerEvents: "none" }}
      data-tub-anchor=""
      data-u={u}
      data-lift={lift}
      data-hold={hold}
      data-screen-y={screenY}
    />
  );
}
