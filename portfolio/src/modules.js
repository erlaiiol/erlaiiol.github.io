// Petits modules électroniques posés sur la carte : danse, piano, livre,
// prompting, basket et manga. Chacun est une carte fille avec sa sérigraphie,
// et la plupart réagissent à la souris (clic, glisser).
import * as THREE from 'three';

const CYAN = new THREE.Color('#8eeaff');
const GOLD = '#d6aa55';

function canvas(w, h = w) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}
function texture(cnv, srgb = true) {
  const t = new THREE.CanvasTexture(cnv);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// Carte fille : vernis vert, contour et texte sérigraphiés, pastilles dorées.
function daughterBoard(w, d, label, ref) {
  const ppu = 120;
  const [c, x] = canvas(Math.round(w * ppu), Math.round(d * ppu));
  const g = x.createLinearGradient(0, 0, c.width, c.height);
  g.addColorStop(0, '#0d3325'); g.addColorStop(1, '#082419');
  x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(255,255,255,${Math.random() * .025})`; x.fillRect(Math.random() * c.width, Math.random() * c.height, 2, 2); }
  // Pistes fines décoratives.
  x.strokeStyle = '#1d5a3f'; x.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    const y0 = c.height * (.18 + i * .13);
    x.beginPath(); x.moveTo(0, y0); x.lineTo(c.width * .12, y0); x.lineTo(c.width * .18, y0 + 14); x.stroke();
  }
  // Pastilles castellées sur les bords.
  x.fillStyle = GOLD;
  for (let i = 12; i < c.width - 12; i += 22) { x.fillRect(i, 0, 11, 9); x.fillRect(i, c.height - 9, 11, 9); }
  // Trous de fixation.
  for (const [px, py] of [[16, 16], [c.width - 16, 16], [16, c.height - 16], [c.width - 16, c.height - 16]]) {
    x.beginPath(); x.arc(px, py, 9, 0, 7); x.fillStyle = GOLD; x.fill();
    x.beginPath(); x.arc(px, py, 4.5, 0, 7); x.fillStyle = '#050806'; x.fill();
  }
  x.strokeStyle = 'rgba(235,238,230,.8)'; x.lineWidth = 2;
  x.strokeRect(26, 26, c.width - 52, c.height - 52);
  x.fillStyle = 'rgba(235,238,230,.88)';
  x.font = '600 20px "JetBrains Mono", ui-monospace, monospace';
  x.textBaseline = 'bottom';
  x.fillText(label, 34, c.height - 30);
  x.textAlign = 'right';
  x.font = '500 16px "JetBrains Mono", ui-monospace, monospace';
  x.fillText(ref, c.width - 34, c.height - 30);
  const top = new THREE.MeshPhysicalMaterial({ map: texture(c), roughness: .5, clearcoat: 1, clearcoatRoughness: .12 });
  const edge = new THREE.MeshStandardMaterial({ color: '#0b2a1d', roughness: .7 });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, .1, d), [edge, edge, top, edge, edge, edge]);
  mesh.position.y = .05;
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

function bezelScreen(w, d, map, boost = 1.35) {
  const group = new THREE.Group();
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(w + .14, .09, d + .14), new THREE.MeshPhysicalMaterial({ color: '#0c0e0d', roughness: .35, clearcoat: .8 }));
  bezel.position.y = .145; bezel.castShadow = true;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map, color: new THREE.Color(boost, boost, boost), toneMapped: false }));
  screen.rotation.x = -Math.PI / 2; screen.position.y = .24;
  // Nappe souple et connecteur.
  const flex = new THREE.Mesh(new THREE.BoxGeometry(w * .4, .015, .28), new THREE.MeshStandardMaterial({ color: '#c8822e', roughness: .4, metalness: .2 }));
  flex.position.set(0, .11, d / 2 + .2);
  group.add(bezel, screen, flex);
  return { group, screen };
}

// ------------------------------------------------------------------ danseur
function dancerModule() {
  const root = new THREE.Group();
  root.add(daughterBoard(2.6, 1.7, 'U-DNC · POPPING', 'J1'));
  // Scène : bande de LED sur laquelle il glisse.
  const ledMat = new THREE.MeshBasicMaterial({ color: CYAN, toneMapped: false });
  const leds = [];
  for (let i = 0; i < 13; i++) {
    const led = new THREE.Mesh(new THREE.BoxGeometry(.12, .05, .08), ledMat.clone());
    led.position.set(-1.08 + i * .18, .12, .45);
    root.add(led); leds.push(led);
  }
  const wire = new THREE.MeshStandardMaterial({ color: '#0b1416', emissive: CYAN, emissiveIntensity: 1.5, roughness: .4 });
  const joint = new THREE.MeshStandardMaterial({ color: GOLD, metalness: 1, roughness: .3, emissive: '#5a3a10', emissiveIntensity: .6 });
  const limb = (len, r = .045) => {
    const pivot = new THREE.Group();
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len - r * 2, 4, 8), wire);
    m.position.y = -len / 2; m.castShadow = true;
    const j = new THREE.Mesh(new THREE.SphereGeometry(r * 1.35, 10, 8), joint);
    pivot.add(m, j);
    pivot.userData.len = len;
    return pivot;
  };
  const body = new THREE.Group();
  const pelvis = new THREE.Group(); body.add(pelvis);
  const spine = limb(.5, .06); spine.rotation.z = Math.PI; pelvis.add(spine);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.13, 16, 12), wire); head.position.y = -.66; head.castShadow = true; spine.add(head);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(.2, .05, .08), new THREE.MeshBasicMaterial({ color: '#ffdca0', toneMapped: false }));
  visor.position.set(0, -.66, .1); spine.add(visor);
  const arm = side => {
    const shoulder = new THREE.Group(); shoulder.position.set(-side * .16, -.46, 0); spine.add(shoulder);
    const upper = limb(.3); shoulder.add(upper);
    const fore = limb(.28); fore.position.y = -.3; upper.add(fore);
    // Le bras est dans le repère retourné de la colonne : on le remet à l'endroit.
    shoulder.rotation.z = Math.PI;
    return { upper, fore };
  };
  const leg = side => {
    const hip = new THREE.Group(); hip.position.set(side * .1, 0, 0); pelvis.add(hip);
    const thigh = limb(.36, .05); hip.add(thigh);
    const shin = limb(.36, .05); shin.position.y = -.36; thigh.add(shin);
    return { thigh, shin };
  };
  const L = arm(1), R = arm(-1), LL = leg(1), RL = leg(-1);
  body.position.y = .12;
  body.scale.setScalar(1.15);
  root.add(body);

  const BPM = 104;
  const moves = ['wave', 'glide', 'hit', 'kpop'];
  return {
    root, size: [2.6, 1.7],
    update(dt, t) {
      const beat = t * BPM / 60;
      const bar = Math.floor(beat / 8);
      const move = moves[bar % moves.length];
      const ph = beat % 1;
      const hit = Math.pow(1 - ph, 5);              // à-coup de popping sur chaque temps
      const sw = Math.sin(beat * Math.PI);
      // Position : il glisse d'un bout à l'autre de la bande.
      const travel = Math.sin(t * .35) * .85;
      body.position.x = travel;
      body.rotation.y = Math.sin(t * .5) * .35;
      const bounce = Math.abs(Math.sin(beat * Math.PI)) * .05;
      pelvis.position.y = .72 - bounce - hit * .03;
      // Valeurs par défaut.
      let la = .25, lf = -.2, ra = -.25, rf = .2, lax = 0, rax = 0, tilt = 0;
      let lt = .05, ls = .1, rt = -.05, rs = .1;
      if (move === 'wave') {
        // Onde qui traverse les bras, d'une main à l'autre.
        const w = beat * Math.PI * .5;
        la = 1.45 + Math.sin(w) * .25; lf = Math.sin(w - .8) * .9;
        ra = -1.45 + Math.sin(w - 1.6) * .25; rf = Math.sin(w - 2.4) * .9;
        tilt = Math.sin(w - 1.2) * .12;
      } else if (move === 'glide') {
        lt = Math.sin(beat * Math.PI) * .35; rt = -lt; ls = Math.max(0, -lt) * 1.2 + .1; rs = Math.max(0, lt) * 1.2 + .1;
        la = .4 + sw * .2; ra = -.4 + sw * .2; lax = -.5; rax = .5;
        body.position.x = travel + sw * .08;
      } else if (move === 'hit') {
        // Poses tranchées, maintenues entre deux temps.
        const pose = Math.floor(beat) % 4;
        la = [1.57, .3, 2.4, .9][pose]; lf = [0, -1.5, .4, -1.2][pose];
        ra = [-.3, -1.57, -.9, -2.4][pose]; rf = [1.5, 0, 1.2, -.4][pose];
        tilt = [.1, -.1, .15, -.15][pose] * (1 + hit);
        ls = .1 + hit * .4; rs = .1 + hit * .4;
      } else {
        // K-pop : hanches, bras pointés vers le public, pas croisés.
        const p = Math.floor(beat / 2) % 2 ? 1 : -1;
        la = p > 0 ? 2.6 : .5; lf = p > 0 ? .2 : -1.8; lax = p > 0 ? -.4 : .8;
        ra = p > 0 ? -.5 : -2.6; rf = p > 0 ? 1.8 : -.2; rax = p > 0 ? .8 : -.4;
        tilt = sw * .1; lt = .3 * p; rt = -.3 * p; ls = .25; rs = .25;
        pelvis.position.x = sw * .06;
      }
      const k = 1 - Math.exp(-dt * (move === 'hit' ? 30 : 10));
      const to = (o, key, v) => { o.rotation[key] += (v - o.rotation[key]) * k; };
      to(L.upper, 'z', la); to(L.fore, 'z', lf); to(L.upper, 'x', lax);
      to(R.upper, 'z', ra); to(R.fore, 'z', rf); to(R.upper, 'x', rax);
      to(LL.thigh, 'x', -lt); to(LL.shin, 'x', ls); to(RL.thigh, 'x', -rt); to(RL.shin, 'x', rs);
      to(pelvis, 'z', tilt);
      to(spine, 'x', Math.sin(beat * Math.PI * .5) * .1);
      // La bande de LED suit le danseur et le tempo.
      leds.forEach((led, i) => {
        const d = Math.abs(led.position.x - body.position.x);
        const on = Math.max(0, 1 - d / .7) * (.6 + hit * .9) + ((Math.floor(beat) + i) % 4 === 0 ? .25 : .05);
        led.material.color.copy(CYAN).multiplyScalar(on * 2.2);
      });
    },
  };
}

// -------------------------------------------------------------------- piano
let audio = null;
function playNote(freq) {
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
    const now = audio.currentTime;
    const out = audio.createGain();
    out.gain.setValueAtTime(0, now);
    out.gain.linearRampToValueAtTime(.22, now + .008);
    out.gain.exponentialRampToValueAtTime(.06, now + .35);
    out.gain.exponentialRampToValueAtTime(.0001, now + 1.6);
    const filter = audio.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.setValueAtTime(freq * 9, now); filter.frequency.exponentialRampToValueAtTime(freq * 2, now + .8);
    filter.connect(out); out.connect(audio.destination);
    // Piano électrique : fondamentale triangle, octave sinus, petit clic de marteau.
    [['triangle', 1, .9], ['sine', 2, .35], ['sine', 3.01, .12]].forEach(([type, mult, vol]) => {
      const o = audio.createOscillator(); const g = audio.createGain();
      o.type = type; o.frequency.value = freq * mult; g.gain.value = vol;
      o.connect(g); g.connect(filter); o.start(now); o.stop(now + 1.7);
    });
  } catch { /* audio indisponible */ }
}

function pianoModule() {
  const root = new THREE.Group();
  root.add(daughterBoard(2.75, 1.6, 'SYN-8 · PIANO', 'U4'));
  const white = new THREE.MeshPhysicalMaterial({ color: '#bdb8ac', roughness: .38, clearcoat: .5 });
  const blackMat = new THREE.MeshPhysicalMaterial({ color: '#111312', roughness: .35, clearcoat: .8 });
  const keys = [];
  const C4 = 261.63;
  const W = .29;
  [0, 2, 4, 5, 7, 9, 11, 12].forEach((semi, i) => {
    const key = new THREE.Mesh(new THREE.BoxGeometry(W - .03, .14, .95), white.clone());
    key.position.set(-3.5 * W + i * W, .17, -.1);
    key.castShadow = key.receiveShadow = true;
    key.userData = { freq: C4 * 2 ** (semi / 12), rest: .17, press: 0 };
    root.add(key); keys.push(key);
  });
  [[0, 1], [1, 3], [3, 6], [4, 8], [5, 10]].forEach(([after, semi]) => {
    const key = new THREE.Mesh(new THREE.BoxGeometry(.17, .16, .56), blackMat.clone());
    key.position.set(-3.5 * W + after * W + W / 2, .27, -.32);
    key.castShadow = true;
    key.userData = { freq: C4 * 2 ** (semi / 12), rest: .27, press: 0 };
    root.add(key); keys.push(key);
  });
  // Témoin lumineux par touche.
  const leds = keys.map(key => {
    const led = new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffdca0', toneMapped: false }));
    led.position.set(key.position.x, .14, .52);
    root.add(led);
    return led;
  });
  let idle = 0;
  const melody = [0, 2, 4, 7, 4, 2, 0, 9];
  return {
    root, size: [2.75, 1.6], hits: keys,
    pick(obj) { this.strike(obj); return true; },
    strike(key) {
      key.userData.press = 1;
      playNote(key.userData.freq);
      idle = 0;
    },
    update(dt) {
      idle += dt;
      keys.forEach((key, i) => {
        const u = key.userData;
        u.press = Math.max(0, u.press - dt * 3.2);
        key.position.y = u.rest - Math.min(1, u.press * 2) * .07;
        key.material.emissive?.setRGB(u.press * .25, u.press * .18, u.press * .05);
        leds[i].material.color.setRGB(.15 + u.press * 2.4, .1 + u.press * 1.9, .05 + u.press * 1.2);
      });
      // Au repos, la carte « rejoue » une touche en silence, pour inviter à cliquer.
      if (idle > 6) {
        const k = keys[melody[Math.floor(performance.now() / 260) % melody.length] % 8];
        if (k.userData.press < .05) k.userData.press = .6;
        if (idle > 7.2) idle = 3;
      }
    },
  };
}

// --------------------------------------------------------------------- livre
function pageTexture(i, back) {
  const [c, x] = canvas(256, 340);
  x.fillStyle = back ? '#ece4cf' : '#f3ecd9'; x.fillRect(0, 0, 256, 340);
  for (let k = 0; k < 400; k++) { x.fillStyle = `rgba(120,90,40,${Math.random() * .05})`; x.fillRect(Math.random() * 256, Math.random() * 340, 2, 2); }
  x.fillStyle = '#2a241b';
  const left = back ? 30 : 24;
  if (i % 3 === 0 && !back) {
    x.font = '700 30px Georgia, serif'; x.fillText(['I', 'II', 'III', 'IV', 'V'][(i / 3) % 5 | 0], left, 60);
    x.fillStyle = '#b07a35'; x.fillRect(left, 72, 60, 3); x.fillStyle = '#2a241b';
  }
  let y = i % 3 === 0 && !back ? 104 : 40;
  let dropCap = i % 3 === 0 && !back;
  while (y < 310) {
    if (dropCap) { x.font = '700 46px Georgia, serif'; x.fillText('L', left, y + 30); dropCap = false; }
    const indent = y < 140 && i % 3 === 0 && !back ? 40 : 0;
    let px = left + indent;
    const end = 232 - Math.random() * (Math.random() < .15 ? 90 : 10);
    while (px < end) { const w = 8 + Math.random() * 30; x.globalAlpha = .55 + Math.random() * .2; x.fillRect(px, y, Math.min(w, end - px), 4); px += w + 5; }
    x.globalAlpha = 1;
    y += 14;
    if (Math.random() < .08) y += 10;
    // Petit schéma, clin d'œil électronique.
    if (i % 4 === 2 && y > 170 && y < 190) {
      x.strokeStyle = '#2a241b'; x.lineWidth = 2;
      x.beginPath(); x.moveTo(left, y + 30); x.lineTo(left + 60, y + 30); x.lineTo(left + 70, y + 18); x.lineTo(left + 80, y + 42); x.lineTo(left + 90, y + 18); x.lineTo(left + 100, y + 42); x.lineTo(left + 110, y + 30); x.lineTo(left + 200, y + 30); x.stroke();
      x.strokeRect(left + 130, y + 20, 30, 20);
      y += 64;
    }
  }
  x.font = '500 11px Georgia, serif'; x.fillStyle = '#6d6250';
  x.fillText(String(i * 2 + (back ? 2 : 1)), back ? 30 : 220, 330);
  return texture(c);
}

function bookModule() {
  const root = new THREE.Group();
  root.add(daughterBoard(2.9, 2.1, 'BK-01 · LIVRE', 'e-ink'));
  const PW = 1.1, PD = 1.45, N = 9;
  const cover = new THREE.MeshPhysicalMaterial({ color: '#2b1a12', roughness: .55, clearcoat: .4, sheen: .5 });
  for (const side of [-1, 1]) {
    const c = new THREE.Mesh(new THREE.BoxGeometry(PW + .06, .05, PD + .08), cover);
    c.position.set(side * (PW / 2 + .02), .13, -.08); c.castShadow = c.receiveShadow = true;
    root.add(c);
  }
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, PD + .08, 10), new THREE.MeshStandardMaterial({ color: GOLD, metalness: 1, roughness: .3 }));
  spine.rotation.x = Math.PI / 2; spine.position.set(0, .15, -.08); root.add(spine);
  // Blocs de pages déjà tournées / à tourner.
  const block = side => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(PW - .04, .06, PD - .04), new THREE.MeshStandardMaterial({ color: '#a9a291', roughness: .95 }));
    b.position.set(side * PW / 2, .18, -.08); b.receiveShadow = true; root.add(b);
  };
  block(-1); block(1);
  const pages = [];
  const geo = new THREE.PlaneGeometry(PW - .04, PD - .06, 10, 1);
  geo.rotateX(-Math.PI / 2); geo.translate((PW - .04) / 2, 0, 0);
  const base = geo.attributes.position.array.slice();
  for (let i = 0; i < N; i++) {
    const pivot = new THREE.Group();
    pivot.position.set(0, .215 + (N - i) * .004, -.08);
    const g = geo.clone();
    const front = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: pageTexture(i, false), color: '#b9b3a4', roughness: .9, side: THREE.FrontSide }));
    const back = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: pageTexture(i, true), color: '#b9b3a4', roughness: .9, side: THREE.BackSide }));
    back.material.map.wrapS = THREE.RepeatWrapping; back.material.map.repeat.x = -1;
    front.castShadow = true;
    pivot.add(front, back);
    root.add(pivot);
    pages.push({ pivot, g });
  }
  const hit = new THREE.Mesh(new THREE.BoxGeometry(PW * 2 + .2, .5, PD + .2), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.set(0, .25, -.08); root.add(hit);
  let flip = 0, target = 0, idle = 0, dir = 1;
  return {
    root, size: [2.9, 2.1], hits: [hit], drag: true,
    // Glisser vers la droite tourne les pages vers la gauche : sens inverse de la souris.
    dragBy(dx) { target = Math.max(0, Math.min(N, target + dx / 70)); idle = 0; },
    release() { target = Math.round(target); },
    update(dt) {
      idle += dt;
      if (idle > 7) { target += dir; if (target >= N || target <= 0) dir = -dir; target = Math.max(0, Math.min(N, target)); idle = 4.5; }
      flip += (target - flip) * (1 - Math.exp(-dt * 7));
      pages.forEach((p, i) => {
        const u = Math.max(0, Math.min(1, flip - i));
        // Ordre d'empilement : une page tournée passe au-dessus de la pile de gauche.
        p.pivot.position.y = .215 + (u > .5 ? i : N - i) * .004;
        p.pivot.rotation.z = u * Math.PI;
        // La page se courbe pendant qu'elle tourne.
        const bend = Math.sin(u * Math.PI) * .45;
        const arr = p.g.attributes.position.array;
        for (let v = 0; v < arr.length; v += 3) {
          const s = base[v] / (PW - .04);
          arr[v + 1] = base[v + 1] + Math.sin(s * Math.PI * .9) * bend * (PW * .35) * (u < .5 ? 1 : -1) * -1;
        }
        p.g.attributes.position.needsUpdate = true;
      });
    },
  };
}

// ----------------------------------------------------------------- prompting
const PROMPTS = [
  'anime un danseur entre les pistes',
  'écris les tests avant le code',
  'explique ce shader ligne par ligne',
  'refactor sans casser l’API',
  'rends le portfolio plus vivant',
  'trouve le bug du mode duo',
];
function matrixModule() {
  const root = new THREE.Group();
  root.add(daughterBoard(2.8, 1.95, 'PRM-AI · PROMPT', 'LED 32×20'));
  const [c, x] = canvas(320, 200);
  const map = texture(c);
  map.magFilter = THREE.NearestFilter;
  const { group, screen } = bezelScreen(2.3, 1.42, map, 1.5);
  group.position.z = -.12;
  root.add(group);
  const COLS = 32, ROWS = 20, CW = 10, CH = 10;
  const glyphs = 'アカサタナハマヤラワ0123456789{}<>=/*+;:$#ΣλΔ';
  const drops = Array.from({ length: COLS }, () => ({ y: Math.random() * ROWS, v: 6 + Math.random() * 10 }));
  let prompt = 0, typed = 0, phase = 'type', timer = 0, acc = 0, rush = 0;
  function draw(dt) {
    x.fillStyle = 'rgba(2,8,7,.28)'; x.fillRect(0, 0, 320, 200);
    x.font = '700 10px "JetBrains Mono", ui-monospace, monospace';
    x.textBaseline = 'top';
    drops.forEach((d, i) => {
      d.y += d.v * dt * (1 + rush * 2.5);
      if (d.y > ROWS + 6) { d.y = -Math.random() * 8; d.v = 6 + Math.random() * 10; }
      const row = Math.floor(d.y);
      for (let k = 0; k < 6; k++) {
        const r = row - k;
        if (r < 0 || r >= ROWS - 4) continue;
        const a = (1 - k / 6) * (.7 + rush * .3);
        x.fillStyle = k === 0 ? `rgba(220,250,255,${a})` : `rgba(142,234,255,${a * .85})`;
        x.fillText(glyphs[(i * 7 + r * 3 + Math.floor(d.y * 2)) % glyphs.length], i * CW, r * CH);
      }
    });
    // Ligne de prompt en bas de la matrice.
    x.fillStyle = '#020807'; x.fillRect(0, (ROWS - 4) * CH, 320, 40);
    x.fillStyle = 'rgba(233,185,102,.18)'; x.fillRect(0, (ROWS - 4) * CH, 320, 1);
    x.font = '600 12px "JetBrains Mono", ui-monospace, monospace';
    x.fillStyle = '#e9b966';
    const text = PROMPTS[prompt].slice(0, Math.floor(typed));
    x.fillText('›', 6, (ROWS - 3) * CH);
    x.fillStyle = '#ffdca0';
    const shown = text.length > 36 ? '…' + text.slice(-35) : text;
    x.fillText(shown, 20, (ROWS - 3) * CH);
    if (Math.floor(performance.now() / 400) % 2 || phase !== 'wait') {
      const w = x.measureText(shown).width;
      x.fillRect(22 + w, (ROWS - 3) * CH, 7, 12);
    }
    x.fillStyle = 'rgba(142,234,255,.6)'; x.font = '500 9px "JetBrains Mono", ui-monospace, monospace';
    x.fillText(phase === 'run' ? 'génération…' : 'claude ▸ prêt', 6, (ROWS - 1.4) * CH);
    // Grille de LED : chaque pixel apparaît comme une diode.
    x.fillStyle = 'rgba(0,0,0,.55)';
    for (let i = 0; i <= 320; i += 5) x.fillRect(i, 0, 1, 200);
    for (let j = 0; j <= 200; j += 5) x.fillRect(0, j, 320, 1);
    map.needsUpdate = true;
  }
  return {
    root, size: [2.8, 1.95], hits: [screen],
    pick() { phase = 'run'; typed = PROMPTS[prompt].length; timer = 0; rush = 1; return true; },
    update(dt) {
      timer += dt;
      if (phase === 'type') { typed += dt * 14; if (typed >= PROMPTS[prompt].length) { phase = 'wait'; timer = 0; } }
      else if (phase === 'wait' && timer > .9) { phase = 'run'; timer = 0; rush = 1; }
      else if (phase === 'run' && timer > 1.8) { phase = 'type'; typed = 0; prompt = (prompt + 1) % PROMPTS.length; }
      rush = Math.max(0, rush - dt * .5);
      acc += dt;
      if (acc > 1 / 15) { draw(acc); acc = 0; }
    },
  };
}

// --------------------------------------------------------------------- basket
function ballTexture() {
  const [c, x] = canvas(512, 256);
  x.fillStyle = '#d4651f'; x.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 9000; i++) { x.fillStyle = Math.random() < .5 ? 'rgba(0,0,0,.08)' : 'rgba(255,190,130,.07)'; x.fillRect(Math.random() * 512, Math.random() * 256, 2, 2); }
  x.strokeStyle = '#1b0f08'; x.lineWidth = 5;
  for (const u of [0, 256, 512]) { x.beginPath(); x.moveTo(u, 0); x.lineTo(u, 256); x.stroke(); }
  x.beginPath(); x.moveTo(0, 128); x.lineTo(512, 128); x.stroke();
  for (const s of [-1, 1]) {
    x.beginPath();
    for (let u = 0; u <= 512; u += 4) { const v = 128 + s * (62 + 46 * Math.cos(u / 512 * Math.PI * 4)); u ? x.lineTo(u, v) : x.moveTo(u, v); }
    x.stroke();
  }
  return texture(c);
}
function basketModule(burstAt) {
  const root = new THREE.Group();
  root.add(daughterBoard(2, 1.7, 'BB-23 · HOOP', 'SW1'));
  const goldMat = new THREE.MeshStandardMaterial({ color: GOLD, metalness: 1, roughness: .25 });
  const socket = new THREE.Mesh(new THREE.TorusGeometry(.42, .05, 10, 40), goldMat);
  socket.rotation.x = Math.PI / 2; socket.position.y = .12; root.add(socket);
  const rubber = new THREE.Mesh(new THREE.CylinderGeometry(.38, .38, .04, 32), new THREE.MeshStandardMaterial({ color: '#121414', roughness: .9 }));
  rubber.position.y = .12; root.add(rubber);
  // Ressort de contact sous le ballon.
  const spring = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 40 }, (_, i) => new THREE.Vector3(Math.cos(i * .9) * .12, i * .006, Math.sin(i * .9) * .12))), 80, .012, 6), goldMat);
  spring.position.y = .13; root.add(spring);
  const R = .42;
  const ball = new THREE.Mesh(new THREE.SphereGeometry(R, 40, 28), new THREE.MeshPhysicalMaterial({ map: ballTexture(), roughness: .62, sheen: .4, clearcoat: .15 }));
  ball.castShadow = true;
  const holder = new THREE.Group(); holder.add(ball); root.add(holder);
  const floor = .14 + R;
  let y = floor, vy = 0, squash = 0, spin = 0;
  const led = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), new THREE.MeshBasicMaterial({ color: '#ff6a2a', toneMapped: false }));
  led.position.set(.75, .13, .55); root.add(led);
  const world = new THREE.Vector3();
  return {
    root, size: [2, 1.7], hits: [ball],
    pick() {
      if (y < floor + .3) { vy = 8 + Math.random() * 1.5; spin = (Math.random() - .5) * 14; squash = -.25; }
      return true;
    },
    update(dt, t) {
      vy -= 24 * dt; y += vy * dt;
      if (y < floor) {
        if (vy < -2.5) {
          squash = Math.min(.35, -vy * .035);
          if (vy < -5) { ball.getWorldPosition(world); burstAt(world, 40); }
          vy = -vy * .58;
        } else vy = 0;
        y = floor;
      }
      squash *= Math.exp(-dt * 9);
      holder.position.y = y;
      ball.scale.set(1 + squash * .5, 1 - squash, 1 + squash * .5);
      ball.position.y = -squash * R;
      ball.rotation.x += spin * dt; spin *= Math.exp(-dt * .8);
      ball.rotation.y += dt * .25;
      spring.scale.y = .6 + Math.max(0, Math.min(1, (y - floor) * 2)) * 1.5;
      led.material.color.setRGB(1.5 + Math.sin(t * 6) * .8 * (y > floor + .02 ? 1 : .2), .4, .15);
    },
  };
}

// ---------------------------------------------------------------------- manga
function mangaModule() {
  const root = new THREE.Group();
  root.add(daughterBoard(2.2, 2.45, 'TFT-MG · 12 i/s', 'U9'));
  const [c, x] = canvas(256, 256);
  const map = texture(c);
  const { group, screen } = bezelScreen(1.8, 1.8, map, 1.2);
  group.position.z = -.12;
  root.add(group);
  const INK = '#15120f', PAPER = '#f4efe2', SKIN = '#f7e7d6', IRIS = '#c9873a';
  let frame = 0, acc = 0, blinkAt = 3, expr = 'talk', exprTimer = 0;
  const exprs = ['talk', 'smile', 'surprise', 'talk', 'wink'];
  let exprIndex = 0;
  function eye(cx, cy, flip, open, state) {
    x.save(); x.translate(cx, cy); x.scale(flip, 1);
    if (state === 'closed' || open < .2) {
      x.strokeStyle = INK; x.lineWidth = 4; x.lineCap = 'round';
      x.beginPath();
      if (expr === 'smile' || state === 'closed') { x.arc(0, 6, 15, Math.PI * 1.15, Math.PI * 1.85); }
      else { x.moveTo(-16, 2); x.quadraticCurveTo(0, 8, 16, 2); }
      x.stroke(); x.restore(); return;
    }
    const h = 22 * open;
    x.fillStyle = '#fff';
    x.beginPath(); x.ellipse(0, 4, 15, h, 0, 0, 7); x.fill();
    const big = expr === 'surprise' ? .7 : 1;
    const g = x.createLinearGradient(0, -h, 0, h);
    g.addColorStop(0, '#3a1f08'); g.addColorStop(.6, IRIS); g.addColorStop(1, '#f2c27a');
    x.fillStyle = g;
    x.beginPath(); x.ellipse(2, 6, 10 * big, Math.min(h, 17) * big, 0, 0, 7); x.fill();
    x.fillStyle = INK; x.beginPath(); x.ellipse(2, 7, 4.5 * big, 7 * big, 0, 0, 7); x.fill();
    x.fillStyle = '#fff';
    x.beginPath(); x.arc(-3, -2, 4.5, 0, 7); x.fill();
    x.beginPath(); x.arc(6, 12, 2, 0, 7); x.fill();
    // Trait de cils épais, typique du manga.
    x.strokeStyle = INK; x.lineWidth = 5; x.lineCap = 'round';
    x.beginPath(); x.moveTo(-18, 4 - h * .55); x.quadraticCurveTo(-2, -h - 4, 18, -h * .7); x.lineTo(23, -h * .4); x.stroke();
    x.lineWidth = 2; x.beginPath(); x.moveTo(-12, h + 2); x.quadraticCurveTo(2, h + 6, 12, h); x.stroke();
    x.restore();
  }
  function draw() {
    const f = frame;
    // Fond : lignes de vitesse qui défilent (animation « sur deux »).
    x.fillStyle = PAPER; x.fillRect(0, 0, 256, 256);
    x.save(); x.translate(128, 120);
    x.strokeStyle = 'rgba(21,18,15,.5)';
    for (let i = 0; i < 64; i++) {
      const a = i / 64 * Math.PI * 2 + (f % 2) * .03;
      const r0 = 120 + ((i * 37 + f * 11) % 40);
      x.lineWidth = 1 + (i % 3);
      x.beginPath(); x.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); x.lineTo(Math.cos(a) * 190, Math.sin(a) * 190); x.stroke();
    }
    x.restore();
    // Trame en points.
    x.fillStyle = 'rgba(21,18,15,.18)';
    for (let yy = 186; yy < 256; yy += 6) for (let xx = (yy / 6) % 2 * 3; xx < 256; xx += 6) x.fillRect(xx, yy, 2, 2);
    // Panoramique lent de la case, comme un banc-titre.
    const pan = Math.sin(f / 24 * .35) * 10;
    const sway = [0, 2, 3, 2, 0, -2, -3, -2][f % 8];
    x.save(); x.translate(128, 140 + pan);
    // Cou et épaules.
    x.fillStyle = SKIN; x.strokeStyle = INK; x.lineWidth = 3;
    x.beginPath(); x.moveTo(-18, 40); x.lineTo(-20, 80); x.lineTo(20, 80); x.lineTo(18, 40); x.fill(); x.stroke();
    x.fillStyle = INK; x.beginPath(); x.moveTo(-90, 130); x.quadraticCurveTo(-60, 70, -20, 72); x.lineTo(20, 72); x.quadraticCurveTo(60, 70, 90, 130); x.fill();
    x.fillStyle = '#e9b966'; x.fillRect(-8, 76, 16, 50);
    // Visage.
    x.fillStyle = SKIN;
    x.beginPath(); x.moveTo(-58, -30); x.quadraticCurveTo(-60, 20, -30, 45); x.quadraticCurveTo(0, 66, 30, 45); x.quadraticCurveTo(60, 20, 58, -30); x.closePath(); x.fill(); x.stroke();
    // Cheveux : mèches en pointe, qui oscillent en boucle de 8 dessins.
    x.fillStyle = INK;
    x.beginPath(); x.moveTo(-68, 10);
    const spikes = [[-74, -40], [-60, -62], [-78, -80], [-40, -86], [-46, -112], [-10, -96], [6, -124], [24, -96], [52, -112], [46, -84], [80, -78], [62, -58], [76, -36], [68, 12]];
    spikes.forEach(([sx, sy], i) => x.lineTo(sx + sway * (i % 2 ? 1 : .5), sy));
    x.lineTo(60, -24); x.lineTo(40, -42); x.lineTo(34, -12 + sway * .5); x.lineTo(14, -40); x.lineTo(4, -8 + sway * .5); x.lineTo(-14, -42); x.lineTo(-26, -10 + sway * .5); x.lineTo(-40, -38); x.lineTo(-54, -16);
    x.closePath(); x.fill();
    x.strokeStyle = 'rgba(255,220,160,.55)'; x.lineWidth = 3;
    x.beginPath(); x.moveTo(-40, -70); x.quadraticCurveTo(0, -82, 38, -70); x.stroke();
    // Sourcils.
    x.strokeStyle = INK; x.lineWidth = 4;
    const lift = expr === 'surprise' ? -8 : 0;
    x.beginPath(); x.moveTo(-42, -8 + lift); x.lineTo(-14, -12 + lift); x.stroke();
    x.beginPath(); x.moveTo(42, -8 + lift); x.lineTo(14, -12 + lift); x.stroke();
    // Yeux : clignement en 3 dessins.
    const blinkPhase = f - blinkAt;
    const open = blinkPhase >= 0 && blinkPhase < 3 ? [.45, .05, .5][blinkPhase] : 1;
    eye(-28, 10, 1, open, expr === 'smile' ? 'closed' : 'open');
    eye(28, 10, -1, open, expr === 'smile' || expr === 'wink' ? 'closed' : 'open');
    // Nez et bouche.
    x.strokeStyle = INK; x.lineWidth = 2;
    x.beginPath(); x.moveTo(2, 26); x.lineTo(-2, 32); x.stroke();
    x.fillStyle = '#7a2a22';
    if (expr === 'talk') {
      const m = [2, 7, 4, 9, 3, 6][Math.floor(f / 2) % 6];
      x.beginPath(); x.ellipse(0, 44, 9, m, 0, 0, 7); x.fill(); x.stroke();
    } else if (expr === 'surprise') {
      x.beginPath(); x.ellipse(0, 46, 6, 9, 0, 0, 7); x.fill(); x.stroke();
      x.fillStyle = '#9fd8ff'; x.strokeStyle = INK;
      x.beginPath(); x.moveTo(62, -30); x.quadraticCurveTo(72, -8, 64, -4); x.quadraticCurveTo(54, -8, 62, -30); x.fill(); x.stroke();
    } else {
      x.beginPath(); x.moveTo(-12, 40); x.quadraticCurveTo(0, 52, 12, 40); x.closePath(); x.fill(); x.stroke();
    }
    // Rougeur en hachures.
    x.strokeStyle = 'rgba(214,90,80,.7)'; x.lineWidth = 2;
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(s * 44 + i * 5 - 6, 30); x.lineTo(s * 44 + i * 5 - 10, 38); x.stroke(); }
    x.restore();
    // Bulle de son sur l'effet de surprise.
    if (expr === 'surprise') { x.font = '900 34px Georgia, serif'; x.fillStyle = INK; x.save(); x.translate(200, 50); x.rotate(.2); x.fillText('!?', 0, 0); x.restore(); }
    // Cadre de case.
    x.strokeStyle = INK; x.lineWidth = 6; x.strokeRect(3, 3, 250, 250);
    map.needsUpdate = true;
  }
  return {
    root, size: [2.2, 2.45], hits: [screen],
    pick() { exprIndex = (exprIndex + 1) % exprs.length; expr = exprs[exprIndex]; exprTimer = 0; return true; },
    update(dt) {
      acc += dt; exprTimer += dt;
      if (exprTimer > 3.2) { exprIndex = (exprIndex + 1) % exprs.length; expr = exprs[exprIndex]; exprTimer = 0; }
      if (acc >= 1 / 12) {
        acc = 0; frame++;
        if (frame > blinkAt + 3) blinkAt = frame + 18 + Math.floor(Math.random() * 30);
        draw();
      }
    },
  };
}

// ---------------------------------------------------------------- ensemble
// Emplacements en fraction d'écran, par ordre de préférence. Un module qui
// recouvrirait un bouton, le processeur ou le titre essaie l'emplacement suivant.
const SPOTS = {
  wide: {
    dancer: [[.29, .735], [.3, .74], [.86, .17]],
    piano: [[.12, .86], [.14, .85]],
    book: [[.87, .82], [.85, .84]],
    matrix: [[.72, .83], [.7, .84]],
    ball: [[.70, .62], [.69, .64]],
    manga: [[.17, .19], [.22, .2]],
  },
  narrow: {
    manga: [[.15, .25]],
    matrix: [[.85, .25]],
    ball: [[.14, .43]],
    dancer: [[.86, .43]],
  },
};

export function createModules({ scene, camera, toBoard, burst, host }) {
  const group = new THREE.Group();
  scene.add(group);
  const mods = {
    dancer: dancerModule(), piano: pianoModule(), book: bookModule(),
    matrix: matrixModule(), ball: basketModule(burst), manga: mangaModule(),
  };

  for (const [name, m] of Object.entries(mods)) { m.root.name = name; group.add(m.root); m.root.visible = false; }
  const hitList = () => Object.values(mods).filter(m => m.root.visible && m.hits).flatMap(m => m.hits.map(h => ((h.userData.mod = m), h)));
  const footprints = [];

  function layout({ W, H, hostRect, avoid }) {
    const narrow = W < 760;
    const spots = narrow ? SPOTS.narrow : SPOTS.wide;
    const scale = narrow ? .62 : Math.min(1.15, Math.max(.75, W / 1440));
    footprints.length = 0;
    const taken = [];
    for (const [name, m] of Object.entries(mods)) {
      m.root.visible = false;
      const list = spots[name];
      if (!list) continue;
      for (const [fx, fy] of list) {
        const px = fx * W, py = fy * H;
        const at = toBoard(px, py);
        if (!at) continue;
        // Emprise à l'écran : on projette les coins de la carte fille.
        const [w, d] = m.size;
        const corners = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => new THREE.Vector3(at.x + sx * w / 2 * scale, 0, at.z + sz * d / 2 * scale).project(camera));
        const xs = corners.map(v => (v.x + 1) / 2 * W), ys = corners.map(v => (1 - v.y) / 2 * H);
        const box = { l: Math.min(...xs) - 6, r: Math.max(...xs) + 6, t: Math.min(...ys) - 40 * scale, b: Math.max(...ys) + 6 };
        const clash = r => !(box.r < r.left || box.l > r.right || box.b < r.top || box.t > r.bottom);
        if (box.l < 0 || box.r > W || box.t < 56 || box.b > H - 30) continue;
        if (avoid.some(clash) || taken.some(t => clash({ left: t.l, right: t.r, top: t.t, bottom: t.b }))) continue;
        m.root.position.set(at.x, 0, at.z);
        m.root.scale.setScalar(scale);
        m.root.rotation.y = 0;
        m.root.visible = true;
        taken.push(box);
        footprints.push({ x: at.x, z: at.z, hw: m.size[0] / 2 * scale, hd: m.size[1] / 2 * scale });
        break;
      }
    }
  }

  // Interaction : la toile est sous le HTML, on écoute donc la page entière et
  // on ignore tout ce qui vise un bouton, un lien ou une fiche.
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let dragging = null, lastX = 0, hoverMod = null;
  const blocked = el => el.closest?.('a, button, input, dialog, .detail, .pin-veil, nav, .project, .processor, h1, .lede, .eyebrow');
  function pickAt(e) {
    const r = host.getBoundingClientRect();
    ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(hitList(), false)[0];
    return hit ? { mod: hit.object.userData.mod, obj: hit.object } : null;
  }
  addEventListener('pointerdown', e => {
    if (blocked(e.target) || document.body.classList.contains('is-pinned')) return;
    const p = pickAt(e);
    if (!p) return;
    if (p.mod.drag) { dragging = p.mod; lastX = e.clientX; document.body.style.cursor = 'grabbing'; e.preventDefault(); }
    else p.mod.pick?.(p.obj);
  });
  addEventListener('pointermove', e => {
    if (dragging) { dragging.dragBy(e.clientX - lastX); lastX = e.clientX; return; }
    if (e.pointerType !== 'mouse') return;
    const p = blocked(e.target) ? null : pickAt(e);
    const next = p?.mod ?? null;
    if (next !== hoverMod) {
      hoverMod = next;
      document.body.style.cursor = next ? (next.drag ? 'grab' : 'pointer') : '';
    }
  }, { passive: true });
  const stop = () => { if (dragging) { dragging.release(); dragging = null; document.body.style.cursor = hoverMod ? 'grab' : ''; } };
  addEventListener('pointerup', stop);
  addEventListener('pointercancel', stop);

  return {
    layout,
    footprints,
    update(dt, t) { for (const m of Object.values(mods)) if (m.root.visible) m.update(dt, t); },
  };
}
