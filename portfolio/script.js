// Les cinq projets du circuit. Les liens externes sont vérifiés ; les démos
// sont des exports Godot WebAssembly servis depuis ./games/.
const projects = [
  {
    id: '1', title: 'LaProd', kind: 'Plateforme web et mobile',
    need: 'Les musiciens et beatmakers indépendants français n’ont pas de place de marché équitable et juridiquement solide pour vendre leurs prods et collaborer.',
    work: 'Front Angular et API Flask découpée en blueprints, PostgreSQL. Paiements Stripe Connect avec commission automatique, contrats PDF générés, aperçus audio filigranés, chaîne de traitement audio (de-esser, noise gate, EQ). Sécurité : CSRF, Talisman, limitation de débit. App mobile avec Capacitor.',
    result: 'En ligne : vente de beats, commandes de mix, contrats de collaboration et protection des œuvres dès le premier dépôt.',
    links: [{ label: 'Visiter laprod.net', url: 'https://laprod.net' }],
  },
  {
    id: '2', title: 'FactureLe', kind: 'Application web et mobile',
    need: 'Les artisans et indépendants perdent du temps à rédiger leurs devis et leurs factures, souvent après coup.',
    work: 'Clients, produits et prestations saisis une seule fois, puis réutilisés. Devis et factures générés en un clic, y compris devant le client. Publication sur les stores avec Capacitor.',
    result: 'En ligne avec un essai gratuit sans carte bancaire, et disponible sur iPhone.',
    links: [{ label: 'Visiter facturele.net', url: 'https://facturele.net' }],
  },
  {
    id: '3', title: 'ChoreoLock', kind: 'Application mobile iOS et Android',
    need: 'En vidéo de danse, le danseur sort du cadre, surtout à plusieurs. Le recadrer à la main pour TikTok, Reels ou Shorts est long.',
    work: 'Moteur de suivi en Rust partagé entre iOS et Android : suivi des articulations et de la silhouette, caméra virtuelle réglable, keyframes, mode duo, musique recalée sur le rythme. Onze langues.',
    result: 'Publiée sur l’App Store et Google Play : on touche le danseur, l’app produit une vidéo recadrée et fluide au format voulu.',
    links: [
      { label: 'App Store', url: 'https://apps.apple.com/fr/app/choreolock/id6825697377' },
      { label: 'Google Play', url: 'https://play.google.com/store/apps/details?id=com.choreolock.app' },
    ],
  },
  {
    id: '4', title: 'ZombieRushr', kind: 'Jeu mobile · Godot 4',
    need: 'Un wave-shooter 2.5D solo jouable hors ligne, avec des coéquipiers IA pour retrouver la sensation d’escouade sans multijoueur.',
    work: 'Godot 4.6 en GDScript typé, IA des coéquipiers avec LimboAI, tests automatisés GUT. Étages générés, armes, reliques et boss. Pour le web : un mode démo isolé et un export allégé sous la limite de GitHub Pages.',
    result: 'Le premier étage est jouable ici, avec tir automatique et déplacement au clavier.',
    links: [],
    game: { src: './games/zombierushr/index.html', ratio: 'portrait', controls: 'ZQSD / WASD : se déplacer · tir automatique', weight: 'environ 145 Mo' },
  },
  {
    id: '5', title: 'JackStick Chan', kind: 'Jeu de combat · Godot 4',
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

function selectProject(id, animate = true) {
  const project = projects.find(item => item.id === id);
  if (!project) return;
  buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.project === id)));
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
  document.querySelector('#detail-title').textContent = project.title;
  for (const key of ['kind', 'need', 'work', 'result']) {
    document.querySelector(`[data-detail="${key}"]`).textContent = project[key];
  }
  const links = document.querySelector('#project-links');
  links.replaceChildren();
  if (project.game) {
    const play = document.createElement('button');
    play.type = 'button';
    play.className = 'play';
    play.textContent = '▶ Jouer la démo';
    play.addEventListener('click', () => openGame(project));
    links.append(play);
  }
  for (const item of project.links) {
    if (!/^https:\/\//i.test(item.url)) continue;
    const link = document.createElement('a');
    link.href = item.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = item.label;
    links.append(link);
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

buttons.forEach(button => button.addEventListener('click', () => selectProject(button.dataset.project)));
selectProject('3', false);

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
