"use client";

import { useEffect, useRef } from "react";
import type { RefObject } from "react";
import * as THREE from "three";
import { frames } from "../data/museum";
import type { InputState } from "./input";
import { sfxChime } from "./sfx";

interface Props {
  inputRef: RefObject<InputState>;
  onFrameClick: (index: number) => void;
  onNearFrame: (index: number | null) => void;
  onReachEnd: () => void;
  onProgress: (percent: number) => void;
  onReady: () => void;
}

// ---------- ukuran ruangan ----------
const HALL_W = 12; // x: -6..6
const HALL_H = 7;
const Z_FRONT = 6;
const Z_BACK = -64;
const END_TRIGGER_Z = -54.4;

function canvasTex(
  w: number,
  h: number,
  draw: (c: CanvasRenderingContext2D, w: number, h: number) => void
) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext("2d")!;
  draw(ctx, w, h);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function glowTexture(inner: string, outer: string) {
  return canvasTex(128, 128, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, inner);
    g.addColorStop(1, outer);
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });
}

function heartGeometry(depth: number, bevel: number) {
  const s = new THREE.Shape();
  s.moveTo(0, -0.5);
  s.bezierCurveTo(-0.15, -0.35, -0.6, -0.1, -0.6, 0.2);
  s.bezierCurveTo(-0.6, 0.5, -0.2, 0.6, 0, 0.35);
  s.bezierCurveTo(0.2, 0.6, 0.6, 0.5, 0.6, 0.2);
  s.bezierCurveTo(0.6, -0.1, 0.15, -0.35, 0, -0.5);
  const g = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 4,
    curveSegments: 24,
  });
  g.center();
  return g;
}

function lathe(points: [number, number][], mat: THREE.Material) {
  return new THREE.Mesh(
    new THREE.LatheGeometry(
      points.map(([x, y]) => new THREE.Vector2(x, y)),
      40
    ),
    mat
  );
}

export default function MuseumScene({
  inputRef,
  onFrameClick,
  onNearFrame,
  onReachEnd,
  onProgress,
  onReady,
}: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const cbRef = useRef({ onFrameClick, onNearFrame, onReachEnd, onProgress, onReady });

  useEffect(() => {
    cbRef.current = { onFrameClick, onNearFrame, onReachEnd, onProgress, onReady };
  });

  useEffect(() => {
    const mount = mountRef.current!;
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    const canvas = renderer.domElement;
    canvas.style.cssText =
      "display:block;width:100%;height:100%;touch-action:none;outline:none;";
    mount.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x140407);
    scene.fog = new THREE.FogExp2(0x1b0609, 0.016);

    const camera = new THREE.PerspectiveCamera(68, 1, 0.1, 140);
    camera.rotation.order = "YXZ";

    // ---------- bahan ----------
    const gold = new THREE.MeshStandardMaterial({
      color: 0xd4a94f,
      metalness: 0.95,
      roughness: 0.28,
    });
    const goldSoft = new THREE.MeshStandardMaterial({
      color: 0xc9a25a,
      metalness: 0.7,
      roughness: 0.4,
    });
    const marble = new THREE.MeshStandardMaterial({
      color: 0xf2ede4,
      roughness: 0.32,
      metalness: 0.04,
    });
    const plinth = new THREE.MeshStandardMaterial({
      color: 0xdcd3c4,
      roughness: 0.45,
      metalness: 0.05,
    });
    const cream = new THREE.MeshStandardMaterial({
      color: 0xf3ead8,
      roughness: 0.7,
    });

    // ---------- cahaya ----------
    scene.add(new THREE.HemisphereLight(0xffe6cc, 0x3a1015, 0.95));
    scene.add(new THREE.AmbientLight(0xffffff, 0.22));

    // ---------- lantai ----------
    const floorTex = canvasTex(512, 512, (c, w) => {
      const t = w / 2;
      for (let i = 0; i < 2; i++)
        for (let j = 0; j < 2; j++) {
          c.fillStyle = (i + j) % 2 ? "#2a191c" : "#ebe0cf";
          c.fillRect(i * t, j * t, t, t);
          for (let k = 0; k < 14; k++) {
            c.strokeStyle =
              (i + j) % 2 ? "rgba(255,255,255,0.05)" : "rgba(120,90,70,0.10)";
            c.lineWidth = 1 + (k % 3);
            c.beginPath();
            const x0 = i * t + ((k * 53) % t);
            const y0 = j * t + ((k * 97) % t);
            c.moveTo(x0, y0);
            c.bezierCurveTo(x0 + 40, y0 + 30, x0 - 20, y0 + 80, x0 + 60, y0 + 120);
            c.stroke();
          }
        }
      c.strokeStyle = "rgba(201,162,75,0.85)";
      c.lineWidth = 4;
      for (let i = 0; i < 2; i++)
        for (let j = 0; j < 2; j++) c.strokeRect(i * t + 2, j * t + 2, t - 4, t - 4);
    });
    floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
    const hallLen = Z_FRONT - Z_BACK;
    floorTex.repeat.set(HALL_W / 4, hallLen / 4);
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(HALL_W, hallLen),
      new THREE.MeshStandardMaterial({
        map: floorTex,
        roughness: 0.16,
        metalness: 0.15,
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, (Z_FRONT + Z_BACK) / 2);
    scene.add(floor);

    // karpet merah
    const carpetMat = new THREE.MeshStandardMaterial({
      color: 0x7a0f20,
      roughness: 0.95,
    });
    const carpetLen = Z_FRONT - -57;
    const carpet = new THREE.Mesh(new THREE.PlaneGeometry(2.6, carpetLen), carpetMat);
    carpet.rotation.x = -Math.PI / 2;
    carpet.position.set(0, 0.012, (Z_FRONT + -57) / 2);
    scene.add(carpet);
    [-1, 1].forEach((s) => {
      const edge = new THREE.Mesh(
        new THREE.PlaneGeometry(0.1, carpetLen),
        goldSoft
      );
      edge.rotation.x = -Math.PI / 2;
      edge.position.set(s * 1.2, 0.016, (Z_FRONT + -57) / 2);
      scene.add(edge);
    });

    // ---------- dinding ----------
    const wallTex = canvasTex(512, 896, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#3a0810");
      g.addColorStop(1, "#5a0e1a");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      c.strokeStyle = "rgba(255,205,150,0.09)";
      c.lineWidth = 1.5;
      for (let y = 0; y < h - 160; y += 64)
        for (let x = 0; x < w; x += 64) {
          c.beginPath();
          c.moveTo(x + 32, y);
          c.lineTo(x + 64, y + 32);
          c.lineTo(x + 32, y + 64);
          c.lineTo(x, y + 32);
          c.closePath();
          c.stroke();
          c.beginPath();
          c.arc(x + 32, y + 32, 5, 0, Math.PI * 2);
          c.stroke();
        }
      // wainscot
      const wh = 160;
      c.fillStyle = "#24090c";
      c.fillRect(0, h - wh, w, wh);
      c.strokeStyle = "rgba(212,169,79,0.7)";
      c.lineWidth = 3;
      for (let x = 20; x < w; x += 128) c.strokeRect(x, h - wh + 22, 96, wh - 44);
      c.fillStyle = "#d4a94f";
      c.fillRect(0, h - wh - 5, w, 6);
      // cornice
      const cg = c.createLinearGradient(0, 0, 0, 44);
      cg.addColorStop(0, "#d4a94f");
      cg.addColorStop(1, "#8a6420");
      c.fillStyle = cg;
      c.fillRect(0, 0, w, 40);
      c.fillStyle = "rgba(0,0,0,0.25)";
      c.fillRect(0, 40, w, 6);
    });
    wallTex.wrapS = THREE.RepeatWrapping;
    wallTex.repeat.set(hallLen / 4, 1);
    const wallMat = new THREE.MeshStandardMaterial({
      map: wallTex,
      roughness: 0.85,
    });
    [-1, 1].forEach((s) => {
      const wall = new THREE.Mesh(new THREE.PlaneGeometry(hallLen, HALL_H), wallMat);
      wall.rotation.y = s < 0 ? Math.PI / 2 : -Math.PI / 2;
      wall.position.set(s * (HALL_W / 2), HALL_H / 2, (Z_FRONT + Z_BACK) / 2);
      scene.add(wall);
    });
    // dinding belakang (pintu masuk)
    const rear = new THREE.Mesh(
      new THREE.PlaneGeometry(HALL_W, HALL_H),
      new THREE.MeshStandardMaterial({ color: 0x2a080e, roughness: 0.9 })
    );
    rear.rotation.y = Math.PI;
    rear.position.set(0, HALL_H / 2, Z_FRONT);
    scene.add(rear);
    // dinding ujung
    const endWall = new THREE.Mesh(
      new THREE.PlaneGeometry(HALL_W, HALL_H),
      new THREE.MeshStandardMaterial({ color: 0x2c0a10, roughness: 0.9 })
    );
    endWall.position.set(0, HALL_H / 2, Z_BACK);
    scene.add(endWall);

    // ---------- langit-langit ----------
    const ceilTex = canvasTex(512, 512, (c, w, h) => {
      c.fillStyle = "#e9dcc4";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#cdb98f";
      c.fillRect(40, 40, w - 80, h - 80);
      c.fillStyle = "#e6d8bb";
      c.fillRect(64, 64, w - 128, h - 128);
      c.strokeStyle = "#b8893a";
      c.lineWidth = 4;
      c.strokeRect(40, 40, w - 80, h - 80);
      c.strokeRect(64, 64, w - 128, h - 128);
      c.fillStyle = "#b8893a";
      c.beginPath();
      c.arc(w / 2, h / 2, 16, 0, Math.PI * 2);
      c.fill();
    });
    ceilTex.wrapS = ceilTex.wrapT = THREE.RepeatWrapping;
    ceilTex.repeat.set(HALL_W / 6, hallLen / 6);
    const ceil = new THREE.Mesh(
      new THREE.PlaneGeometry(HALL_W, hallLen),
      new THREE.MeshStandardMaterial({
        map: ceilTex,
        roughness: 0.8,
        emissive: 0x3a2410,
        emissiveIntensity: 0.55,
      })
    );
    ceil.rotation.x = Math.PI / 2;
    ceil.position.set(0, HALL_H, (Z_FRONT + Z_BACK) / 2);
    scene.add(ceil);

    // balok lengkung langit-langit
    for (let z = 1; z > Z_BACK; z -= 9) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(HALL_W, 0.32, 0.5), goldSoft);
      rib.position.set(0, HALL_H - 0.16, z - 4.5);
      scene.add(rib);
    }

    // ---------- lampu gantung ----------
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe9b8, toneMapped: false });
    const glowTex = glowTexture("rgba(255,226,160,0.9)", "rgba(255,200,110,0)");
    const chandelierZ: number[] = [];
    for (let z = -1; z > -58; z -= 9) chandelierZ.push(z);
    chandelierZ.forEach((z) => {
      const g = new THREE.Group();
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.04, 10, 48), gold);
      ring.rotation.x = Math.PI / 2;
      g.add(ring);
      const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.035, 10, 40), gold);
      ring2.rotation.x = Math.PI / 2;
      ring2.position.y = -0.28;
      g.add(ring2);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 10), bulbMat);
        b.position.set(Math.cos(a) * 0.9, 0.08, Math.sin(a) * 0.9);
        g.add(b);
      }
      const orn = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 16), gold);
      orn.position.y = -0.3;
      g.add(orn);
      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.6, 6), gold);
      chain.position.y = 0.8;
      g.add(chain);
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowTex,
          transparent: true,
          opacity: 0.55,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      sprite.scale.set(4.2, 4.2, 1);
      sprite.position.y = -0.1;
      g.add(sprite);
      g.position.set(0, 5.4, z);
      scene.add(g);
      const light = new THREE.PointLight(0xffd7a0, 34, 24, 2);
      light.position.set(0, 5.0, z);
      scene.add(light);
    });

    // ---------- patung ----------
    const heartSmall = heartGeometry(0.25, 0.05);
    function makeStatue(kind: number, side: number, z: number) {
      const g = new THREE.Group();
      const pedH = kind === 1 ? 1.7 : 1.35;
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.22, 1.25), plinth);
      base.position.y = 0.11;
      g.add(base);
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.95, pedH - 0.42, 0.95), plinth);
      col.position.y = 0.22 + (pedH - 0.42) / 2;
      g.add(col);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.99, 0.06, 0.99), goldSoft);
      trim.position.y = pedH - 0.26;
      g.add(trim);
      const top = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.16, 1.1), plinth);
      top.position.y = pedH - 0.08;
      g.add(top);

      const fig = new THREE.Group();
      fig.position.y = pedH;
      const robe: [number, number][] = [
        [0.001, 0], [0.38, 0], [0.36, 0.15], [0.3, 0.7], [0.24, 1.05],
        [0.2, 1.25], [0.27, 1.38], [0.26, 1.46], [0.12, 1.52], [0.09, 1.62],
        [0.001, 1.64],
      ];
      const addHead = (parent: THREE.Object3D, y: number, r: number) => {
        const head = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 20), marble);
        head.position.y = y;
        parent.add(head);
        const bun = new THREE.Mesh(new THREE.SphereGeometry(r * 0.55, 16, 14), marble);
        bun.position.set(0, y + r * 0.75, -r * 0.4);
        parent.add(bun);
      };
      if (kind === 0) {
        fig.add(lathe(robe, marble));
        addHead(fig, 1.77, 0.135);
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.62, 12), marble);
        arm.position.set(0.3, 1.74, 0);
        arm.rotation.z = -0.55;
        fig.add(arm);
        const hand = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), marble);
        hand.position.set(0.44, 2.0, 0);
        fig.add(hand);
        const heart = new THREE.Mesh(heartSmall, gold);
        heart.scale.setScalar(0.2);
        heart.position.set(0.45, 2.17, 0);
        fig.add(heart);
      } else if (kind === 1) {
        fig.add(
          lathe(
            [
              [0.001, 0], [0.3, 0], [0.32, 0.12], [0.27, 0.35], [0.18, 0.5],
              [0.1, 0.58], [0.09, 0.72], [0.001, 0.74],
            ],
            marble
          )
        );
        addHead(fig, 0.9, 0.16);
      } else {
        [-1, 1].forEach((d) => {
          const f = new THREE.Group();
          f.add(lathe(robe, marble));
          addHead(f, 1.77, 0.13);
          f.scale.setScalar(0.88);
          f.position.x = d * 0.27;
          f.rotation.z = -d * 0.09;
          f.rotation.y = -d * 0.4;
          fig.add(f);
        });
      }
      g.add(fig);
      g.rotation.y = (side < 0 ? Math.PI / 2 : -Math.PI / 2) + side * 0.3;
      g.position.set(side * 4.65, 0, z);
      scene.add(g);

      // pilaster di belakang
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.28, 6.4, 1.1), cream);
      pil.position.set(side * 5.85, 3.4, z);
      scene.add(pil);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.25, 1.4), gold);
      cap.position.set(side * 5.8, 6.5, z);
      scene.add(cap);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.3, 1.4), gold);
      foot.position.set(side * 5.8, 0.25, z);
      scene.add(foot);
    }
    const statueZ = [-5.5, -14.5, -23.5, -32.5, -41.5, -50.5];
    statueZ.forEach((z, i) => {
      makeStatue(i % 3, -1, z);
      makeStatue((i + 1) % 3, 1, z);
    });

    // ---------- tiang pilar marmer klasik megah di gerbang masuk & lorong ----------
    [-2.4, -18, -36].forEach((pz, idx) => {
      [-1, 1].forEach((side) => {
        const pillar = new THREE.Group();
        const colBase = new THREE.Mesh(
          new THREE.CylinderGeometry(0.46, 0.54, 0.42, 28),
          plinth
        );
        colBase.position.y = 0.21;
        pillar.add(colBase);

        const colRingBottom = new THREE.Mesh(
          new THREE.TorusGeometry(0.44, 0.045, 10, 32),
          gold
        );
        colRingBottom.rotation.x = Math.PI / 2;
        colRingBottom.position.y = 0.44;
        pillar.add(colRingBottom);

        const shaft = new THREE.Mesh(
          new THREE.CylinderGeometry(0.32, 0.38, 5.8, 28),
          marble
        );
        shaft.position.y = 3.35;
        pillar.add(shaft);

        const colRingTop = new THREE.Mesh(
          new THREE.TorusGeometry(0.38, 0.045, 10, 32),
          gold
        );
        colRingTop.rotation.x = Math.PI / 2;
        colRingTop.position.y = 6.26;
        pillar.add(colRingTop);

        const capital = new THREE.Mesh(
          new THREE.BoxGeometry(1.05, 0.34, 1.05),
          goldSoft
        );
        capital.position.y = 6.52;
        pillar.add(capital);

        pillar.position.set(side * (idx === 0 ? 3.25 : 4.15), 0, pz);
        scene.add(pillar);
      });
    });

    // ---------- bingkai foto ----------
    const pickables: THREE.Object3D[] = [];
    const pictureMats: (THREE.MeshBasicMaterial | undefined)[] = new Array(frames.length);
    const frameCoords = frames.map((_, i) => {
      const side = i % 2 === 0 ? -1 : 1;
      const row = Math.floor(i / 2);
      const z = -10 - row * 9;
      return {
        side,
        wallX: side * (HALL_W / 2),
        viewX: side * (HALL_W / 2 - 3.0),
        z,
        yaw: side < 0 ? Math.PI / 2 : -Math.PI / 2,
      };
    });
    const hints: THREE.Sprite[] = [];
    const hintTex = canvasTex(128, 128, (c, w, h) => {
      c.fillStyle = "rgba(20,4,8,0.85)";
      c.beginPath();
      c.arc(w / 2, h / 2, 54, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = "#f0cf85";
      c.lineWidth = 6;
      c.stroke();
      c.fillStyle = "#f0cf85";
      c.font = "italic 700 72px Georgia, serif";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("i", w / 2, h / 2 + 4);
    });
    const washTex = glowTexture("rgba(255,222,160,0.75)", "rgba(255,200,110,0)");

    const manager = new THREE.LoadingManager();
    let readyFired = false;
    const fireReady = () => {
      if (readyFired) return;
      readyFired = true;
      cbRef.current.onReady();
    };
    manager.onLoad = fireReady;
    const readyTimeout = window.setTimeout(fireReady, 6000);
    const loader = new THREE.TextureLoader(manager);

    frames.forEach((f, i) => {
      loader.load(f.src, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        const img = tex.image as { width: number; height: number };
        const ar = img.width / img.height;
        let fw = 3.3;
        let fh = fw / ar;
        if (fh > 2.6) {
          fh = 2.6;
          fw = fh * ar;
        }
        const side = i % 2 === 0 ? -1 : 1;
        const row = Math.floor(i / 2);
        const z = -10 - row * 9;
        const group = new THREE.Group();
        const border = 0.22;

        const outer2 = new THREE.Mesh(
          new THREE.BoxGeometry(fw + border * 2 + 0.28, fh + border * 2 + 0.28, 0.1),
          goldSoft
        );
        outer2.position.z = 0.05;
        group.add(outer2);
        const outer = new THREE.Mesh(
          new THREE.BoxGeometry(fw + border * 2, fh + border * 2, 0.16),
          gold
        );
        outer.position.z = 0.08;
        group.add(outer);
        const inner = new THREE.Mesh(new THREE.BoxGeometry(fw + 0.1, fh + 0.1, 0.18), cream);
        inner.position.z = 0.09;
        group.add(inner);

        const mat = new THREE.MeshBasicMaterial({
          map: tex,
          color: 0xd8d0c8,
          toneMapped: false,
        });
        pictureMats[i] = mat;
        const pic = new THREE.Mesh(new THREE.PlaneGeometry(fw, fh), mat);
        pic.position.z = 0.19;
        pic.userData.frameIndex = i;
        group.add(pic);
        pickables.push(pic);

        // lampu bingkai
        const bar = new THREE.Mesh(
          new THREE.BoxGeometry(0.7, 0.06, 0.09),
          new THREE.MeshBasicMaterial({ color: 0xffe9b8, toneMapped: false })
        );
        bar.position.set(0, fh / 2 + border + 0.34, 0.32);
        group.add(bar);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.3, 0.04), gold);
        arm.position.set(0, fh / 2 + border + 0.18, 0.22);
        group.add(arm);
        const wash = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: washTex,
            transparent: true,
            opacity: 0.22,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        wash.scale.set(fw * 1.7, fh * 1.7, 1);
        wash.position.set(0, 0, 0.5);
        group.add(wash);

        // papan nama
        const plaqueTex = canvasTex(512, 128, (c, w, h) => {
          c.fillStyle = "#1c0508";
          c.fillRect(0, 0, w, h);
          c.strokeStyle = "#d4a94f";
          c.lineWidth = 5;
          c.strokeRect(6, 6, w - 12, h - 12);
          c.fillStyle = "#d4a94f";
          c.textAlign = "center";
          c.font = "600 24px Georgia, serif";
          c.fillText(f.label.toUpperCase(), w / 2, 46);
          c.fillStyle = "#f6e9d2";
          c.font = "italic 34px Georgia, serif";
          c.fillText(f.title.length > 26 ? f.title.slice(0, 25) + "…" : f.title, w / 2, 92);
        });
        const plaque = new THREE.Mesh(
          new THREE.PlaneGeometry(1.5, 0.375),
          new THREE.MeshBasicMaterial({ map: plaqueTex, toneMapped: false })
        );
        plaque.position.set(0, -(fh / 2 + border + 0.45), 0.02);
        plaque.userData.frameIndex = i;
        group.add(plaque);
        pickables.push(plaque);

        const hint = new THREE.Sprite(
          new THREE.SpriteMaterial({ map: hintTex, transparent: true, depthWrite: false })
        );
        hint.scale.set(0.3, 0.3, 1);
        hint.position.set(fw / 2 + border + 0.05, -fh / 2 - border + 0.1, 0.35);
        group.add(hint);
        hints.push(hint);

        group.position.set(side * (HALL_W / 2 - 0.005), 2.75, z);
        group.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
        scene.add(group);
      });
    });

    // ---------- ujung ruangan: gerbang + altar ----------
    // gerbang
    const archOuter = new THREE.Shape();
    archOuter.moveTo(-3.1, 0);
    archOuter.lineTo(3.1, 0);
    archOuter.lineTo(3.1, 4);
    archOuter.absarc(0, 4, 3.1, 0, Math.PI, false);
    archOuter.lineTo(-3.1, 0);
    const archHole = new THREE.Path();
    archHole.moveTo(-2.6, 0);
    archHole.lineTo(-2.6, 4);
    archHole.absarc(0, 4, 2.6, Math.PI, 0, true);
    archHole.lineTo(2.6, 0);
    archHole.lineTo(-2.6, 0);
    archOuter.holes.push(archHole);
    const archFrame = new THREE.Mesh(
      new THREE.ExtrudeGeometry(archOuter, { depth: 0.4, bevelEnabled: false }),
      gold
    );
    archFrame.position.set(0, 0, Z_BACK + 0.02);
    scene.add(archFrame);

    const lightShape = new THREE.Shape();
    lightShape.moveTo(-2.6, 0);
    lightShape.lineTo(2.6, 0);
    lightShape.lineTo(2.6, 4);
    lightShape.absarc(0, 4, 2.6, 0, Math.PI, false);
    lightShape.lineTo(-2.6, 0);
    const doorTex = canvasTex(128, 256, (c, w, h) => {
      const g = c.createRadialGradient(w / 2, h * 0.45, 4, w / 2, h * 0.45, h * 0.62);
      g.addColorStop(0, "#fff6dc");
      g.addColorStop(0.45, "#ffd38a");
      g.addColorStop(1, "#c4587a");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    });
    doorTex.repeat.set(1 / 5.2, 1 / 6.6);
    doorTex.offset.set(0.5, 0);
    const door = new THREE.Mesh(
      new THREE.ShapeGeometry(lightShape, 24),
      new THREE.MeshBasicMaterial({ map: doorTex, toneMapped: false })
    );
    door.position.set(0, 0, Z_BACK + 0.06);
    scene.add(door);

    // tirai
    const curtainTex = canvasTex(256, 256, (c, w, h) => {
      for (let x = 0; x < w; x += 16) {
        const g = c.createLinearGradient(x, 0, x + 16, 0);
        g.addColorStop(0, "#4b0812");
        g.addColorStop(0.5, "#9a1428");
        g.addColorStop(1, "#4b0812");
        c.fillStyle = g;
        c.fillRect(x, 0, 16, h);
      }
    });
    [-1, 1].forEach((s) => {
      const cur = new THREE.Mesh(
        new THREE.PlaneGeometry(2.4, 6.4),
        new THREE.MeshStandardMaterial({
          map: curtainTex,
          roughness: 0.6,
          side: THREE.DoubleSide,
        })
      );
      cur.position.set(s * 4.7, 3.3, Z_BACK + 0.5);
      scene.add(cur);
    });
    const valance = new THREE.Mesh(new THREE.BoxGeometry(HALL_W, 0.5, 0.4), goldSoft);
    valance.position.set(0, 6.7, Z_BACK + 0.4);
    scene.add(valance);

    // panggung altar
    const dais = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.7, 0.3, 64), marble);
    dais.position.set(0, 0.15, -59);
    scene.add(dais);
    const daisTop = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.2, 0.25, 64), carpetMat);
    daisTop.position.set(0, 0.42, -59);
    scene.add(daisTop);
    const daisRing = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.04, 8, 80), gold);
    daisRing.rotation.x = Math.PI / 2;
    daisRing.position.set(0, 0.55, -59);
    scene.add(daisRing);
    const altarCol = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 1.2, 24), marble);
    altarCol.position.set(0, 1.15, -59);
    scene.add(altarCol);
    const altarTop = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.45, 0.12, 24), gold);
    altarTop.position.set(0, 1.81, -59);
    scene.add(altarTop);

    const heart = new THREE.Mesh(
      heartGeometry(0.35, 0.07),
      new THREE.MeshStandardMaterial({
        color: 0xd9153f,
        emissive: 0xa80a2c,
        emissiveIntensity: 0.9,
        metalness: 0.35,
        roughness: 0.22,
      })
    );
    heart.scale.setScalar(1.15);
    heart.position.set(0, 2.9, -59);
    scene.add(heart);
    const heartGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTexture("rgba(255,120,150,0.85)", "rgba(255,90,130,0)"),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.9,
      })
    );
    heartGlow.scale.set(6, 6, 1);
    heartGlow.position.set(0, 2.9, -59.2);
    scene.add(heartGlow);
    const altarLight = new THREE.PointLight(0xff9fb0, 55, 18, 2);
    altarLight.position.set(0, 3, -57.5);
    scene.add(altarLight);

    // ---------- partikel debu emas ----------
    const N = 450;
    const pPos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 11;
      pPos[i * 3 + 1] = 0.3 + Math.random() * 6.2;
      pPos[i * 3 + 2] = Z_BACK + 2 + Math.random() * (Z_FRONT - Z_BACK - 2);
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const dust = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({
        color: 0xffe2a8,
        size: 0.06,
        transparent: true,
        opacity: 0.7,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    scene.add(dust);

    // ---------- kontrol ----------
    const state = {
      x: 0,
      z: 2.5,
      vx: 0,
      vz: 0,
      yaw: 0,
      pitch: 0,
      ended: false,
      cinematic: 0,
      lastPct: -1,
      lastNear: -1 as number | null,
      bob: 0,
      glide: null as null | {
        idx: number;
        t: number;
        dur: number;
        sx: number;
        sz: number;
        syaw: number;
        spitch: number;
        tx: number;
        tz: number;
        tyaw: number;
        tpitch: number;
      },
    };

    const startGlide = (idx: number) => {
      if (state.glide || state.cinematic > 0) return;
      const fc = frameCoords[idx];
      if (!fc) return;
      sfxChime();
      inputRef.current.auto = false;
      inputRef.current.moveX = 0;
      inputRef.current.moveY = 0;
      state.vx = 0;
      state.vz = 0;
      state.glide = {
        idx,
        t: 0,
        dur: 0.55,
        sx: state.x,
        sz: state.z,
        syaw: state.yaw,
        spitch: state.pitch,
        tx: fc.viewX,
        tz: fc.z,
        tyaw: fc.yaw,
        tpitch: 0.14,
      };
    };

    const angleLerp = (a: number, b: number, t: number) => {
      let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
      if (diff < -Math.PI) diff += Math.PI * 2;
      return a + diff * t;
    };
    const keys = new Set<string>();
    const onKeyDown = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "SELECT" || t.tagName === "TEXTAREA")) return;
      keys.add(e.key.toLowerCase());
      if (e.key.startsWith("Arrow")) e.preventDefault();
    };
    const onKeyUp = (e: KeyboardEvent) => keys.delete(e.key.toLowerCase());
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const pick = (cx: number, cy: number) => {
      const rect = canvas.getBoundingClientRect();
      ndc.set(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObjects(pickables, false)[0];
      return hit && hit.distance < 22 ? (hit.object.userData.frameIndex as number) : -1;
    };

    let drag: {
      id: number; sx: number; sy: number; lx: number; ly: number; t: number; moved: boolean;
    } | null = null;
    let hovered = -1;
    const onDown = (e: PointerEvent) => {
      if (drag) return;
      canvas.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, lx: e.clientX, ly: e.clientY, t: performance.now(), moved: false };
    };
    const onMove = (e: PointerEvent) => {
      if (drag && drag.id === e.pointerId) {
        const dx = e.clientX - drag.lx;
        const dy = e.clientY - drag.ly;
        drag.lx = e.clientX;
        drag.ly = e.clientY;
        if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 8) drag.moved = true;
        if (!inputRef.current.locked) {
          const k = e.pointerType === "touch" ? 0.0058 : 0.0045;
          state.yaw -= dx * k;
          state.pitch = Math.max(-0.85, Math.min(0.85, state.pitch - dy * k));
        }
      } else if (e.pointerType === "mouse" && !inputRef.current.locked) {
        hovered = pick(e.clientX, e.clientY);
        canvas.style.cursor = hovered >= 0 ? "pointer" : "grab";
      }
    };
    const onUp = (e: PointerEvent) => {
      if (!drag || drag.id !== e.pointerId) return;
      const wasTap = !drag.moved && performance.now() - drag.t < 450;
      drag = null;
      if (wasTap && !inputRef.current.locked && !state.glide) {
        const idx = pick(e.clientX, e.clientY);
        if (idx >= 0) startGlide(idx);
      }
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.style.cursor = "grab";

    // ---------- ukuran ----------
    const resize = () => {
      const w = mount.clientWidth || 1;
      const h = mount.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const a = w / h;
      camera.fov = a < 0.8 ? 84 : a < 1.2 ? 74 : 66;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    // ---------- loop ----------
    const clock = new THREE.Clock();
    let raf = 0;
    let elapsed = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(clock.getDelta(), 0.05);
      elapsed += dt;
      const inp = inputRef.current;

      let fwd = 0;
      let str = 0;
      let turn = 0;

      // tangani permintaan fokus bingkai dari tombol HUD / keyboard E
      if (inp.request >= 0 && !inp.locked && !state.glide) {
        const reqIdx = inp.request;
        inp.request = -1;
        startGlide(reqIdx);
      } else if (inp.request >= 0) {
        inp.request = -1;
      }

      if (state.glide) {
        state.glide.t += dt;
        const raw = Math.min(1, state.glide.t / state.glide.dur);
        const ease = 1 - Math.pow(1 - raw, 3);
        state.x = state.glide.sx + (state.glide.tx - state.glide.sx) * ease;
        state.z = state.glide.sz + (state.glide.tz - state.glide.sz) * ease;
        state.yaw = angleLerp(state.glide.syaw, state.glide.tyaw, ease);
        state.pitch = state.glide.spitch + (state.glide.tpitch - state.glide.spitch) * ease;
        if (raw >= 1) {
          const openIdx = state.glide.idx;
          state.glide = null;
          cbRef.current.onFrameClick(openIdx);
        }
      } else {
        if (!inp.locked) {
          if (keys.has("w") || keys.has("arrowup")) fwd += 1;
          if (keys.has("s") || keys.has("arrowdown")) fwd -= 1;
          if (keys.has("d")) str += 1;
          if (keys.has("a")) str -= 1;
          if (keys.has("q") || keys.has("arrowleft")) turn += 1;
          if (keys.has("e") || keys.has("arrowright")) turn -= 1;
          fwd += inp.moveY;
          str += inp.moveX;
          if (inp.auto && fwd === 0 && str === 0) {
            fwd = 0.72;
            if (!drag) {
              state.x += (0 - state.x) * Math.min(1, dt * 0.9);
              state.yaw = angleLerp(state.yaw, 0, Math.min(1, dt * 1.1));
              state.pitch += (0 - state.pitch) * Math.min(1, dt * 1.1);
            }
          }
        }
        state.yaw += turn * 1.75 * dt;
        const len = Math.hypot(fwd, str);
        if (len > 1) {
          fwd /= len;
          str /= len;
        }
        const speed = keys.has("shift") ? 5.2 : 3.2;
        const sy = Math.sin(state.yaw);
        const cy = Math.cos(state.yaw);
        const tvx = (-sy * fwd + cy * str) * speed;
        const tvz = (-cy * fwd - sy * str) * speed;
        const accel = Math.min(1, dt * 10);
        state.vx += (tvx - state.vx) * accel;
        state.vz += (tvz - state.vz) * accel;
        state.x += state.vx * dt;
        state.z += state.vz * dt;
        state.x = Math.max(-3.8, Math.min(3.8, state.x));
        state.z = Math.max(-56.3, Math.min(5, state.z));
        const velMag = Math.hypot(state.vx, state.vz);
        state.bob += dt * (velMag > 0.25 ? 7.8 : 0);

        if (state.ended && state.z > -51.5) {
          state.ended = false;
        }
      }

      // deteksi bingkai terdekat untuk prompt ala game
      if (!inp.locked && !state.glide && state.cinematic <= 0) {
        let bestIdx: number | null = null;
        let bestDist = 4.5;
        frameCoords.forEach((fc, idx) => {
          const d = Math.hypot(fc.wallX - state.x, fc.z - state.z);
          if (d < bestDist) {
            bestDist = d;
            bestIdx = idx;
          }
        });
        if (bestIdx !== state.lastNear) {
          state.lastNear = bestIdx;
          cbRef.current.onNearFrame(bestIdx);
        }
      } else if (state.lastNear !== null) {
        state.lastNear = null;
        cbRef.current.onNearFrame(null);
      }

      // ujung ruangan
      if (!state.ended && state.z <= END_TRIGGER_Z) {
        state.ended = true;
        state.cinematic = 1.4;
        inp.locked = true;
        inp.auto = false;
        inp.moveX = 0;
        inp.moveY = 0;
      }
      if (state.cinematic > 0) {
        state.cinematic -= dt;
        const k = Math.min(1, dt * 2.6);
        state.x += (0 - state.x) * k;
        state.z += (-55.2 - state.z) * k;
        state.yaw += (0 - state.yaw) * k;
        state.pitch += (0.12 - state.pitch) * k;
        if (state.cinematic <= 0) cbRef.current.onReachEnd();
      }

      const bobOffset = Math.sin(state.bob) * 0.028;
      const idleSway =
        inp.locked && !state.ended && !state.glide && state.cinematic <= 0
          ? Math.sin(elapsed * 0.45) * 0.028
          : 0;
      camera.position.set(state.x, 1.65 + bobOffset, state.z);
      camera.rotation.set(state.pitch, state.yaw + idleSway, 0);

      const pct = Math.round(
        Math.max(0, Math.min(1, (2.5 - state.z) / (2.5 - -55))) * 100
      );
      if (pct !== state.lastPct) {
        state.lastPct = pct;
        cbRef.current.onProgress(pct);
      }

      // animasi dekor
      heart.rotation.y += dt * 0.9;
      heart.position.y = 2.9 + Math.sin(elapsed * 1.6) * 0.12;
      const pulse = 1.15 + Math.sin(elapsed * 3) * 0.05;
      heart.scale.setScalar(pulse);
      heartGlow.material.opacity = 0.7 + Math.sin(elapsed * 2.2) * 0.2;
      hints.forEach((h, i) => {
        const s = 0.3 + Math.sin(elapsed * 2.4 + i) * 0.03;
        h.scale.set(s, s, 1);
      });
      pictureMats.forEach((m) => m?.color.setHex(0xd8d0c8));
      if (hovered >= 0) {
        const m = pictureMats[hovered];
        if (m) m.color.setHex(0xffffff);
      }
      const arr = pGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < N; i++) {
        arr[i * 3 + 1] += dt * (0.05 + (i % 5) * 0.015);
        arr[i * 3] += Math.sin(elapsed * 0.4 + i) * dt * 0.05;
        if (arr[i * 3 + 1] > 6.6) arr[i * 3 + 1] = 0.3;
      }
      pGeo.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(readyTimeout);
      ro.disconnect();
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        const list = Array.isArray(mat) ? mat : mat ? [mat] : [];
        list.forEach((mm) => {
          const mp = mm as THREE.MeshBasicMaterial;
          mp.map?.dispose();
          mm.dispose();
        });
      });
      renderer.dispose();
      if (canvas.parentNode === mount) mount.removeChild(canvas);
    };
  }, [inputRef]);

  return <div ref={mountRef} className="absolute inset-0" />;
}
