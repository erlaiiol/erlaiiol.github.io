// Les cinq projets du circuit. Les liens externes sont vérifiés ; les démos
// sont des exports Godot WebAssembly servis depuis ./games/.
const projects = [
  {
    id: '1', title: 'LaProd',
    specs: {"stack": ["Angular", "Flask", "PostgreSQL", "Stripe Connect", "librosa", "Capacitor"], "facts": [["Démarré", "Août 2025"], ["Commission", "10 % automatique, part SACEM incluse"], ["Plateformes", "Web, iOS et Android"], ["Statut", "En ligne sur laprod.net"]]},
    details: [["Origine", "Démarré en août 2025 en Flask et Jinja, le projet est devenu un front Angular branché sur une API Flask découpée en blueprints, après une migration de SQLite vers PostgreSQL."], ["Paiements", "Stripe Connect encaisse les ventes et prélève automatiquement une commission de 10 %, en tenant compte de la part SACEM."], ["Juridique", "Les contrats de cession et de collaboration sont générés en PDF. Les aperçus audio sont filigranés pour protéger les prods avant l’achat."], ["Audio", "Un double circuit sépare l’enregistrement du retour casque pour les toplines. La chaîne de traitement comprend un de-esser calqué sur les réglages du Waves DeEsser, un autotune avec librosa, un noise gate et une EQ."], ["Sécurité", "Protection CSRF, en-têtes Flask-Talisman, limitation de débit et validation stricte des fichiers envoyés."], ["Mobile", "L’app Capacitor est publiée sur les stores, avec la même interface sombre que le site."]], kind: 'Plateforme web et mobile',
    need: 'Les musiciens et beatmakers indépendants français n’ont pas de place de marché équitable et juridiquement solide pour vendre leurs prods et collaborer.',
    work: 'Front Angular et API Flask découpée en blueprints, PostgreSQL. Paiements Stripe Connect avec commission automatique, contrats PDF générés, aperçus audio filigranés, chaîne de traitement audio (de-esser, noise gate, EQ). Sécurité : CSRF, Talisman, limitation de débit. App mobile avec Capacitor.',
    result: 'En ligne : vente de beats, commandes de mix, contrats de collaboration et protection des œuvres dès le premier dépôt.',
    links: [{ label: 'Visiter laprod.net', url: 'https://laprod.net' }],
  },
  {
    id: '2', title: 'FactureLe',
    specs: {"stack": ["Angular", "NestJS 11", "Prisma 7", "PostgreSQL 16", "Tailwind", "Docker", "Capacitor"], "facts": [["Cible", "Artisans du bâtiment, puis petites entreprises"], ["Tarification", "Au m² ou à l’unité"], ["Essai", "Gratuit, sans carte bancaire"], ["Statut", "En ligne, app iPhone"]]},
    details: [["Pour qui", "Pensé d’abord pour les artisans du bâtiment (sols, électricité, plomberie, plaques de plâtre), l’outil s’ouvre peu à peu aux petites entreprises."], ["Facturation", "Lignes au m², avec une marge matière de +10 % ou +20 % pour les chutes, ou à l’unité. Numérotation séquentielle sans trou, totaux calculés côté serveur, export PDF."], ["Import intelligent", "Coller l’adresse d’une fiche fournisseur pré-remplit le produit à partir de ses données structurées (schema.org, Open Graph). La récupération est protégée contre le SSRF au moment exact de la connexion, ce qui bloque aussi le DNS rebinding."], ["Prestations", "La main-d’œuvre s’ajoute en ligne visible ou se répartit sur les autres lignes, au centime près. Le reste d’arrondi est attribué de façon déterministe : aucun centime perdu ni inventé."], ["Stack", "NestJS 11, Prisma 7 et PostgreSQL 16 côté serveur. Angular (composants standalone, signals, OnPush) et Tailwind côté client. Docker Compose et Nginx en production, Capacitor pour le mobile."]], kind: 'Application web et mobile',
    need: 'Les artisans et indépendants perdent du temps à rédiger leurs devis et leurs factures, souvent après coup.',
    work: 'Front Angular et API NestJS avec Prisma sur PostgreSQL. Clients, matériaux et prestations saisis une fois puis réutilisés, factures au m² ou à l’unité, export PDF. App mobile avec Capacitor.',
    result: 'En ligne avec un essai gratuit sans carte bancaire, et disponible sur iPhone.',
    links: [{ label: 'Visiter facturele.net', url: 'https://facturele.net' }],
  },
  {
    id: '3', title: 'ChoreoLock',
    specs: {"stack": ["Rust", "Swift", "Kotlin", "Jetpack Compose"], "facts": [["Plateformes", "iOS et Android"], ["Formats", "9:16, 4:5, carré, original"], ["Langues", "11"], ["Statut", "Publiée sur l’App Store et Google Play"]]},
    details: [["Moteur", "Le suivi est écrit en Rust dans une bibliothèque commune aux apps iOS et Android : un seul moteur, deux plateformes."], ["Suivi", "On touche le danseur à suivre, même à plusieurs à l’écran, ou deux danseurs en mode duo. Le suivi porte sur les articulations et la silhouette, pas seulement sur le visage, et tient quand le danseur se retourne."], ["Caméra virtuelle", "Fidélité, vitesse, stabilité, hauteur du cadrage et zoom se règlent, et des keyframes corrigent le cadre exactement où il faut."], ["Montage", "Formats original, 9:16, 4:5 et carré. Le son d’origine reste synchronisé, ou une musique le remplace, alignée automatiquement sur le rythme. Effets, ralenti, superposition et outil Professeur complètent l’export."], ["Publication", "Premium et publicité, onze langues, publiée sur l’App Store et Google Play."]], kind: 'Application mobile iOS et Android',
    need: 'En vidéo de danse, le danseur sort du cadre, surtout à plusieurs. Le recadrer à la main pour TikTok, Reels ou Shorts est long.',
    work: 'Moteur de suivi en Rust partagé entre iOS et Android : suivi des articulations et de la silhouette, caméra virtuelle réglable, keyframes, mode duo, musique recalée sur le rythme. Onze langues.',
    result: 'Publiée sur l’App Store et Google Play : on touche le danseur, l’app produit une vidéo recadrée et fluide au format voulu.',
    links: [
      { label: 'App Store', url: 'https://apps.apple.com/fr/app/choreolock/id6825697377' },
      { label: 'Google Play', url: 'https://play.google.com/store/apps/details?id=com.choreolock.app' },
    ],
  },
  {
    id: '4', title: 'ZombieRushr',
    specs: {"stack": ["Godot 4.6", "GDScript", "LimboAI", "GUT", "AdMob", "WebAssembly"], "facts": [["Genre", "Wave-shooter 2.5D solo, hors ligne"], ["Survie", "8 étages générés"], ["Démo web", "Premier étage, 96 Mo de données"], ["Statut", "Publication mobile en préparation"]]},
    details: [["Le jeu", "Wave-shooter 2.5D solo et hors ligne : tir automatique, armes et capacités spéciales à débloquer, coéquipiers pilotés par une IA à arbres de comportement (LimboAI)."], ["Modes", "Survie : huit étages de salles générées avec boss, reliques, synergies et boutique. Infini : des vagues de plus en plus denses."], ["Méthode", "Godot 4.6 en GDScript à typage statique, tests GUT, développement par phases courtes qui se terminent chacune sur quelque chose de jouable."], ["Modèle", "Freemium, avec publicités AdMob et une version complète."], ["Version web", "Un mode démo isolé par une balise de fonctionnalité : rien ne change sur mobile. L’export WebAssembly a été allégé de 215 à 96 Mo pour passer sous la limite de GitHub Pages."]], kind: 'Jeu mobile · Godot 4',
    need: 'Un wave-shooter 2.5D solo jouable hors ligne, avec des coéquipiers IA pour retrouver la sensation d’escouade sans multijoueur.',
    work: 'Godot 4.6 en GDScript typé, IA des coéquipiers avec LimboAI, tests automatisés GUT. Étages générés, armes, reliques et boss. Pour le web : un mode démo isolé et un export allégé sous la limite de GitHub Pages.',
    result: 'Le premier étage est jouable ici, avec tir automatique et déplacement au clavier.',
    links: [],
    game: { src: './games/zombierushr/index.html', ratio: 'portrait', controls: 'ZQSD / WASD : se déplacer · tir automatique', weight: 'environ 145 Mo' },
  },
  {
    id: '5', title: 'JackStick Chan',
    specs: {"stack": ["Godot 4.7", "C#", ".NET", "GDScript (démo web)", "AdMob"], "facts": [["Campagne", "100 étapes, un maître toutes les 5"], ["Gestes martiaux", "46 à mains nues"], ["Langues", "Français, anglais, espagnol"], ["Statut", "Soumis à l’App Store et Google Play"]]},
    details: [["Le principe", "Deux boutons, gauche et droite. Chaque riposte au bon moment fait avancer le héros vers l’adversaire frappé, et tout se joue dans le timing."], ["Contenu", "Une campagne de cent étapes sur une carte peinte, en cinq provinces, avec un maître toutes les cinq étapes. S’y ajoutent un mode Sans fin et un dojo de quinze leçons."], ["Combat", "Quarante-six gestes martiaux à mains nues, des armes, des réactions anatomiques des ennemis et un hit-stop cinématique. Une difficulté adaptative apprend séparément la précision et la réactivité du joueur."], ["Direction artistique", "Rouleau peint chinois : encre brune, lavis, texture de toile vieillie et esprits animaux qui ponctuent les coups."], ["Technique", "Godot 4.7 en C#, logique pure testée hors moteur, en français, anglais et espagnol. Gratuit avec publicités et une version complète."], ["Démo web", "Le C# ne s’exporte pas en WebAssembly : la démo est un portage GDScript des règles, avec les animations du jeu extraites (de 346 à 35 Mo d’assets)."]], kind: 'Jeu de combat · Godot 4',
    need: 'Un jeu de réflexe à deux boutons : un input égale une riposte, et le timing fait tout.',
    work: 'Jeu complet en Godot C# pour iOS et Android : campagne de cent étapes, duels de maîtres, art peint à l’encre. Le C# ne s’exporte pas sur le web, alors la démo est un portage GDScript des règles qui réutilise les animations du jeu.',
    result: 'Les cinq premières étapes et le duel du Maître Shen Long sont jouables ici, avec Q et D.',
    links: [],
    game: { src: './games/jackstick-chan/index.html', ratio: 'landscape', controls: 'Q : frapper à gauche · D : frapper à droite', weight: 'environ 70 Mo' },
  },
];

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const pointer = window.matchMedia('(pointer: fine)');
const buttons = document.querySelectorAll('[data-project]');
const paths = document.querySelectorAll('[data-wire]');
const scene = document.querySelector('.scene');
const dialog = document.querySelector('#game-dialog');
const frame = document.querySelector('#game-frame');

const bubble = document.querySelector('#project-detail');
const circuit = document.querySelector('.circuit');
const HIDE_DELAY = 220;
let hideTimer = 0;
let current = null;
let shownAt = 0;
let leaveTimer = 0;
const card = bubble.querySelector('.card');

function lightWire(id, animate) {
  document.querySelectorAll('.signal').forEach(signal => signal.remove());
  paths.forEach(path => {
    const active = path.dataset.wire === id;
    path.classList.toggle('is-active', active);
    if (active && animate && !reducedMotion.matches) {
      const signal = path.cloneNode();
      signal.removeAttribute('data-wire');
      signal.setAttribute('class', 'signal');
      // Normaliser les longueurs pour que l’impulsion termine chaque trajet.
      signal.setAttribute('pathLength', '1000');
      path.parentNode.append(signal);
      signal.addEventListener('animationend', () => signal.remove(), { once: true });
    }
  });
}

// Badges des stores, au format des badges officiels (logos Apple et Google Play).
const APPLE_LOGO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/></svg>';
const PLAY_LOGO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#2196f3" d="M3.6 1.8 13.3 12 3.6 22.2c-.4-.2-.6-.6-.6-1.1V2.9c0-.5.2-.9.6-1.1z"/><path fill="#00c853" d="M3.6 1.8c.4-.2.9-.2 1.3 0l11.9 7.4-3.5 2.8z"/><path fill="#f44336" d="M3.6 22.2c.4.2.9.2 1.3 0l11.9-7.4-3.5-2.8z"/><path fill="#ffc107" d="m16.8 9.2 2.9 1.8c.8.5.8 1.5 0 2l-2.9 1.8-3.5-2.8z"/></svg>';

function linkElement(item) {
  const link = document.createElement('a');
  link.href = item.url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  if (/apps\.apple\.com/.test(item.url)) {
    link.className = 'store-badge';
    link.setAttribute('aria-label', 'Télécharger dans l’App Store');
    link.innerHTML = `${APPLE_LOGO}<span><small>Télécharger dans</small><strong>l’App Store</strong></span>`;
  } else if (/play\.google\.com/.test(item.url)) {
    link.className = 'store-badge';
    link.setAttribute('aria-label', 'Disponible sur Google Play');
    link.innerHTML = `${PLAY_LOGO}<span><small>DISPONIBLE SUR</small><strong>Google Play</strong></span>`;
  } else {
    link.className = 'site-link';
    link.innerHTML = `<span>${item.label}</span><b aria-hidden="true">↗</b>`;
  }
  return link;
}

// Décodage : les caractères se stabilisent de gauche à droite derrière un
// front de glyphes aléatoires ; le reste attend, brouillé et estompé.
const GLYPHS = '01<>/\\_-=+*#%&$@ABCDEFGHKLMNPRSTVXYZ░▒';
const decoders = new WeakMap();
function decode(el, text, delay = 0, duration = 650) {
  cancelAnimationFrame(decoders.get(el));
  el.setAttribute('aria-label', text);
  if (reducedMotion.matches) { el.textContent = text; return; }
  const start = performance.now() + delay;
  const escape = c => (c === '<' ? '&lt;' : c === '>' ? '&gt;' : c === '&' ? '&amp;' : c);
  const noise = c => (c === ' ' ? ' ' : escape(GLYPHS[Math.floor(Math.random() * GLYPHS.length)]));
  const step = now => {
    const t = Math.max(0, Math.min(1, (now - start) / duration));
    const eased = 1 - Math.pow(1 - t, 3);
    const cut = Math.floor(eased * text.length);
    const front = Math.min(text.length, cut + 10);
    let html = '';
    for (let i = 0; i < cut; i++) html += escape(text[i]);
    html += '<span class="scr-front">';
    for (let i = cut; i < front; i++) html += noise(text[i]);
    html += '</span><span class="scr-rest">';
    for (let i = front; i < text.length; i++) html += noise(text[i]);
    el.innerHTML = html + '</span>';
    if (t < 1) decoders.set(el, requestAnimationFrame(step));
    else el.textContent = text;
  };
  decoders.set(el, requestAnimationFrame(step));
}

function fillBubble(project) {
  const title = document.querySelector('#detail-title');
  title.textContent = project.title;
  title.dataset.text = project.title;
  // Syne est large : on réduit le corps des titres longs pour qu’ils tiennent sur la carte.
  title.style.setProperty('--title-size', `${Math.min(2.2, 21 / Math.max(...project.title.split(' ').map(w => w.length)) * .95).toFixed(2)}rem`);
  document.querySelector('[data-detail="kind"]').textContent = project.kind;
  ['need', 'work', 'result'].forEach((key, i) => decode(document.querySelector(`[data-detail="${key}"]`), project[key], 180 + i * 90, 520 + project[key].length * 2.2));
  const track = bubble.querySelector('.details-track');
  track.replaceChildren(...project.details.map(([head, text]) => {
    const p = document.createElement('p');
    p.innerHTML = `<b></b><span></span>`;
    p.firstChild.textContent = head;
    p.lastChild.textContent = text;
    return p;
  }));
  const chips = bubble.querySelector('.chips');
  chips.replaceChildren(...project.specs.stack.map((name, i) => {
    const li = document.createElement('li');
    li.textContent = name;
    li.style.setProperty('--c', i);
    return li;
  }));
  const facts = bubble.querySelector('.facts');
  facts.replaceChildren(...project.specs.facts.map(([k, v], i) => {
    const row = document.createElement('div');
    row.style.setProperty('--c', i + project.specs.stack.length * .5);
    row.innerHTML = '<dt></dt><dd></dd>';
    row.firstChild.textContent = k;
    row.lastChild.textContent = v;
    return row;
  }));
  const links = document.querySelector('#project-links');
  links.replaceChildren();
  if (project.game) {
    const play = document.createElement('button');
    play.type = 'button';
    play.className = 'play';
    play.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 4.5v15l12-7.5z"/></svg><span>Jouer la démo</span>';
    play.addEventListener('click', () => { hideBubble(true); openGame(project); });
    links.append(play);
  }
  for (const item of project.links) {
    if (/^https:\/\//i.test(item.url)) links.append(linkElement(item));
  }
}

// La démo ne se charge qu’à l’ouverture et se décharge à la fermeture :
// pas de téléchargement inutile, et le son s’arrête avec la fenêtre.
function openGame(project) {
  document.querySelector('#game-title').textContent = `${project.title} — démo`;
  document.querySelector('#game-controls').textContent = project.game.controls;
  document.querySelector('#game-weight').textContent = project.game.weight;
  document.querySelector('#game-tab').href = project.game.src;
  dialog.dataset.ratio = project.game.ratio;
  frame.src = project.game.src;
  dialog.showModal();
  frame.addEventListener('load', () => frame.focus(), { once: true });
}

function closeGame() {
  if (document.fullscreenElement) document.exitFullscreen();
  frame.src = 'about:blank';
  if (dialog.open) dialog.close();
}

dialog.addEventListener('click', event => {
  const action = event.target.closest('[data-game-action]')?.dataset.gameAction;
  if (action === 'close' || event.target === dialog) closeGame();
  if (action === 'fullscreen') frame.requestFullscreen?.();
});
dialog.addEventListener('cancel', event => { event.preventDefault(); closeGame(); });

// Trois pages par fiche : Résumé → En détail (défilement automatique) → Fiche technique.
// Elles s’enchaînent seules tant qu’on reste ; un clic sur un onglet reprend la main.
const tabs = [...bubble.querySelectorAll('.pager [data-page]')];
const FIRST_PAGE_DELAY = 2800;
let page = 1;
let autoPages = true;
let pageTimer = 0;
let scrollAnim = null;
let wheelResume = 0;
function setPage(n) {
  page = n;
  bubble.dataset.page = String(n);
  bubble.querySelectorAll('.pane').forEach((pane, i) => pane.setAttribute('aria-hidden', String(i + 1 !== n)));
  tabs.forEach(tab => {
    const on = Number(tab.dataset.page) === n;
    tab.setAttribute('aria-selected', String(on));
    tab.classList.remove('running');
  });
  scrollAnim?.cancel(); scrollAnim = null;
  clearTimeout(pageTimer);
  const track = bubble.querySelector('.details-track');
  if (n === 2) track.querySelectorAll('p > span').forEach((span, i) => decode(span, span.getAttribute('aria-label') || span.textContent, 250 + i * 160, 700));
  if (n === 1 || !bubble.classList.contains('is-visible')) { schedule(n, FIRST_PAGE_DELAY); return; }
  if (n === 2) {
    const win = bubble.querySelector('.details-window');
    requestAnimationFrame(() => {
      const distance = track.scrollHeight - win.clientHeight;
      const lead = 1800, travel = Math.max(0, distance) / 22 * 1000;
      if (distance > 4 && !reducedMotion.matches) {
        scrollAnim = track.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${-distance}px)` }],
          autoPages ? { duration: travel, delay: lead, fill: 'forwards', easing: 'linear' }
                    : { duration: travel, delay: lead, endDelay: 2600, iterations: Infinity, direction: 'alternate', easing: 'linear' });
      }
      schedule(2, lead + travel + 2400);
    });
  }
}
function schedule(n, delay) {
  if (!autoPages || n >= 3) return;
  const tab = tabs[n - 1];
  tab.style.setProperty('--page-delay', `${delay}ms`);
  void tab.offsetWidth;
  tab.classList.add('running');
  pageTimer = setTimeout(() => setPage(n + 1), delay);
}
tabs.forEach(tab => tab.addEventListener('click', event => {
  event.stopPropagation();
  autoPages = false;
  setPage(Number(tab.dataset.page));
}));
// La molette reprend la main sur le défilement, qui repart seul ensuite.
bubble.querySelector('.details-window').addEventListener('wheel', event => {
  if (!scrollAnim) return;
  event.preventDefault();
  autoPages = false;
  clearTimeout(pageTimer);
  tabs.forEach(tab => tab.classList.remove('running'));
  scrollAnim.pause();
  scrollAnim.currentTime = Math.max(0, (scrollAnim.currentTime ?? 0) + event.deltaY * 30);
  clearTimeout(wheelResume);
  wheelResume = setTimeout(() => scrollAnim?.play(), 2500);
}, { passive: false });

// Rejoue les animations d’entrée quand on passe d’un projet à l’autre.
function replay() {
  bubble.classList.add('replay', 'no-anim');
  void bubble.offsetWidth;
  bubble.classList.remove('replay', 'no-anim');
}

// Place la bulle à côté du bouton : à droite des projets de gauche et du
// projet du bas, à gauche des projets de droite. Épinglée (ou sur mobile) : au centre de l’écran.
let pinned = false;
const veil = document.querySelector('.pin-veil');
function placeBubble(button) {
  if (bubble.parentNode !== circuit) circuit.append(bubble);
  const area = circuit.getBoundingClientRect();
  const width = bubble.offsetWidth;
  const height = bubble.offsetHeight;
  if (pinned) {
    const left = innerWidth / 2 - width / 2 - area.left;
    const top = Math.max(8 - area.top, innerHeight / 2 - height / 2 - area.top);
    bubble.style.left = `${left}px`;
    bubble.style.top = `${top}px`;
    bubble.dataset.side = 'center';
    return;
  }
  const box = button.getBoundingClientRect();
  const gap = 22;
  const toLeft = button.classList.contains('project-3') || button.classList.contains('project-4');
  let left = toLeft ? box.left - area.left - gap - width : box.right - area.left + gap;
  left = Math.max(8, Math.min(left, area.width - width - 8));
  const centerY = box.top - area.top + box.height / 2;
  const top = Math.max(8 - area.top + 64, Math.min(centerY - height / 2, innerHeight - area.top - height - 8));
  bubble.style.left = `${left}px`;
  bubble.style.top = `${top}px`;
  bubble.style.setProperty('--tail-y', `${Math.max(24, Math.min(centerY - top, height - 24))}px`);
  bubble.dataset.side = toLeft ? 'left' : 'right';
}

// Clic : la fiche glisse au centre et y reste jusqu’à un clic ailleurs.
function pin(button) {
  pinned = true;
  bubble.classList.add('pinned');
  document.body.classList.add('is-pinned');
  veil.classList.add('on');
  requestAnimationFrame(() => placeBubble(button));
}
function unpin() {
  if (!pinned) return;
  pinned = false;
  bubble.classList.remove('pinned');
  document.body.classList.remove('is-pinned');
  veil.classList.remove('on');
}

function showBubble(button, animate = true) {
  clearTimeout(hideTimer);
  const project = projects.find(item => item.id === button.dataset.project);
  if (!project) return;
  const changed = current !== button;
  current = button;
  buttons.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
  const wasVisible = bubble.classList.contains('is-visible');
  bubble.classList.remove('is-leaving');
  // Première apparition : pas de glissement depuis l’ancienne position.
  if (!wasVisible) bubble.classList.add('no-move');
  if (changed) {
    fillBubble(project);
    lightWire(project.id, animate);
    if (wasVisible) replay();
  }
  placeBubble(button);
  bubble.setAttribute('aria-hidden', 'false');
  bubble.classList.add('is-visible');
  document.body.classList.add('has-bubble');
  if (changed || !wasVisible) { autoPages = true; setPage(1); }
  if (!wasVisible) requestAnimationFrame(() => requestAnimationFrame(() => bubble.classList.remove('no-move')));
  shownAt = performance.now();
  if (changed) dispatchEvent(new CustomEvent('pcb:focus', { detail: { id: project.id } }));
}

function hideBubble(now = false) {
  clearTimeout(hideTimer);
  const hide = () => {
    clearTimeout(pageTimer);
    unpin();
    // Sortie : les blocs filent vers la droite en se floutant, puis la bulle s’efface.
    bubble.classList.add('is-leaving');
    bubble.classList.remove('is-visible');
    document.body.classList.remove('has-bubble');
    clearTimeout(leaveTimer);
    leaveTimer = setTimeout(() => {
      if (bubble.classList.contains('is-visible')) return;
      bubble.classList.add('no-anim');
      bubble.classList.remove('is-leaving');
      scrollAnim?.cancel(); scrollAnim = null;
      void bubble.offsetWidth;
      bubble.classList.remove('no-anim');
    }, 600);
    resetTilt();
    bubble.setAttribute('aria-hidden', 'true');
    buttons.forEach(button => button.setAttribute('aria-pressed', 'false'));
    paths.forEach(path => path.classList.remove('is-active'));
    current = null;
    dispatchEvent(new CustomEvent('pcb:blur'));
  };
  if (now) hide();
  else hideTimer = setTimeout(hide, HIDE_DELAY);
}

const hoverCapable = window.matchMedia('(hover: hover)');
buttons.forEach(button => {
  button.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse' && !pinned) showBubble(button); });
  button.addEventListener('pointerleave', event => { if (event.pointerType === 'mouse' && !pinned) hideBubble(); });
  button.addEventListener('focus', () => { if (!pinned && hoverCapable.matches) showBubble(button, false); });
  button.addEventListener('click', () => {
    // Un autre projet pendant qu’une fiche est épinglée : on la remplace, toujours au centre.
    showBubble(button);
    pin(button);
  });
});
// Passer du bouton à la bulle ne la ferme pas : on peut cliquer ses liens.
bubble.addEventListener('pointerenter', () => clearTimeout(hideTimer));

// Inclinaison 3D de la carte et reflet qui suit le pointeur.
function resetTilt() {
  card.classList.remove('tracking');
  card.style.setProperty('--rx', '0deg');
  card.style.setProperty('--ry', '0deg');
}
bubble.addEventListener('pointermove', event => {
  if (reducedMotion.matches || event.pointerType !== 'mouse') return;
  const r = card.getBoundingClientRect();
  const x = (event.clientX - r.left) / r.width, y = (event.clientY - r.top) / r.height;
  card.classList.add('tracking');
  card.style.setProperty('--rx', `${(0.5 - y) * 16}deg`);
  card.style.setProperty('--ry', `${(x - 0.5) * 20}deg`);
  card.style.setProperty('--mx', `${x * 100}%`);
  card.style.setProperty('--my', `${y * 100}%`);
});
bubble.addEventListener('pointerleave', resetTilt);
bubble.addEventListener('pointerleave', event => { if (event.pointerType === 'mouse' && !pinned) hideBubble(); });
document.addEventListener('focusin', event => {
  if (current && !pinned && !bubble.contains(event.target) && !event.target.closest('[data-project]')) hideBubble(true);
});
// Clic ailleurs : la fiche épinglée repart (et sur écran tactile, la bulle se ferme).
document.addEventListener('pointerdown', event => {
  if (!current || dialog.open || bubble.contains(event.target) || event.target.closest('[data-project]')) return;
  if (pinned || !hoverCapable.matches) hideBubble(true);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && current && !dialog.open) hideBubble(true);
});
window.addEventListener('resize', () => { if (current) placeBubble(current); });

// Titre central : révélé au chargement, il s’efface quand une fiche s’ouvre.
requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add('intro-in')));

let pointerFrame = 0;
window.addEventListener('pointermove', event => {
  if (reducedMotion.matches || !pointer.matches) return;
  cancelAnimationFrame(pointerFrame);
  pointerFrame = requestAnimationFrame(() => {
    // Déplacement opposé, amplitude de 2 px ; seuls le CPU et le décor bougent.
    scene.style.setProperty('--camera-x', `${-(event.clientX / window.innerWidth - .5) * 4}px`);
    scene.style.setProperty('--camera-y', `${-(event.clientY / window.innerHeight - .5) * 4}px`);
  });
});
document.documentElement.addEventListener('pointerleave', () => {
  cancelAnimationFrame(pointerFrame);
  scene.style.setProperty('--camera-x', '0px');
  scene.style.setProperty('--camera-y', '0px');
});
