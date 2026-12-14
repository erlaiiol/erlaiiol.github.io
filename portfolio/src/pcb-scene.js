// Circuit vivant — carte électronique photoréaliste en three.js.
// La mise en page HTML reste la référence : la puce se pose sur l'image du
// processeur, chaque piste rejoint la broche (<i>) du bouton de son projet.
// Sans WebGL 2, rien ne change : la scène SVG d'origine reste affichée.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Line2 } from 'three/examples/jsm/lines/Line2.js';
import { LineGeometry } from 'three/examples/jsm/lines/LineGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { createModules } from './modules.js';

// Énergie : cyan électrique (accent de l’interface : ambre/or des pastilles).
const ACID = new THREE.Color('#8eeaff');
const COPPER = new THREE.Color('#e0a15c');
const GOLD = new THREE.Color('#d6aa55');
const TILE = 26;            // taille monde d'une tuile de texture de carte
const PX_PER_UNIT = 58;     // densité visée à l'écran (pixels par unité)
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------------------------------------------------------------- utilitaires
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
const rand = rng(918);
const pick = list => list[Math.floor(rand() * list.length)];

function canvas(w, h = w) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}

// Bruit de valeur multi-octaves : petites grilles aléatoires agrandies en lissé.
function valueNoise(ctx, size, octaves, alpha, light, dark) {
  for (const [cells, a] of octaves) {
    const [n, nctx] = canvas(cells);
    const img = nctx.createImageData(cells, cells);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = rand() * 255;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
    }
    nctx.putImageData(img, 0, 0);
    ctx.save();
    ctx.globalAlpha = a * alpha;
    ctx.globalCompositeOperation = light ? 'soft-light' : 'multiply';
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    // 3 × 3 copies : le motif boucle sans couture sur la tuile.
    for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) ctx.drawImage(n, ox * size, oy * size, size, size);
    ctx.restore();
  }
}

// Dessine en boucle (tuile sans couture) : la fonction est appelée pour les 9 décalages.
function wrapped(ctx, size, draw) {
  for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) {
    ctx.save(); ctx.translate(ox * size, oy * size); draw(ctx); ctx.restore();
  }
}

// ---------------------------------------------------------- textures de carte
function boardTextures(size = 2048) {
  const [color, c] = canvas(size);
  const [height, h] = canvas(size);
  const [orm, o] = canvas(size);          // G = rugosité, B = métal (convention three)
  const S = size / TILE;                  // pixels de texture par unité monde

  // Vernis épargne vert profond, marbré.
  c.fillStyle = '#0a1d15'; c.fillRect(0, 0, size, size);
  valueNoise(c, size, [[6, .9], [24, .6], [96, .35], [384, .25]], 1, true);
  h.fillStyle = '#000'; h.fillRect(0, 0, size, size);
  o.fillStyle = 'rgb(0,150,0)'; o.fillRect(0, 0, size, size);

  // Plans de masse cuivre sous le vernis.
  const pours = Array.from({ length: 9 }, () => ({ x: rand() * size, y: rand() * size, w: (2 + rand() * 5) * S, h: (1.5 + rand() * 4) * S }));
  for (const p of pours) wrapped(c, size, ctx => {
    ctx.fillStyle = '#10291d';
    ctx.beginPath(); ctx.roundRect(p.x, p.y, p.w, p.h, 10); ctx.fill();
    ctx.strokeStyle = '#06130d'; ctx.lineWidth = 3; ctx.stroke();
  });

  // Bus de pistes à 45° sous vernis, avec vias.
  const traces = [];
  for (let b = 0; b < 46; b++) {
    const lanes = 1 + Math.floor(rand() * 6);
    let x = rand() * size, y = rand() * size;
    const pts = [[x, y]];
    let dir = pick([[1, 0], [0, 1], [-1, 0], [0, -1]]);
    for (let s = 0; s < 4 + rand() * 4; s++) {
      const len = (0.6 + rand() * 3.2) * S;
      x += dir[0] * len; y += dir[1] * len; pts.push([x, y]);
      const turn = rand() < .5 ? 1 : -1;
      const diag = [dir[0] - turn * dir[1], dir[1] + turn * dir[0]];
      const dl = (0.3 + rand()) * S;
      x += diag[0] * dl; y += diag[1] * dl; pts.push([x, y]);
      dir = rand() < .5 ? dir : [-turn * dir[1], turn * dir[0]];
    }
    traces.push({ pts, lanes, w: (0.05 + rand() * .07) * S, gap: (0.16 + rand() * .1) * S });
  }
  for (const t of traces) {
    for (let l = 0; l < t.lanes; l++) {
      const off = (l - (t.lanes - 1) / 2) * t.gap;
      const path = ctx => {
        ctx.beginPath();
        t.pts.forEach(([px, py], i) => (i ? ctx.lineTo(px + off, py + off * .4) : ctx.moveTo(px + off, py + off * .4)));
      };
      wrapped(c, size, ctx => { path(ctx); ctx.lineJoin = 'round'; ctx.strokeStyle = '#1d5238'; ctx.lineWidth = t.w; ctx.stroke(); });
      wrapped(h, size, ctx => { path(ctx); ctx.strokeStyle = '#8a8a8a'; ctx.lineWidth = t.w; ctx.stroke(); });
      const [ex, ey] = t.pts[t.pts.length - 1];
      wrapped(c, size, ctx => via(ctx, ex + off, ey + off * .4, t.w * 1.4));
      wrapped(o, size, ctx => { ctx.fillStyle = 'rgb(0,60,255)'; ctx.beginPath(); ctx.arc(ex + off, ey + off * .4, t.w * 1.4, 0, 7); ctx.fill(); });
      wrapped(h, size, ctx => { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + off, ey + off * .4, t.w * 1.4, 0, 7); ctx.fill(); });
    }
  }
  function via(ctx, x, y, r) {
    ctx.fillStyle = '#b89350'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.fillStyle = '#050a08'; ctx.beginPath(); ctx.arc(x, y, r * .45, 0, 7); ctx.fill();
  }
  // Champs de vias isolés.
  for (let i = 0; i < 260; i++) {
    const x = rand() * size, y = rand() * size, r = (0.05 + rand() * .06) * S;
    wrapped(c, size, ctx => via(ctx, x, y, r));
    wrapped(o, size, ctx => { ctx.fillStyle = 'rgb(0,55,255)'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); });
  }

  // Sérigraphie : empreintes, repères, inscriptions.
  const labels = ['R12', 'C7', 'U3', 'Q1', 'L2', 'D5', 'R48', 'C21', 'J1', 'TP4', 'Y1', 'U12', 'FB2', 'SW1', 'R7', 'C99'];
  c.font = `600 ${Math.round(.22 * S)}px "SFMono-Regular", Consolas, monospace`;
  for (let i = 0; i < 120; i++) {
    const x = rand() * size, y = rand() * size, w = (0.4 + rand() * 1.2) * S, hh = (0.25 + rand() * .8) * S;
    const label = pick(labels);
    const draw = ctx => {
      ctx.strokeStyle = 'rgba(214,220,205,.72)'; ctx.lineWidth = Math.max(2, .025 * S);
      if (rand() < .7) ctx.strokeRect(x, y, w, hh);
      ctx.fillStyle = 'rgba(214,220,205,.8)'; ctx.fillText(label, x, y - .06 * S);
      if (rand() < .3) { ctx.beginPath(); ctx.arc(x + .08 * S, y + .08 * S, .03 * S, 0, 7); ctx.fill(); }
    };
    wrapped(c, size, draw);
    wrapped(o, size, ctx => { ctx.globalAlpha = .9; ctx.strokeStyle = 'rgb(0,235,0)'; ctx.lineWidth = Math.max(2, .025 * S); ctx.strokeRect(x, y, w, hh); });
  }
  c.save();
  c.font = `900 ${Math.round(.55 * S)}px "Arial Narrow", Impact, sans-serif`;
  c.fillStyle = 'rgba(214,220,205,.55)';
  c.fillText('ELIOTT · CIRCUIT VIVANT', .8 * S, 2.2 * S);
  c.font = `600 ${Math.round(.26 * S)}px "SFMono-Regular", Consolas, monospace`;
  c.fillText('REV 2026.12 · LYON · FR · 4 LAYERS · ENIG', .8 * S, 2.7 * S);
  c.restore();

  // Rayures et voile de poussière sur le vernis (rugosité).
  for (let i = 0; i < 900; i++) {
    const x = rand() * size, y = rand() * size, a = rand() * Math.PI, l = (0.1 + rand() * .9) * S;
    o.strokeStyle = `rgba(0,${200 + rand() * 55},0,${.15 + rand() * .3})`;
    o.lineWidth = 1 + rand() * 1.5;
    o.beginPath(); o.moveTo(x, y); o.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); o.stroke();
  }
  valueNoise(o, size, [[32, .5], [256, .4]], .7, true);

  return { color, height, orm };
}

// Carte de normales à partir de la carte de hauteur (Sobel), en basse résolution.
function normalFromHeight(heightCanvas, out = 1024, strength = 2.2) {
  const [small, s] = canvas(out);
  s.drawImage(heightCanvas, 0, 0, out, out);
  const src = s.getImageData(0, 0, out, out).data;
  const [nc, n] = canvas(out);
  const img = n.createImageData(out, out);
  const at = (x, y) => src[(((y + out) % out) * out + ((x + out) % out)) * 4] / 255;
  for (let y = 0; y < out; y++) for (let x = 0; x < out; x++) {
    const dx = (at(x + 1, y) - at(x - 1, y)) * strength;
    const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
    const len = Math.hypot(dx, dy, 1);
    const i = (y * out + x) * 4;
    img.data[i] = (-dx / len * .5 + .5) * 255;
    img.data[i + 1] = (dy / len * .5 + .5) * 255;
    img.data[i + 2] = (1 / len * .5 + .5) * 255;
    img.data[i + 3] = 255;
  }
  n.putImageData(img, 0, 0);
  return nc;
}

function chipLabel() {
  const [cv, c] = canvas(1024);
  c.fillStyle = '#0d0f0f'; c.fillRect(0, 0, 1024, 1024);
  valueNoise(c, 1024, [[64, .5], [512, .35]], .55, true);
  c.fillStyle = '#16191a'; c.beginPath(); c.arc(110, 110, 34, 0, 7); c.fill();     // repère broche 1
  c.strokeStyle = '#2a2e2d'; c.lineWidth = 3; c.beginPath(); c.arc(110, 110, 34, 0, 7); c.stroke();
  c.fillStyle = '#5b605d';
  c.font = '900 150px "Arial Narrow", Impact, sans-serif'; c.textAlign = 'center';
  c.fillText('ELIOTT', 512, 430);
  c.font = '600 54px "SFMono-Regular", Consolas, monospace';
  ['RUST · PYTHON', 'CLAUDE CODE · CODEX', 'ANGULAR · GODOT', 'SWIFT · KOTLIN'].forEach((t, i) => c.fillText(t, 512, 560 + i * 74));
  c.font = '600 38px "SFMono-Regular", Consolas, monospace'; c.fillStyle = '#3e4341';
  c.fillText('LYN-0918 · 2026', 512, 900);
  return cv;
}

function glowSprite() {
  const [cv, c] = canvas(128);
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(cv);
}

// ------------------------------------------------------------------- scène
export function start() {
  const host = document.body;
  const processor = document.querySelector('.processor');
  const pins = [...document.querySelectorAll('[data-project]')].map(b => ({ id: b.dataset.project, el: b.querySelector('i') }));
  if (!host || !processor || !pins.length) return;
  const probe = document.createElement('canvas');
  if (!probe.getContext('webgl2')) return;

  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'high-performance' });
  renderer.setClearColor('#030605');
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const cv = renderer.domElement;
  cv.className = 'pcb-canvas';
  cv.setAttribute('aria-hidden', 'true');
  host.prepend(cv);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2('#030605', 0.018);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.32;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 400);

  // Lumières : clé chaude rasante, contre-jour froid, halo acide de la puce.
  const key = new THREE.DirectionalLight('#ffe9cf', 2.1);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0004;
  key.shadow.radius = 4;
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight('#7fd6ff', 0.9);
  scene.add(rim);
  scene.add(new THREE.HemisphereLight('#2a4a3c', '#020403', 0.35));
  const chipLight = new THREE.PointLight(ACID, 6, 14, 1.6);
  scene.add(chipLight);

  // --- carte
  const tex = boardTextures(2048);
  const toTex = (cnv, srgb) => {
    const t = new THREE.CanvasTexture(cnv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const boardMap = toTex(tex.color, true);
  const ormMap = toTex(tex.orm, false);
  const normalMap = toTex(normalFromHeight(tex.height), false);
  const boardMat = new THREE.MeshPhysicalMaterial({
    map: boardMap, roughnessMap: ormMap, metalnessMap: ormMap, normalMap,
    normalScale: new THREE.Vector2(0.9, 0.9), roughness: 1, metalness: 1,
    clearcoat: 1, clearcoatRoughness: 0.07,
  });
  const board = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), boardMat);
  board.rotation.x = -Math.PI / 2;
  board.receiveShadow = true;
  scene.add(board);

  // --- puce centrale
  const labelTex = new THREE.CanvasTexture(chipLabel());
  labelTex.colorSpace = THREE.SRGBColorSpace;
  labelTex.anisotropy = 8;
  const epoxy = new THREE.MeshPhysicalMaterial({ color: '#141716', roughness: .62, metalness: 0, clearcoat: .35, clearcoatRoughness: .5 });
  const epoxyTop = new THREE.MeshPhysicalMaterial({ map: labelTex, roughness: .5, metalness: 0, clearcoat: .5, clearcoatRoughness: .35 });
  const chip = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), [epoxy, epoxy, epoxyTop, epoxy, epoxy, epoxy]);
  chip.castShadow = chip.receiveShadow = true;
  scene.add(chip);
  const silver = new THREE.MeshStandardMaterial({ color: '#dfe3e6', metalness: 1, roughness: .22 });
  const goldMat = new THREE.MeshStandardMaterial({ color: GOLD, metalness: 1, roughness: .28 });
  const LEGS = 18;
  const legs = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), silver, LEGS * 4);
  const pads = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), goldMat, LEGS * 4);
  legs.castShadow = true;
  scene.add(legs, pads);
  const aura = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({
    map: glowSprite(), color: ACID, transparent: true, opacity: .22, blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  aura.rotation.x = -Math.PI / 2;
  scene.add(aura);

  // --- composants CMS (instanciés)
  const black = new THREE.MeshPhysicalMaterial({ color: '#0f1110', roughness: .55, clearcoat: .3 });
  const ceramic = new THREE.MeshStandardMaterial({ color: '#a8875c', roughness: .7 });
  const alu = new THREE.MeshStandardMaterial({ color: '#c9cdd1', metalness: .95, roughness: .32 });
  const sleeve = new THREE.MeshStandardMaterial({ color: '#1b2b4a', roughness: .45 });
  const box = new THREE.BoxGeometry(1, 1, 1);
  const cyl = new THREE.CylinderGeometry(1, 1, 1, 32);
  const MAX = 900;
  const parts = {
    resistor: new THREE.InstancedMesh(box, black, MAX),
    ceramic: new THREE.InstancedMesh(box, ceramic, MAX),
    caps: new THREE.InstancedMesh(box, silver, MAX * 2),
    ic: new THREE.InstancedMesh(box, black, 60),
    icLegs: new THREE.InstancedMesh(box, silver, 60 * 16),
    can: new THREE.InstancedMesh(cyl, alu, 40),
    canSleeve: new THREE.InstancedMesh(cyl, sleeve, 40),
    crystal: new THREE.InstancedMesh(box, new THREE.MeshStandardMaterial({ color: '#7d8389', metalness: 1, roughness: .38 }), 30),
  };
  for (const m of Object.values(parts)) { m.castShadow = true; m.receiveShadow = true; m.count = 0; scene.add(m); }

  // --- pistes des projets
  const traceUniforms = { uTime: { value: 0 } };
  const traces = new Map();   // id -> { mesh, mat, pts, len, active, glow, pad, ring }
  const traceGroup = new THREE.Group();
  scene.add(traceGroup);

  function traceMaterial() {
    const mat = new THREE.MeshPhysicalMaterial({ color: COPPER, metalness: .85, roughness: .34, clearcoat: .6, clearcoatRoughness: .2, emissive: ACID, emissiveIntensity: 0, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 });
    mat.userData.uActive = { value: 0 };
    mat.userData.uLen = { value: 1 };
    mat.onBeforeCompile = shader => {
      shader.uniforms.uTime = traceUniforms.uTime;
      shader.uniforms.uActive = mat.userData.uActive;
      shader.uniforms.uLen = mat.userData.uLen;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aDist;\nvarying float vDist;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvDist = aDist;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uTime, uActive, uLen;\nvarying float vDist;')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          float flow = fract(vDist * 0.35 - uTime * (0.45 + uActive * 0.9));
          float band = smoothstep(0.0, 0.08, flow) * smoothstep(0.32, 0.08, flow);
          float idle = 0.22 + 0.08 * sin(uTime * 1.7 + vDist);
          totalEmissiveRadiance = vec3(0.95, 0.48, 0.16) * idle * (1.0 - uActive) + emissive * (uActive * (1.6 + band * 6.0) + band * 0.55);`);
    };
    return mat;
  }

  // Ruban plat le long d'une polyligne, avec distance cumulée pour le flux lumineux.
  function ribbon(pts, width) {
    const pos = [], dist = [], idx = [];
    let acc = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const prev = pts[Math.max(0, i - 1)], next = pts[Math.min(pts.length - 1, i + 1)];
      const d = new THREE.Vector2(next.x - prev.x, next.z - prev.z).normalize();
      let nx = -d.y, nz = d.x;
      if (i > 0 && i < pts.length - 1) {
        // Jointure en onglet : largeur corrigée pour garder un ruban régulier.
        const a = new THREE.Vector2(p.x - prev.x, p.z - prev.z).normalize();
        const b = new THREE.Vector2(next.x - p.x, next.z - p.z).normalize();
        const t = a.clone().add(b).normalize();
        const miter = new THREE.Vector2(-t.y, t.x);
        const k = 1 / Math.max(.35, miter.dot(new THREE.Vector2(-a.y, a.x)));
        nx = miter.x * k; nz = miter.y * k;
      }
      if (i > 0) acc += Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z);
      pos.push(p.x + nx * width / 2, 0.012, p.z + nz * width / 2, p.x - nx * width / 2, 0.012, p.z - nz * width / 2);
      dist.push(acc, acc);
      if (i < pts.length - 1) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('aDist', new THREE.Float32BufferAttribute(dist, 1));
    g.setIndex(idx);
    g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(pos.length).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    return { geometry: g, length: acc };
  }

  // Routage à 45° : sortie de la puce, diagonale, puis ligne droite vers la broche.
  function route(chipC, half, target, slot, slots) {
    const dx = target.x - chipC.x, dz = target.z - chipC.z;
    const horizontal = Math.abs(dx) > Math.abs(dz) * .9;
    const spread = (slot - (slots - 1) / 2) * half * .38;
    const pts = [];
    if (horizontal) {
      const sx = Math.sign(dx);
      const start = new THREE.Vector3(chipC.x + sx * (half + .55), 0, chipC.z + spread);
      pts.push(new THREE.Vector3(chipC.x + sx * half * .6, 0, start.z), start);
      const run = Math.abs(target.x - start.x);
      const rise = target.z - start.z;
      const diag = Math.min(Math.abs(rise), Math.max(0, run - .6));
      const firstLeg = Math.max(.3, (run - diag) * .45);
      const a = new THREE.Vector3(start.x + sx * firstLeg, 0, start.z);
      const b = new THREE.Vector3(a.x + sx * diag, 0, a.z + Math.sign(rise) * diag);
      pts.push(a, b, new THREE.Vector3(target.x, 0, b.z));
      if (Math.abs(b.z - target.z) > .01) pts.push(new THREE.Vector3(target.x, 0, target.z));
    } else {
      const sz = Math.sign(dz);
      const start = new THREE.Vector3(chipC.x + spread, 0, chipC.z + sz * (half + .55));
      pts.push(new THREE.Vector3(start.x, 0, chipC.z + sz * half * .6), start);
      const run = Math.abs(target.z - start.z);
      const side = target.x - start.x;
      const diag = Math.min(Math.abs(side), Math.max(0, run - .6));
      const firstLeg = Math.max(.3, (run - diag) * .45);
      const a = new THREE.Vector3(start.x, 0, start.z + sz * firstLeg);
      const b = new THREE.Vector3(a.x + Math.sign(side) * diag, 0, a.z + sz * diag);
      pts.push(a, b, new THREE.Vector3(b.x, 0, target.z));
      if (Math.abs(b.x - target.x) > .01) pts.push(new THREE.Vector3(target.x, 0, target.z));
    }
    return pts.filter((p, i) => i === 0 || p.distanceTo(pts[i - 1]) > .02);
  }

  const ringGeo = new THREE.TorusGeometry(1, .28, 12, 40);
  const holeMat = new THREE.MeshBasicMaterial({ color: '#010201' });

  // --- particules : poussière en suspension (bokeh), impulsions, étincelles
  const glow = glowSprite();
  const DUST = matchMedia('(max-width: 760px)').matches ? 900 : 2600;
  const dustGeo = new THREE.BufferGeometry();
  const dustSeed = new Float32Array(DUST * 4);
  for (let i = 0; i < dustSeed.length; i++) dustSeed[i] = rand();
  dustGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(DUST * 3), 3));
  dustGeo.setAttribute('aSeed', new THREE.Float32BufferAttribute(dustSeed, 4));
  const dustMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: traceUniforms.uTime, uMap: { value: glow }, uBounds: { value: new THREE.Vector4(-10, -10, 20, 20) }, uScale: { value: 300 }, uFocus: { value: 30 } },
    vertexShader: `
      attribute vec4 aSeed; uniform float uTime, uScale, uFocus; uniform vec4 uBounds;
      varying float vAlpha; varying float vWarm;
      void main() {
        vec3 p = vec3(uBounds.x + aSeed.x * uBounds.z, 0.15 + pow(aSeed.y, 1.6) * 9.0, uBounds.y + aSeed.z * uBounds.w);
        float t = uTime * (0.05 + aSeed.w * 0.08);
        p.x += sin(t * 2.1 + aSeed.z * 40.0) * 0.9 + t * 0.6;
        p.z += cos(t * 1.7 + aSeed.x * 33.0) * 0.7;
        p.y += sin(t * 3.0 + aSeed.w * 20.0) * 0.35;
        p.x = uBounds.x + mod(p.x - uBounds.x, uBounds.z);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        float depth = -mv.z;
        float blur = abs(depth - uFocus) / uFocus;           // hors focale : gros disque pâle
        gl_PointSize = min(uScale * (0.035 + blur * 0.12 + aSeed.w * 0.03) / depth, 44.0);
        vAlpha = (0.42 - blur * 0.3) * smoothstep(3.0, 9.0, depth) * (0.35 + 0.65 * abs(sin(uTime * (0.6 + aSeed.x) + aSeed.y * 50.0)));
        vWarm = aSeed.x;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform sampler2D uMap; varying float vAlpha; varying float vWarm;
      void main() {
        vec4 s = texture2D(uMap, gl_PointCoord);
        vec3 col = mix(vec3(0.62, 0.9, 1.0), vec3(1.0, 0.84, 0.6), step(0.45, vWarm));
        gl_FragColor = vec4(col, s.a * max(vAlpha, 0.0) * 0.55);
      }`,
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  dust.frustumCulled = false;
  scene.add(dust);

  // Impulsions qui courent sur les pistes (tête + traînée).
  const PULSES = 64, TRAIL = 6;
  const pulseGeo = new THREE.BufferGeometry();
  const pulsePos = new Float32Array(PULSES * TRAIL * 3);
  const pulseAlpha = new Float32Array(PULSES * TRAIL);
  pulseGeo.setAttribute('position', new THREE.BufferAttribute(pulsePos, 3));
  pulseGeo.setAttribute('aAlpha', new THREE.BufferAttribute(pulseAlpha, 1));
  const pointMat = (size, color) => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uMap: { value: glow }, uSize: { value: size }, uColor: { value: color } },
    vertexShader: `attribute float aAlpha; uniform float uSize; varying float vA;
      void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vA = aAlpha; gl_PointSize = uSize * (0.4 + aAlpha) / -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform sampler2D uMap; uniform vec3 uColor; varying float vA;
      void main(){ float a = texture2D(uMap, gl_PointCoord).a * vA; gl_FragColor = vec4(uColor * (1.0 + vA * 2.5), a); }`,
  });
  const pulses = new THREE.Points(pulseGeo, pointMat(320, new THREE.Color('#bff3ff')));
  pulses.frustumCulled = false;
  scene.add(pulses);
  const pulseState = Array.from({ length: PULSES }, (_, i) => ({ id: null, t: rand(), speed: .1 + rand() * .15 }));

  // Étincelles de soudure au survol : segments additifs avec gravité et rebonds.
  const SPARKS = 420;
  const sparkPos = new Float32Array(SPARKS * 6);
  const sparkCol = new Float32Array(SPARKS * 6);
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  sparkGeo.setAttribute('color', new THREE.BufferAttribute(sparkCol, 3));
  const sparks = new THREE.LineSegments(sparkGeo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  sparks.frustumCulled = false;
  scene.add(sparks);
  const sparkState = Array.from({ length: SPARKS }, () => ({ life: 0, p: new THREE.Vector3(), v: new THREE.Vector3() }));
  let sparkNext = 0;
  function burst(at, count = 140) {
    for (let i = 0; i < count; i++) {
      const s = sparkState[sparkNext]; sparkNext = (sparkNext + 1) % SPARKS;
      const a = rand() * Math.PI * 2, sp = 2.5 + rand() * 9;
      s.p.copy(at).setY(.05);
      s.v.set(Math.cos(a) * sp, 3 + rand() * 7, Math.sin(a) * sp);
      s.life = .5 + rand() * .9;
    }
  }

  // Rais de lumière volumétriques (plans additifs) traversant la poussière.
  const beamTex = (() => {
    const [cvb, b] = canvas(64, 512);
    const g = b.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.35, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    b.fillStyle = g; b.fillRect(0, 0, 64, 512);
    const h = b.createLinearGradient(0, 0, 64, 0);
    h.addColorStop(0, 'rgba(0,0,0,1)'); h.addColorStop(.5, 'rgba(0,0,0,0)'); h.addColorStop(1, 'rgba(0,0,0,1)');
    b.globalCompositeOperation = 'destination-out'; b.fillStyle = h; b.fillRect(0, 0, 64, 512);
    return new THREE.CanvasTexture(cvb);
  })();
  const beams = [0, 1, 2].map(i => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({
      map: beamTex, color: i === 1 ? '#bfe9ff' : '#fff1d6', transparent: true, opacity: .025, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false,
    }));
    scene.add(m);
    return m;
  });

  // --- arcs électriques : décharges brèves, tremblantes, entre pattes, composants et pistes
  const ARCS = 14, ARC_PTS = 22;
  // Lignes épaisses (Line2) : cœur blanc-bleu très lumineux + halo large pour le bloom.
  const arcMaterials = [];
  const arcPositions = new Float32Array(ARC_PTS * 3);
  const arcs = Array.from({ length: ARCS }, () => {
    const coreMat = new LineMaterial({ color: new THREE.Color(0.8, 0.96, 1).multiplyScalar(5), linewidth: 2.2, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    const haloMat = new LineMaterial({ color: new THREE.Color(0.2, 0.62, 1).multiplyScalar(1.6), linewidth: 9, transparent: true, opacity: .45, blending: THREE.AdditiveBlending, depthWrite: false });
    arcMaterials.push(coreMat, haloMat);
    const core = new Line2(new LineGeometry(), coreMat);
    const halo = new Line2(new LineGeometry(), haloMat);
    core.frustumCulled = halo.frustumCulled = false;
    core.visible = halo.visible = false;
    scene.add(halo, core);
    return { core, halo, life: 0, from: new THREE.Vector3(), to: new THREE.Vector3(), height: .3, jitter: .2, next: 0 };
  });
  const arcLight = new THREE.PointLight('#9fe8ff', 0, 5, 2);
  scene.add(arcLight);
  let arcTimer = .5, arcFlash = 0;
  function shapeArc(a) {
    const pos = arcPositions;
    const dir = tmp2.subVectors(a.to, a.from);
    const len = dir.length();
    const side = new THREE.Vector3(-dir.z, 0, dir.x).normalize();
    for (let i = 0; i < ARC_PTS; i++) {
      const u = i / (ARC_PTS - 1);
      const env = Math.sin(u * Math.PI);
      const j = (rand() - .5) * a.jitter * len * env;
      const jy = (rand() - .5) * a.jitter * .6 * len * env;
      pos[i * 3] = a.from.x + dir.x * u + side.x * j;
      pos[i * 3 + 1] = .03 + a.height * env * len + jy;
      pos[i * 3 + 2] = a.from.z + dir.z * u + side.z * j;
    }
    // Nouvelle géométrie à chaque tremblement : LineGeometry ne se redimensionne pas.
    a.core.geometry.dispose(); a.halo.geometry.dispose();
    a.core.geometry = new LineGeometry().setPositions(pos);
    a.halo.geometry = new LineGeometry().setPositions(pos);
    a.core.computeLineDistances(); a.halo.computeLineDistances();
  }
  function spawnArc(kind) {
    const a = arcs.find(x => x.life <= 0);
    if (!a) return;
    const list = [...traces.values()];
    if (kind === 'trace' && list.length) {
      // Décharge qui rampe le long d'une piste : favorise la piste active.
      const t = (active && traces.get(active) && rand() < .7) ? traces.get(active) : list[Math.floor(rand() * list.length)];
      const u = .1 + rand() * .75;
      a.from.copy(pointAt(t, u)); a.to.copy(pointAt(t, Math.min(1, u + .05 + rand() * .12)));
      a.height = .08 + rand() * .12; a.jitter = .25;
    } else if (kind === 'pins') {
      // Saut entre deux pattes voisines de la puce, ou de la puce vers une pastille.
      const side = Math.floor(rand() * 4), dir = [[1, 0], [-1, 0], [0, 1], [0, -1]][side];
      const along = (rand() * 2 - 1) * chipHalf * .8;
      const out = chipHalf * 1.12;
      a.from.set(chipCenter.x + (dir[0] ? dir[0] * out : along), 0, chipCenter.z + (dir[1] ? dir[1] * out : along));
      const reach = chipHalf * (.25 + rand() * .6);
      a.to.set(a.from.x + (dir[0] ? dir[0] * reach : (rand() - .5) * reach), 0, a.from.z + (dir[1] ? dir[1] * reach : (rand() - .5) * reach));
      a.height = .18 + rand() * .2; a.jitter = .35;
    } else {
      // Arc libre entre deux points proches de la carte visible.
      const b = dustMat.uniforms.uBounds.value;
      a.from.set(b.x + rand() * b.z, 0, b.y + rand() * b.w);
      const ang = rand() * Math.PI * 2, d = .5 + rand() * 1.6;
      a.to.set(a.from.x + Math.cos(ang) * d, 0, a.from.z + Math.sin(ang) * d);
      a.height = .15 + rand() * .25; a.jitter = .4;
    }
    a.life = .07 + rand() * .2;
    a.next = 0;
    a.core.visible = a.halo.visible = true;
    shapeArc(a);
    arcLight.position.lerpVectors(a.from, a.to, .5).setY(.6);
    arcFlash = 1;
  }
  const tmp2 = new THREE.Vector3();

  // --- post-traitement : bloom, aberration chromatique, grain, vignette
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), .75, .5, .82);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const finish = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) }, uTop: { value: .22 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `
      uniform sampler2D tDiffuse; uniform float uTime, uTop; uniform vec2 uRes; varying vec2 vUv;
      float hash(vec2 p){ p = fract(p * vec2(443.897, 441.423)); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x); }
      // Pavage hexagonal : coordonnées locales (xy) et identifiant de cellule (zw).
      vec4 hexTile(vec2 p){
        const vec2 r = vec2(1.0, 1.7320508);
        vec2 a = mod(p, r) - r * 0.5;
        vec2 b = mod(p - r * 0.5, r) - r * 0.5;
        vec2 g = dot(a, a) < dot(b, b) ? a : b;
        return vec4(g, p - g);
      }
      float hexDist(vec2 p){ p = abs(p); return max(dot(p, normalize(vec2(1.0, 1.7320508))), p.x); }
      void main(){
        vec2 px = vUv * uRes;
        // Hexagones invisibles : chaque alvéole est une lentille d'eau qui ondule.
        vec4 hx = hexTile(px / 46.0);
        float id = hash(hx.zw);
        float t = uTime;
        vec2 wobble = vec2(sin(t * 0.6 + id * 40.0), cos(t * 0.75 + id * 31.0)) * 0.0011;
        vec2 lens = hx.xy * 0.003 * (0.55 + 0.45 * sin(t * 0.45 + id * 12.0));
        // Pluie : gouttes qui glissent dans des colonnes, avec traînée et effet de lentille.
        vec2 grid = vec2(74.0, 150.0);
        vec2 rg = px / grid + vec2(0.0, t * 0.05);
        vec2 cell = floor(rg);
        float rh = hash(cell + 3.1);
        float fall = fract(t * (0.07 + rh * 0.09) + rh * 7.0);
        vec2 local = fract(rg) - vec2(0.3 + rh * 0.4, 1.0 - fall);
        float alive = step(0.55, rh);
        float drop = smoothstep(0.075, 0.0, length(local * vec2(1.0, 0.62))) * alive;
        float trail = smoothstep(0.018, 0.0, abs(local.x)) * smoothstep(0.0, 0.45, local.y) * smoothstep(0.75, 0.0, local.y) * alive;
        vec2 rain = -local * drop * 0.05 + vec2(0.0, trail * 0.0015);
        vec2 uv = vUv + wobble + lens + rain;
        vec2 c = uv - 0.5; float r2 = dot(c, c);
        vec2 off = c * r2 * 0.018 + (wobble + lens) * 0.6;
        vec3 col = vec3(texture2D(tDiffuse, uv + off).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv - off).b);
        // Reflets des gouttes et arêtes à peine perceptibles des alvéoles.
        col += drop * vec3(0.10, 0.12, 0.12) + trail * 0.025;
        col += smoothstep(0.47, 0.5, hexDist(hx.xy)) * 0.018 * (0.5 + 0.5 * sin(t * 0.8 + id * 20.0));
        // Grille naturelle très fine (trame d'écran) et grain animé.
        float mesh = (1.0 - 0.045 * step(2.0, mod(px.y, 3.0))) * (1.0 - 0.025 * step(2.0, mod(px.x, 3.0)));
        col *= mesh;
        float grain = hash(px + fract(t * 7.13) * 91.7) - 0.5;
        col += grain * 0.08 * (1.0 - dot(col, vec3(0.33)) * 0.6);
        col *= 1.0 - smoothstep(0.18, 0.75, length(vUv - 0.5) * length(vUv - 0.5) * 1.35) * 0.72;   // vignette
        col *= mix(0.25, 1.0, smoothstep(1.0, 1.0 - uTop, vUv.y));       // en-tête lisible
        col *= mix(0.55, 1.0, smoothstep(0.0, 0.12, vUv.y));            // pied de page
        col = pow(max(col, 0.0), vec3(0.96)) * vec3(0.98, 1.0, 0.97);
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  composer.addPass(finish);

  // ------------------------------------------------------------ mise en page
  const ray = new THREE.Raycaster();
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  let W = 1, H = 1, base = { pos: new THREE.Vector3(), target: new THREE.Vector3() };
  let chipCenter = new THREE.Vector3(), chipHalf = 1;
  const keyBase = new THREE.Vector3(); let keySpan = 20;

  function toBoard(x, y) {
    ray.setFromCamera(new THREE.Vector2(x / W * 2 - 1, -(y / H) * 2 + 1), camera);
    const out = new THREE.Vector3();
    return ray.ray.intersectPlane(plane, out) ? out : null;
  }
  // Modules personnels (danse, piano, livre, prompt, basket, manga).
  const modules = createModules({ scene, camera, toBoard, burst, host });

  function layout() {
    const hostRect = host.getBoundingClientRect();
    host.style.minHeight = '';
    W = Math.max(1, hostRect.width); H = Math.max(1, hostRect.height);
    renderer.setPixelRatio(Math.min(devicePixelRatio, quality));
    renderer.setSize(W, H, false);
    composer.setPixelRatio(Math.min(devicePixelRatio, quality));
    composer.setSize(W, H);
    finish.uniforms.uRes.value.set(W, H);
    for (const m of arcMaterials) m.resolution.set(W * renderer.getPixelRatio(), H * renderer.getPixelRatio());
    camera.aspect = W / H;

    // Caméra : inclinaison plus forte sur grand écran, presque verticale sur mobile.
    const narrow = W < 760;
    const tilt = THREE.MathUtils.degToRad(narrow ? 80 : 58);
    camera.fov = narrow ? 24 : 30;
    const visibleH = H / PX_PER_UNIT;
    const dist = visibleH / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * (narrow ? 1 : 0.9);
    base.target.set(0, 0, 0);
    base.pos.set(0, Math.sin(tilt) * dist, Math.cos(tilt) * dist);
    camera.position.copy(base.pos); camera.lookAt(base.target); camera.updateProjectionMatrix(); camera.updateMatrixWorld();

    // Étendue visible de la carte.
    const corners = [[0, 0], [W, 0], [0, H], [W, H]].map(([x, y]) => toBoard(x, y)).filter(Boolean);
    const xs = corners.map(p => p.x), zs = corners.map(p => p.z);
    const minX = Math.min(...xs) - 6, maxX = Math.max(...xs) + 6, minZ = Math.min(...zs) - 6, maxZ = Math.max(...zs) + 6;
    board.scale.set(maxX - minX, maxZ - minZ, 1);
    board.position.set((minX + maxX) / 2, 0, (minZ + maxZ) / 2);
    for (const t of [boardMap, ormMap, normalMap]) { t.repeat.set(board.scale.x / TILE, board.scale.y / TILE); t.needsUpdate = true; }
    dustMat.uniforms.uBounds.value.set(minX, minZ, maxX - minX, maxZ - minZ);
    dustMat.uniforms.uScale.value = H * renderer.getPixelRatio() * .9;
    dustMat.uniforms.uFocus.value = dist;
    for (const m of [pulses.material]) m.uniforms.uSize.value = H * renderer.getPixelRatio() * .42;

    // Lumière clé et ombres cadrées sur la zone visible.
    const span = Math.max(maxX - minX, maxZ - minZ);
    key.position.set(minX - span * .55, span * .42, (minZ + maxZ) / 2 - span * .1);
    keyBase.copy(key.position); keySpan = span;
    key.target.position.set((minX + maxX) / 2, 0, (minZ + maxZ) / 2);
    const sc = key.shadow.camera;
    sc.left = sc.bottom = -span * .7; sc.right = sc.top = span * .7; sc.near = 1; sc.far = span * 3; sc.updateProjectionMatrix();
    rim.position.set(maxX, span * .25, maxZ);

    // Puce sur le processeur HTML.
    const pr = processor.getBoundingClientRect();
    const cx = pr.left + pr.width / 2 - hostRect.left, cy = pr.top + pr.height / 2 - hostRect.top;
    const c0 = toBoard(cx, cy), cl = toBoard(cx - pr.width * .31, cy), crr = toBoard(cx + pr.width * .31, cy);
    if (!c0 || !cl || !crr) return;
    chipCenter.copy(c0); chipHalf = Math.max(.6, cl.distanceTo(crr) / 2);
    chip.scale.set(chipHalf * 2, chipHalf * .22, chipHalf * 2);
    chip.position.set(c0.x, chipHalf * .11 + .06, c0.z);
    chipLight.position.set(c0.x, chipHalf * 1.6, c0.z);
    aura.position.set(c0.x, .02, c0.z); aura.scale.setScalar(chipHalf * 6.5);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
    let k = 0;
    for (let side = 0; side < 4; side++) for (let i = 0; i < LEGS; i++) {
      const f = (i + .5) / LEGS * 2 - 1;
      const along = f * chipHalf * .86;
      const out = chipHalf + chipHalf * .07;
      const dir = [[1, 0], [-1, 0], [0, 1], [0, -1]][side];
      const x = c0.x + (dir[0] ? dir[0] * out : along), z = c0.z + (dir[1] ? dir[1] * out : along);
      const lw = chipHalf * .045, ll = chipHalf * .16;
      s.set(dir[0] ? ll : lw, chipHalf * .025, dir[1] ? ll : lw);
      q.setFromAxisAngle(new THREE.Vector3(dir[1], 0, -dir[0]), .35);
      m4.compose(p.set(x, chipHalf * .06, z), q, s); legs.setMatrixAt(k, m4);
      s.set(dir[0] ? ll * 1.3 : lw * 1.4, .01, dir[1] ? ll * 1.3 : lw * 1.4);
      m4.compose(p.set(x + dir[0] * ll * .35, .006, z + dir[1] * ll * .35), new THREE.Quaternion(), s); pads.setMatrixAt(k, m4);
      k++;
    }
    legs.instanceMatrix.needsUpdate = pads.instanceMatrix.needsUpdate = true;

    // Modules : placés hors des boutons, du processeur et du titre.
    const avoid = [...document.querySelectorAll('[data-project], .processor, .intro .w, .intro .lede, .header')]
      .map(el => el.getBoundingClientRect()).filter(r => r.width)
      .map(r => ({ left: r.left - hostRect.left, right: r.right - hostRect.left, top: r.top - hostRect.top, bottom: r.bottom - hostRect.top }));
    modules.layout({ W, H, hostRect, avoid });

    // Pistes vers les broches des boutons.
    for (const t of traces.values()) { traceGroup.remove(t.mesh, t.ring, t.hole); t.mesh.geometry.dispose(); }
    const targets = pins.map(pin => {
      const r = pin.el.getBoundingClientRect();
      return { id: pin.id, at: r.width ? toBoard(r.left + r.width / 2 - hostRect.left, r.top + r.height / 2 - hostRect.top) : null };
    }).filter(t => t.at);
    const groups = {};
    for (const t of targets) {
      const dx = t.at.x - c0.x, dz = t.at.z - c0.z;
      const key2 = Math.abs(dx) > Math.abs(dz) * .9 ? (dx > 0 ? 'E' : 'W') : (dz > 0 ? 'S' : 'N');
      (groups[key2] ||= []).push(t);
    }
    for (const list of Object.values(groups)) {
      list.sort((a, b) => (a.at.z - b.at.z) || (a.at.x - b.at.x));
      list.forEach((t, slot) => {
        const pts = route(c0, chipHalf, t.at, slot, list.length);
        const { geometry, length } = ribbon(pts, Math.max(.16, chipHalf * .13));
        const old = traces.get(t.id);
        const mat = old?.mat ?? traceMaterial();
        mat.userData.uLen.value = length;
        const mesh = new THREE.Mesh(geometry, mat);
        mesh.receiveShadow = true;
        const ring = new THREE.Mesh(ringGeo, goldMat);
        ring.rotation.x = Math.PI / 2; ring.position.copy(t.at).setY(.02); ring.scale.setScalar(chipHalf * .14);
        const hole = new THREE.Mesh(new THREE.CircleGeometry(1, 24), holeMat);
        hole.rotation.x = -Math.PI / 2; hole.position.copy(t.at).setY(.03); hole.scale.setScalar(chipHalf * .08);
        traceGroup.add(mesh, ring, hole);
        traces.set(t.id, { mesh, mat, ring, hole, pts, len: length, active: old?.active ?? 0, target: old?.target ?? 0, at: t.at });
      });
    }
    scatter(minX, maxX, minZ, maxZ);

    // Rais de lumière depuis le coin haut gauche.
    beams.forEach((b, i) => {
      const h = span * .9;
      b.scale.set(span * (.08 + i * .05), h, 1);
      b.position.set(minX + span * (.18 + i * .16), h * .32, minZ + span * (.15 + i * .1));
      b.rotation.set(-.35, .6 - i * .25, .55);
    });
  }

  // Composants dispersés hors de la puce et des couloirs de pistes.
  function scatter(minX, maxX, minZ, maxZ) {
    const r = rng(2026);
    const near = (x, z, pad) => {
      for (const f of modules.footprints) if (Math.abs(x - f.x) < f.hw + pad + .3 && Math.abs(z - f.z) < f.hd + pad + .3) return true;
      if (Math.abs(x - chipCenter.x) < chipHalf * 1.6 + pad && Math.abs(z - chipCenter.z) < chipHalf * 1.6 + pad) return true;
      for (const t of traces.values()) for (let i = 1; i < t.pts.length; i++) {
        const a = t.pts[i - 1], b = t.pts[i];
        const abx = b.x - a.x, abz = b.z - a.z, L = abx * abx + abz * abz || 1;
        const u = Math.max(0, Math.min(1, ((x - a.x) * abx + (z - a.z) * abz) / L));
        if (Math.hypot(a.x + abx * u - x, a.z + abz * u - z) < pad + .45) return true;
      }
      return false;
    };
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
    const counts = { resistor: 0, ceramic: 0, caps: 0, ic: 0, icLegs: 0, can: 0, canSleeve: 0, crystal: 0 };
    const put = (name, pos, quat, scale) => { m4.compose(pos, quat, scale); parts[name].setMatrixAt(counts[name]++, m4); };
    const area = (maxX - minX) * (maxZ - minZ);
    const n = Math.min(MAX - 1, Math.floor(area * 1.15));
    for (let i = 0; i < n; i++) {
      const x = minX + r() * (maxX - minX), z = minZ + r() * (maxZ - minZ);
      const kind = r();
      const rot = r() < .5 ? 0 : Math.PI / 2;
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rot);
      const ax = new THREE.Vector3(Math.cos(rot), 0, -Math.sin(rot));
      if (kind < .62) {                                   // résistances et condensateurs 0603/0805
        if (near(x, z, .3)) continue;
        const L = .26 + r() * .18, Wd = L * .52, Hh = L * .32;
        const res = r() < .5;
        put(res ? 'resistor' : 'ceramic', p.set(x, Hh / 2, z), q, s.set(L * .72, Hh, Wd));
        for (const sgn of [-1, 1]) put('caps', p.set(x + ax.x * sgn * L * .43, Hh / 2, z + ax.z * sgn * L * .43), q, s.set(L * .16, Hh * 1.02, Wd * 1.02));
      } else if (kind < .7 && counts.ic < 60) {            // petits circuits SOIC
        if (near(x, z, 1.1)) continue;
        const L = 1 + r() * .5, Wd = .55 + r() * .2;
        put('ic', p.set(x, .09, z), q, s.set(L, .16, Wd));
        for (let j = 0; j < 8 && counts.icLegs < 60 * 16 - 2; j++) for (const sgn of [-1, 1]) {
          const along = (j / 7 - .5) * L * .85;
          const perp = new THREE.Vector3(-ax.z, 0, ax.x);
          put('icLegs', p.set(x + ax.x * along + perp.x * sgn * Wd * .62, .04, z + ax.z * along + perp.z * sgn * Wd * .62), q, s.set(.05, .035, .2));
        }
      } else if (kind < .74 && counts.can < 40) {           // condensateurs électrolytiques
        if (near(x, z, .9)) continue;
        const R = .32 + r() * .22, Hc = .7 + r() * .5;
        put('canSleeve', p.set(x, Hc / 2, z), new THREE.Quaternion(), s.set(R * 1.02, Hc * .82, R * 1.02));
        put('can', p.set(x, Hc * .5, z), new THREE.Quaternion(), s.set(R, Hc, R));
      } else if (kind < .76 && counts.crystal < 30) {       // quartz
        if (near(x, z, .7)) continue;
        put('crystal', p.set(x, .12, z), q, s.set(.95, .24, .42));
      }
    }
    for (const [name, mesh] of Object.entries(parts)) { mesh.count = counts[name]; mesh.instanceMatrix.needsUpdate = true; }
  }

  // --------------------------------------------------------------- animation
  let active = null;
  addEventListener('pcb:focus', e => {
    active = e.detail?.id ?? null;
    const t = traces.get(active);
    if (t) { burst(t.at, 220); flash = 1; }
  });
  addEventListener('pcb:blur', () => { active = null; });

  const pointer = new THREE.Vector2(), pointerSmooth = new THREE.Vector2();
  addEventListener('pointermove', e => { pointer.set(e.clientX / innerWidth - .5, e.clientY / innerHeight - .5); }, { passive: true });

  let quality = Math.min(1.5, devicePixelRatio);
  let flash = 0, last = performance.now(), slowFrames = 0, running = false, visible = true;
  const tmp = new THREE.Vector3();

  function pointAt(t, u) {
    let d = u * t.len;
    for (let i = 1; i < t.pts.length; i++) {
      const seg = t.pts[i].distanceTo(t.pts[i - 1]);
      if (d <= seg) return tmp.lerpVectors(t.pts[i - 1], t.pts[i], seg ? d / seg : 0);
      d -= seg;
    }
    return tmp.copy(t.pts[t.pts.length - 1]);
  }

  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    const time = now / 1000;
    traceUniforms.uTime.value = time;
    finish.uniforms.uTime.value = time;

    // Parallaxe très douce : la carte reste calée sur les boutons HTML.
    pointerSmooth.lerp(pointer, 1 - Math.exp(-dt * 3));
    camera.position.copy(base.pos).add(tmp.set(pointerSmooth.x * .5, 0, pointerSmooth.y * .35));
    camera.lookAt(base.target);

    // Pistes : montée et descente douces de l'activation.
    for (const [id, t] of traces) {
      t.active += ((id === active ? 1 : 0) - t.active) * (1 - Math.exp(-dt * 6));
      t.surge = (t.surge ?? 0) * Math.exp(-dt * 5);
      t.mat.userData.uActive.value = Math.min(1.4, t.active + t.surge * .7);
    }
    flash *= Math.exp(-dt * 3);
    chipLight.intensity = 3.5 + Math.sin(time * 2.2) * 1 + flash * 16 + (active ? 3 : 0);
    aura.material.opacity = .16 + Math.sin(time * 1.4) * .04 + flash * .25 + (active ? .08 : 0);

    // Impulsions : la moitié suit la piste active quand il y en a une.
    const ids = [...traces.keys()];
    if (ids.length) {
      let k = 0;
      pulseState.forEach((ps, i) => {
        if (!ps.id || ps.t >= 1) {
          ps.id = active && i % 2 === 0 ? active : ids[Math.floor(rand() * ids.length)];
          ps.t = 0; ps.speed = (.12 + rand() * .18);
        }
        const tr = traces.get(ps.id);
        if (!tr) return;
        const boost = ps.id === active ? 2.4 : 1;
        ps.t += dt * ps.speed * boost * (6 / Math.max(2, tr.len));
        for (let j = 0; j < TRAIL; j++) {
          const u = Math.max(0, ps.t - j * .012 * (6 / Math.max(2, tr.len)));
          const pnt = pointAt(tr, u);
          pulsePos[k * 3] = pnt.x; pulsePos[k * 3 + 1] = .06; pulsePos[k * 3 + 2] = pnt.z;
          const fade = Math.sin(Math.min(1, ps.t) * Math.PI);
          pulseAlpha[k] = (1 - j / TRAIL) * fade * (ps.id === active ? 1 : .35);
          k++;
        }
      });
      pulseGeo.attributes.position.needsUpdate = pulseGeo.attributes.aAlpha.needsUpdate = true;
    }

    // Arcs électriques : salves aléatoires, plus fréquentes autour du projet survolé.
    arcTimer -= dt;
    if (arcTimer <= 0) {
      const burstN = 1 + Math.floor(rand() * (active ? 3 : 2));
      for (let i = 0; i < burstN; i++) spawnArc(rand() < (active ? .6 : .4) ? 'trace' : rand() < .55 ? 'pins' : 'free');
      arcTimer = (active ? .12 : .35) + rand() * (active ? .35 : .9);
    }
    for (const a of arcs) {
      if (a.life <= 0) continue;
      a.life -= dt; a.next -= dt;
      if (a.next <= 0) { shapeArc(a); a.next = 1 / 30; }
      const flick = rand() < .25 ? .2 : 1;
      a.core.material.opacity = flick; a.halo.material.opacity = .45 * flick;
      if (a.life <= 0) a.core.visible = a.halo.visible = false;
    }
    arcFlash *= Math.exp(-dt * 18);
    arcLight.intensity = arcFlash * 9;
    // Surtension occasionnelle sur une piste au repos.
    if (rand() < dt * .35 && traces.size) {
      const list = [...traces.values()];
      list[Math.floor(rand() * list.length)].surge = 1;
    }

    // Étincelles.
    for (let i = 0; i < SPARKS; i++) {
      const s = sparkState[i];
      const o = i * 6;
      if (s.life <= 0) { sparkCol.fill(0, o, o + 6); continue; }
      s.life -= dt;
      s.v.y -= 22 * dt;
      s.p.addScaledVector(s.v, dt);
      if (s.p.y < .02) { s.p.y = .02; s.v.y *= -.35; s.v.x *= .6; s.v.z *= .6; }
      sparkPos[o] = s.p.x; sparkPos[o + 1] = s.p.y; sparkPos[o + 2] = s.p.z;
      sparkPos[o + 3] = s.p.x - s.v.x * .025; sparkPos[o + 4] = s.p.y - s.v.y * .025; sparkPos[o + 5] = s.p.z - s.v.z * .025;
      const heat = Math.min(1, s.life * 1.6) * 1.6;
      sparkCol[o] = 1 * heat * 3; sparkCol[o + 1] = (.55 + heat * .45) * heat * 2.6; sparkCol[o + 2] = .25 * heat * heat * 2;
      sparkCol[o + 3] = sparkCol[o] * .25; sparkCol[o + 4] = sparkCol[o + 1] * .2; sparkCol[o + 5] = sparkCol[o + 2] * .2;
    }
    sparkGeo.attributes.position.needsUpdate = sparkGeo.attributes.color.needsUpdate = true;

    beams.forEach((b, i) => { b.material.opacity = .022 + Math.sin(time * .3 + i * 2) * .01; });
    key.position.x = keyBase.x + Math.sin(time * .11) * keySpan * .25;
    key.position.z = keyBase.z + Math.cos(time * .09) * keySpan * .12;

    modules.update(dt, time);
    composer.render(dt);

    // Qualité adaptative : on réduit la définition si l'appareil peine.
    if (dt > .034) slowFrames++; else slowFrames = Math.max(0, slowFrames - 1);
    if (slowFrames > 45 && quality > .75) { quality = Math.max(.75, quality - .25); slowFrames = 0; layout(); }

    if (running) requestAnimationFrame(frame);
  }

  function play() {
    if (running || !visible || document.hidden || reducedMotion) return;
    running = true; last = performance.now(); requestAnimationFrame(frame);
  }
  function pause() { running = false; }

  layout();
  document.body.classList.add('pcb-3d');
  new ResizeObserver(() => { layout(); if (!running) frame(performance.now()); }).observe(host);
  document.fonts?.ready.then(() => { layout(); if (!running) frame(performance.now()); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? play() : pause(); }).observe(cv);
  document.addEventListener('visibilitychange', () => (document.hidden ? pause() : play()));
  if (reducedMotion) {
    // Mouvement réduit : une image fixe, redessinée seulement au survol.
    frame(performance.now());
    addEventListener('pcb:focus', () => requestAnimationFrame(t => frame(t)));
    addEventListener('pcb:blur', () => requestAnimationFrame(t => frame(t)));
  } else play();
}

try { start(); } catch (error) { console.warn('Scène 3D indisponible, rendu SVG conservé.', error); }
