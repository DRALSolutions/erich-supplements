// =========================================================
// POTE 3D — Dark Wolf Whey 100% Pure (Three.js)
//
// Uma camada fixa (canvas) cobre a tela. O pote viaja entre os
// "pontos de parada" ([data-tub-anchor]) espalhados pela página:
//   hero   → de frente, no meio do título
//   inside → vai pra esquerda, gira, a tampa sobe e mostra a tabela nutricional
//   dock   → atravessa as categorias girando e pousa no card do produto
//
// Interações: arrastar gira (com inércia) · clique abre a tampa ·
// inclina com a velocidade da rolagem · segue o mouse · gira no hover do card.
//
// Ganchos no HTML (data attributes):
//   [data-tub-anchor]    pontos de parada (data-u, data-lift, data-hold, data-screen-y)
//   [data-tub-callouts]  container dos rótulos → recebe data-active
//   [data-tub-callout]   cada rótulo (data-u, data-v) → recebe data-visible
//   [data-tub-dock]      card do produto 3D (hover gira o pote)
//
// Medidas tiradas da foto do produto (largura = 1): altura 1.774,
// tampa 79% da largura, rótulo vai do fundo arredondado até o ombro.
// =========================================================

import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const TEXTURES = {
  label: "/3d/rotulo.webp",
  lid: "/3d/tampa.webp",
};

// ---------- medidas (unidade = diâmetro do pote) ----------
const LABEL_Y0 = 0.1;
const LABEL_Y1 = 1.447; // faixa coberta pela arte do rótulo
const LID_Y0 = 1.535; // base da tampa
const LID_H = 0.218; // altura da tampa
const TUB_H = LID_Y0 + LID_H; // 1.753
const U_BODY_FRONT = 0.395; // frente do rótulo (divisa amarelo/branco)
const U_LID_FRONT = 0.496; // frente da faixa da tampa (o "•")
const TURN = Math.PI * 2;
const HOLD_DRIFT = 0.35; // o pote gira devagar enquanto segura a seção
const rotFor = (u: number) => -u * TURN; // gira o pote para o ponto u ficar de frente

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

type Key = {
  at: number;
  end: number;
  docCy: number;
  x: number;
  y: number;
  size: number;
  rot: number;
  lift: number;
};

/** Monta a cena no canvas. Retorna a função que desmonta tudo. */
export function createTubScene(canvas: HTMLCanvasElement): () => void {
  const anchorsEl = [...document.querySelectorAll<HTMLElement>("[data-tub-anchor]")];
  if (!anchorsEl.length || !hasWebGL()) return () => {};

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;
  const callouts = document.querySelector<HTMLElement>("[data-tub-callouts]");
  const pins = callouts ? [...callouts.querySelectorAll<HTMLElement>("[data-tub-callout]")] : [];
  const dockCard = document.querySelector<HTMLElement>("[data-tub-dock]");
  const listeners = new AbortController();
  const { signal } = listeners;

  // ---------- renderer ----------
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(22, 1, 0.1, 100);
  camera.position.set(0, 1.0, 9);
  camera.lookAt(0, 0, 0);

  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(-4, 5, 6);
  const rim = new THREE.DirectionalLight(0xffffff, 1.5);
  rim.position.set(5, 3, -5);
  const rimGreen = new THREE.DirectionalLight(0x4dff3a, 0.9);
  rimGreen.position.set(-6, 1, -4);
  scene.add(key, rim, rimGreen, new THREE.HemisphereLight(0xffffff, 0x222222, 0.35));

  // ---------- texturas ----------
  const loader = new THREE.TextureLoader();
  const aniso = renderer.capabilities.getMaxAnisotropy();
  const tex = (url: string) => {
    const t = loader.load(url);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = aniso;
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  };

  // ---------- materiais ----------
  const labelMat = new THREE.MeshPhysicalMaterial({ map: tex(TEXTURES.label), roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.22 });
  const lidMat = new THREE.MeshPhysicalMaterial({ map: tex(TEXTURES.lid), roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.16 });
  const plastic = new THREE.MeshPhysicalMaterial({ color: 0xf3f3ef, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.2, side: THREE.DoubleSide });
  const innerMat = new THREE.MeshStandardMaterial({ color: 0xe2e2dc, roughness: 0.55, side: THREE.DoubleSide });
  const powderMat = new THREE.MeshStandardMaterial({ color: 0xe6d6b6, roughness: 1, map: powderTexture() });

  // ---------- modelo ----------
  const tub = new THREE.Group(); // pivô no meio da altura
  const model = new THREE.Group();
  model.position.y = -TUB_H / 2;
  tub.add(model);

  // perfil medido da foto: fundo arredondado → corpo reto → ombro → gargalo
  const bodyProfile = dense([
    [0.001, 0], [0.24, 0.009], [0.397, 0.04], [0.44, 0.071], [0.465, 0.102], [0.48, 0.133],
    [0.49, 0.164], [0.496, 0.195], [0.499, 0.23], [0.499, 1.28], [0.497, 1.31], [0.491, 1.341],
    [0.483, 1.372], [0.471, 1.403], [0.453, 1.434], [0.428, 1.465], [0.4, 1.49], [0.385, 1.505],
  ]);
  const body = new THREE.Mesh(lathe(bodyProfile, LABEL_Y0, LABEL_Y1), labelMat);
  model.add(body);

  const neck = new THREE.Mesh(
    lathe([[0.385, 1.505], [0.38, 1.53], [0.38, 1.585], [0.37, 1.592], [0.355, 1.59], [0.35, 1.575], [0.35, 1.53]], 0, 1, 120),
    plastic,
  );
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.05, 96, 1, true), innerMat);
  inner.position.y = 1.555;
  const powder = new THREE.Mesh(new THREE.CircleGeometry(0.35, 96), powderMat);
  powder.rotation.x = -Math.PI / 2;
  powder.position.y = 1.545;
  model.add(neck, inner, powder);

  // tampa (faixa "SUPERE SEUS LIMITES • ESCALE SEUS RESULTADOS" na lateral)
  const lid = new THREE.Group();
  const BAND_H = (TURN * 0.394) / (2048 / 105); // altura da faixa pela proporção da arte
  const bandY0 = (0.18 - BAND_H) / 2;
  const lidSide = new THREE.Mesh(
    lathe(dense([[0.388, 0], [0.394, 0.008], [0.394, 0.172], [0.39, 0.18]], 0.02), bandY0, bandY0 + BAND_H),
    lidMat,
  );
  const lidTop = new THREE.Mesh(
    lathe([[0.39, 0.18], [0.383, 0.197], [0.365, 0.206], [0.3, 0.212], [0.15, 0.216], [0.001, 0.218]], 0, 1),
    plastic,
  );
  const lidUnder = new THREE.Mesh(new THREE.CircleGeometry(0.388, 96), innerMat);
  lidUnder.rotation.x = Math.PI / 2;
  lidUnder.position.y = 0.004;
  lid.add(lidSide, lidTop, lidUnder);
  const LID_ROT = rotFor(U_LID_FRONT) - rotFor(U_BODY_FRONT); // alinha a frente da tampa com a do rótulo
  lid.position.y = LID_Y0;
  model.add(lid);

  // sombra de contato
  const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false, opacity: 0.5 });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(1.6, 1.15, 1);
  shadow.position.y = 0.003;
  model.add(shadow);
  scene.add(tub);

  const hitMeshes = [body, neck, lidSide, lidTop];

  // ---------- pontos de parada ----------
  let vw = 1;
  let vh = 1;
  let keys: Key[] = [];
  function measure() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    renderer.setSize(vw, vh, false);
    camera.aspect = vw / vh;
    camera.updateProjectionMatrix();
    const sy = window.scrollY;
    keys = anchorsEl.map((el, i) => {
      const r = el.getBoundingClientRect();
      const docCy = r.top + sy + r.height / 2;
      // --screen-y no CSS (muda por tamanho de tela) ou data-screen-y no HTML
      const cssY = parseFloat(getComputedStyle(el).getPropertyValue("--screen-y"));
      const screenY = (cssY || parseFloat(el.dataset.screenY ?? "") || 0.5) * vh;
      const at = docCy - screenY;
      return {
        at,
        end: at + (parseFloat(el.dataset.hold ?? "") || 0) * vh,
        docCy,
        x: r.left + r.width / 2,
        y: screenY,
        size: r.height,
        rot: rotFor(parseFloat(el.dataset.u ?? "") || U_BODY_FRONT) - i * TURN, // uma volta extra a cada trecho
        lift: parseFloat(el.dataset.lift ?? "") || 0,
      };
    });
  }

  // pose do pote para a rolagem atual
  const pose = { x: 0, y: 0, size: 0, rot: 0, lift: 0, travel: 0, callouts: false };
  function glue(k: Key, s: number) {
    // preso ao elemento (rola junto com a página)
    return Object.assign(pose, { x: k.x, y: k.docCy - s, size: k.size, rot: k.rot, lift: k.lift });
  }
  function poseAt(s: number) {
    const first = keys[0];
    const last = keys[keys.length - 1];
    pose.travel = 0;
    pose.callouts = false;
    if (s <= first.at) return glue(first, s);
    if (s >= last.end) return glue(last, s);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const drift = k.end > k.at ? HOLD_DRIFT : 0;
      if (s >= k.at && s <= k.end) {
        // parado segurando a seção
        const h = (s - k.at) / Math.max(1, k.end - k.at);
        Object.assign(pose, { x: k.x, y: k.y, size: k.size, rot: k.rot - h * drift, lift: k.lift });
        pose.callouts = k.lift > 0;
        return pose;
      }
      const n = keys[i + 1];
      if (n && s > k.end && s < n.at) {
        // viajando entre dois pontos
        const t = ease((s - k.end) / (n.at - k.end));
        Object.assign(pose, {
          x: lerp(k.x, n.x, t),
          y: lerp(k.y, n.y, t),
          size: lerp(k.size, n.size, t),
          rot: lerp(k.rot - drift, n.rot, t),
          lift: lerp(k.lift, n.lift, t),
          travel: Math.sin(Math.PI * t), // 0 → 1 → 0 no meio da viagem
        });
        return pose;
      }
    }
    return glue(last, s);
  }

  // ---------- estado animado ----------
  const cur = { x: 0, y: 0, size: 0, rot: 0, lift: 0, travel: 0 };
  let started = false;
  const user = { rot: 0, vel: 0, dragging: false, tap: false, lastX: 0, downX: 0, downY: 0, moved: false };
  const fx = { pop: 0, popVel: 0, hover: 0, spin: 0, intro: reduce ? 1 : 0 };
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  let lastScroll = window.scrollY;
  let scrollVel = 0;

  // ---------- interação ----------
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let drawn = false;
  function hit(e: PointerEvent) {
    if (!drawn) return false;
    ndc.set((e.clientX / vw) * 2 - 1, -(e.clientY / vh) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    return raycaster.intersectObjects(hitMeshes, false).length > 0;
  }
  let hovering = false;
  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "mouse") {
        mouse.x = e.clientX / vw - 0.5;
        mouse.y = e.clientY / vh - 0.5;
      }
      if (user.dragging) {
        const dx = e.clientX - user.lastX;
        user.lastX = e.clientX;
        user.rot += dx * 0.012;
        user.vel = dx * 0.012;
        if (Math.abs(e.clientX - user.downX) + Math.abs(e.clientY - user.downY) > 6) user.moved = true;
        return;
      }
      if (e.pointerType === "mouse") {
        const h = hit(e);
        if (h !== hovering) {
          hovering = h;
          document.body.classList.toggle("tub-grab", h);
        }
      }
    },
    { passive: true, signal },
  );

  window.addEventListener(
    "pointerdown",
    (e) => {
      if (e.button !== 0 || !hit(e)) return;
      user.downX = user.lastX = e.clientX;
      user.downY = e.clientY;
      user.moved = false;
      if (e.pointerType === "mouse" || e.pointerType === "pen") {
        user.dragging = true;
        user.vel = 0;
        root.classList.add("is-dragging");
        e.preventDefault();
      } else {
        user.tap = true; // no toque: só toque rápido (não bloqueia a rolagem)
      }
    },
    { signal },
  );
  window.addEventListener(
    "pointerup",
    (e) => {
      const near = Math.abs(e.clientX - user.downX) + Math.abs(e.clientY - user.downY) < 8;
      const wasClick = (user.dragging && !user.moved) || (user.tap && near);
      if (user.dragging) {
        user.dragging = false;
        root.classList.remove("is-dragging");
      }
      user.tap = false;
      if (wasClick) {
        // clique: tampa pula e o pote gira
        fx.popVel += 0.22;
        user.vel += 0.35;
      }
    },
    { signal },
  );

  // hover no card do produto: o pote gira e a tampa dá um pulinho
  dockCard?.addEventListener(
    "mouseenter",
    () => {
      fx.spin += TURN;
      fx.popVel += 0.12;
    },
    { signal },
  );

  // ---------- posiciona o pote na tela ----------
  const v3 = new THREE.Vector3();
  const dir = new THREE.Vector3();
  const visibleH = () => 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.length();
  function place(xPx: number, yPx: number, sizePx: number) {
    // 0.86: compensa a perspectiva (a frente do pote fica mais perto da câmera) e a sombra
    tub.scale.setScalar(((sizePx * 0.86) / vh) * visibleH() / TUB_H);
    v3.set((xPx / vw) * 2 - 1, -(yPx / vh) * 2 + 1, 0.5).unproject(camera);
    dir.copy(v3).sub(camera.position).normalize();
    tub.position.copy(camera.position).addScaledVector(dir, -camera.position.z / dir.z);
  }

  // ---------- rótulos presos ao rótulo 3D ----------
  const a3 = new THREE.Vector3();
  const n3 = new THREE.Vector3();
  const c3 = new THREE.Vector3();
  function updateCallouts(show: boolean) {
    if (!callouts) return;
    callouts.dataset.active = String(show);
    if (!show) return;
    body.updateMatrixWorld();
    pins.forEach((el) => {
      const phi = Number(el.dataset.u) * TURN;
      const y = LABEL_Y1 - Number(el.dataset.v) * (LABEL_Y1 - LABEL_Y0);
      a3.set(Math.sin(phi) * 0.502, y, Math.cos(phi) * 0.502).applyMatrix4(body.matrixWorld);
      n3.set(Math.sin(phi), 0, Math.cos(phi)).transformDirection(body.matrixWorld);
      c3.copy(camera.position).sub(a3).normalize();
      const facing = n3.dot(c3);
      a3.project(camera);
      el.style.left = `${((a3.x + 1) / 2) * vw}px`;
      el.style.top = `${((1 - a3.y) / 2) * vh}px`;
      el.dataset.visible = String(facing > 0.3);
    });
  }

  // ---------- loop ----------
  const clock = new THREE.Clock();
  const t0 = performance.now();
  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    const time = clock.elapsedTime;
    const s = window.scrollY;

    scrollVel = lerp(scrollVel, s - lastScroll, 0.15); // velocidade da rolagem (suavizada)
    lastScroll = s;

    poseAt(s);
    if (!started) {
      Object.assign(cur, pose);
      started = true;
    }
    const k = reduce ? 1 : 1 - Math.pow(0.0008, dt); // suavização independente de fps
    cur.x = lerp(cur.x, pose.x, k);
    cur.size = lerp(cur.size, pose.size, k);
    cur.rot = lerp(cur.rot, pose.rot, k);
    cur.lift = lerp(cur.lift, pose.lift, k);
    cur.travel = lerp(cur.travel, pose.travel, k);
    cur.y = lerp(cur.y, pose.y, reduce ? 1 : 1 - Math.pow(0.00002, dt)); // y quase sem atraso

    // fora da tela? não desenha
    if (cur.y + cur.size < -50 || cur.y - cur.size > vh + 50) {
      if (drawn) {
        renderer.clear();
        drawn = false;
        updateCallouts(false);
      }
      return;
    }

    fx.intro = reduce ? 1 : Math.min(1, (performance.now() - t0) / 1300); // entrada no hero (tempo real)
    const intro = ease(fx.intro);

    if (!user.dragging) {
      // inércia e volta para a pose da rolagem
      user.rot += user.vel;
      user.vel *= 0.92;
      user.rot *= 0.985;
    }
    fx.spin *= 0.94;
    fx.popVel += -fx.pop * 0.08;
    fx.popVel *= 0.86;
    fx.pop += fx.popVel; // mola da tampa
    fx.hover = lerp(fx.hover, hovering ? 1 : 0, 0.1);
    mouse.sx = lerp(mouse.sx, mouse.x, 0.06);
    mouse.sy = lerp(mouse.sy, mouse.y, 0.06);

    const idle = reduce ? 0 : 1;
    const sv = THREE.MathUtils.clamp(scrollVel / 40, -1, 1);

    const size = cur.size * (0.55 + 0.45 * intro) * (1 + fx.hover * 0.04);
    place(cur.x + mouse.sx * 20 * idle, cur.y + (1 - intro) * vh * 0.3 + Math.sin(time * 1.2) * 6 * idle, size);

    tub.rotation.y =
      cur.rot + user.rot - fx.spin - (1 - intro) * TURN + Math.sin(time * 0.6) * 0.07 * idle + mouse.sx * 0.25 + sv * 0.6 * idle;
    tub.rotation.x = 0.04 + mouse.sy * 0.18 + sv * 0.18 * idle;
    tub.rotation.z = -mouse.sx * 0.08 + cur.travel * 0.35 * idle;

    const l = Math.max(0, cur.lift + fx.pop * 2.2);
    lid.position.y = LID_Y0 + l * 0.42 + Math.sin(time * 1.6) * 0.012 * cur.lift * idle;
    lid.position.x = -l * 0.04;
    lid.rotation.set(l * 0.26, LID_ROT + l * 0.6, l * 0.1);
    shadowMat.opacity = 0.5 - cur.travel * 0.25;

    renderer.render(scene, camera);
    drawn = true;
    updateCallouts(pose.callouts && cur.lift > 0.7);
  }

  // re-mede quando o layout muda (fontes, imagens, animação de entrada do card)
  window.addEventListener("resize", measure, { signal });
  window.addEventListener("load", measure, { signal });
  document.fonts?.ready.then(() => !signal.aborted && measure());
  const ro = new ResizeObserver(() => measure());
  ro.observe(document.body);
  const onCardMoved = (e: Event) => {
    if (e.target === dockCard) measure();
  };
  dockCard?.addEventListener("animationend", onCardMoved, { signal });
  dockCard?.addEventListener("transitionend", onCardMoved, { signal });

  measure();
  root.classList.add("has-3d");
  renderer.setAnimationLoop(frame);

  // ---------- desmontagem ----------
  return () => {
    renderer.setAnimationLoop(null);
    listeners.abort();
    ro.disconnect();
    root.classList.remove("has-3d", "is-dragging");
    document.body.classList.remove("tub-grab");
    if (callouts) callouts.dataset.active = "false";
    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        const mat = obj.material as THREE.Material & { map?: THREE.Texture | null };
        mat.map?.dispose();
        mat.dispose();
      }
    });
    scene.environment?.dispose();
    pmrem.dispose();
    renderer.dispose();
  };
}

// ---------- geometria ----------

/** Lathe com UV "v" calculado pela altura (o rótulo não estica nas curvas). */
function lathe(points: number[][], y0: number, y1: number, segments = 180) {
  const g = new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), segments);
  const pos = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setY(i, (pos.getY(i) - y0) / (y1 - y0));
  g.computeVertexNormals();
  return g;
}

/** Subdivide trechos retos para a luz ficar suave. */
function dense(pts: number[][], step = 0.04) {
  const out: number[][] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [r0, y0] = pts[i];
    const [r1, y1] = pts[i + 1];
    const n = Math.max(1, Math.ceil(Math.hypot(r1 - r0, y1 - y0) / step));
    for (let k = 0; k < n; k++) out.push([r0 + ((r1 - r0) * k) / n, y0 + ((y1 - y0) * k) / n]);
  }
  out.push(pts[pts.length - 1]);
  return out;
}

// ---------- texturas geradas ----------

/** Textura granulada do whey dentro do pote. */
function powderTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#e8d9bb";
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 9000; i++) {
    const v = 200 + Math.random() * 50;
    g.fillStyle = `rgba(${v},${v - 18},${v - 50},0.5)`;
    g.fillRect(Math.random() * 256, Math.random() * 256, 1.5, 1.5);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Sombra suave de contato. */
function shadowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grd.addColorStop(0, "rgba(0,0,0,0.85)");
  grd.addColorStop(0.35, "rgba(0,0,0,0.45)");
  grd.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}
