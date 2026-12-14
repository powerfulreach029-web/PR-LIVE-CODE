import { Project } from '../types';
import { POPULAR_LIBRARIES } from './libraries';

export const TEMPLATES: Project[] = [
  {
    id: 'tpl-christmas-tree',
    title: 'Atelier de Noël : Sapin & Neige',
    description: 'Carte interactive des fêtes avec sapin illuminé, guirlandes cliquables et flocons en temps réel.',
    createdAt: Date.now() - 1800000,
    updatedAt: Date.now(),
    mode: 'tabs',
    libraries: POPULAR_LIBRARIES.map((lib) => ({
      ...lib,
      enabled: lib.id === 'tailwind' || lib.id === 'lucide' || lib.id === 'canvas-confetti',
    })),
    html: `<div class="min-h-screen bg-[#07131d] text-slate-100 flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
  <canvas id="snow-canvas" class="absolute inset-0 w-full h-full pointer-events-none"></canvas>

  <div class="relative z-10 w-full max-w-md bg-slate-900/75 backdrop-blur-md border border-slate-700/60 rounded-2xl p-7 text-center shadow-2xl space-y-5">
    <div class="text-xs uppercase tracking-widest text-amber-400 font-semibold">
      Édition Hiver 2026
    </div>

    <h1 class="text-2xl font-bold tracking-tight text-white">
      Joyeuses Fêtes de Noël
    </h1>

    <!-- Sapin SVG Interactif -->
    <div class="flex justify-center py-2">
      <svg id="tree-svg" viewBox="0 0 200 220" class="w-48 h-52 drop-shadow-xl cursor-pointer">
        <!-- Tronc -->
        <rect x="86" y="175" width="28" height="32" rx="4" fill="#78350f" />
        <!-- Étages du sapin -->
        <polygon points="100,25 35,105 165,105" fill="#15803d" />
        <polygon points="100,60 25,145 175,145" fill="#166534" />
        <polygon points="100,95 15,180 185,180" fill="#14532d" />
        <!-- Étoile -->
        <polygon id="star" points="100,8 105,22 120,22 108,30 112,44 100,36 88,44 92,30 80,22 95,22" fill="#fbbf24" />
        <!-- Boules lumineuses -->
        <circle class="ornament" cx="85" cy="82" r="6" fill="#ef4444" />
        <circle class="ornament" cx="118" cy="92" r="6" fill="#38bdf8" />
        <circle class="ornament" cx="70" cy="128" r="7" fill="#fbbf24" />
        <circle class="ornament" cx="105" cy="122" r="6" fill="#ec4899" />
        <circle class="ornament" cx="132" cy="134" r="7" fill="#ef4444" />
        <circle class="ornament" cx="56" cy="164" r="7" fill="#38bdf8" />
        <circle class="ornament" cx="95" cy="160" r="8" fill="#fbbf24" />
        <circle class="ornament" cx="140" cy="166" r="7" fill="#a855f7" />
      </svg>
    </div>

    <p class="text-xs text-slate-300 leading-relaxed">
      Cliquez sur les boules du sapin pour allumer ou changer leurs couleurs, ou modifiez le code à gauche en direct !
    </p>

    <div class="flex gap-2.5 pt-2">
      <button id="btn-lights" class="flex-1 py-2.5 px-4 bg-red-600 hover:bg-red-500 text-white text-xs font-semibold rounded-lg transition shadow-lg shadow-red-600/30">
        Illuminer le Sapin
      </button>
      <button id="btn-celebrate" class="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg transition shadow-lg shadow-emerald-600/30">
        Magie !
      </button>
    </div>
  </div>
</div>`,
    css: `.ornament {
  transition: transform 0.25s ease, filter 0.25s ease;
  transform-box: fill-box;
  transform-origin: center;
}
.ornament:hover {
  transform: scale(1.3);
  filter: brightness(1.35);
}
.lit {
  filter: drop-shadow(0 0 8px currentColor) brightness(1.4);
}`,
    js: `console.log("🎄 Atelier de Noël chargé !");

const palette = ['#ef4444', '#fbbf24', '#38bdf8', '#a855f7', '#22c55e', '#f43f5e'];
const ornaments = document.querySelectorAll('.ornament');

ornaments.forEach((ball) => {
  ball.addEventListener('click', (e) => {
    e.stopPropagation();
    const nextColor = palette[Math.floor(Math.random() * palette.length)];
    ball.setAttribute('fill', nextColor);
    ball.classList.add('lit');
    console.info("Boule changée:", nextColor);
  });
});

let allLit = true;
document.getElementById('btn-lights').addEventListener('click', () => {
  allLit = !allLit;
  ornaments.forEach((b, i) => {
    setTimeout(() => {
      b.classList.toggle('lit', allLit);
    }, i * 50);
  });
});

document.getElementById('btn-celebrate').addEventListener('click', () => {
  if (window.confetti) {
    window.confetti({
      particleCount: 90,
      spread: 75,
      colors: ['#ef4444', '#22c55e', '#fbbf24', '#ffffff']
    });
  }
  console.log("✨ Joyeuses fêtes !");
});

// Neige douce sur le canvas du modèle
const canvas = document.getElementById('snow-canvas');
const ctx = canvas.getContext('2d');
let w = (canvas.width = window.innerWidth);
let h = (canvas.height = window.innerHeight);
window.addEventListener('resize', () => {
  w = canvas.width = window.innerWidth;
  h = canvas.height = window.innerHeight;
});

const flakes = Array.from({ length: 65 }, () => ({
  x: Math.random() * w,
  y: Math.random() * h,
  r: Math.random() * 2.5 + 1,
  s: Math.random() * 0.9 + 0.4
}));

function snow() {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  flakes.forEach((f) => {
    f.y += f.s;
    if (f.y > h) { f.y = -5; f.x = Math.random() * w; }
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fill();
  });
  requestAnimationFrame(snow);
}
snow();
`,
  },
  {
    id: 'tpl-glassmorphism',
    title: 'Générateur Glassmorphism & UI',
    description: 'Interface interactive en direct pour concevoir et tester des cartes dégradées avec effet de verre dépoli.',
    createdAt: Date.now() - 3600000,
    updatedAt: Date.now(),
    mode: 'tabs',
    libraries: POPULAR_LIBRARIES.map((lib) => ({
      ...lib,
      enabled: lib.id === 'tailwind' || lib.id === 'lucide',
    })),
    html: `<div class="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6 relative overflow-hidden font-sans">
  <!-- Cercles d'ambiance d'arrière-plan -->
  <div class="absolute -top-24 -left-24 w-96 h-96 bg-indigo-500/30 rounded-full blur-3xl pointer-events-none"></div>
  <div class="absolute -bottom-24 -right-24 w-96 h-96 bg-cyan-500/25 rounded-full blur-3xl pointer-events-none"></div>

  <div class="w-full max-w-4xl grid md:grid-cols-2 gap-8 relative z-10">
    <!-- Panneau de configuration interactif -->
    <div class="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-md">
      <div class="flex items-center gap-2 mb-6">
        <i data-lucide="sliders" class="w-5 h-5 text-indigo-400"></i>
        <h2 class="text-lg font-semibold tracking-tight">Paramètres du Verre</h2>
      </div>

      <div class="space-y-5 text-sm">
        <div>
          <div class="flex justify-between text-xs text-slate-400 mb-2">
            <span>Flou d'arrière-plan (Blur)</span>
            <span id="blur-val" class="font-mono text-indigo-300">16px</span>
          </div>
          <input type="range" id="blur-input" min="0" max="40" value="16" class="w-full accent-indigo-500 cursor-pointer">
        </div>

        <div>
          <div class="flex justify-between text-xs text-slate-400 mb-2">
            <span>Transparence (Opacité)</span>
            <span id="opacity-val" class="font-mono text-indigo-300">15%</span>
          </div>
          <input type="range" id="opacity-input" min="5" max="80" value="15" class="w-full accent-indigo-500 cursor-pointer">
        </div>

        <div>
          <div class="flex justify-between text-xs text-slate-400 mb-2">
            <span>Bordure & Contour</span>
            <span id="border-val" class="font-mono text-indigo-300">20%</span>
          </div>
          <input type="range" id="border-input" min="0" max="60" value="20" class="w-full accent-indigo-500 cursor-pointer">
        </div>

        <div class="pt-4 border-t border-slate-800 flex gap-3">
          <button id="btn-pulse" class="flex-1 py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-lg text-xs transition-colors shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2">
            <i data-lucide="sparkles" class="w-4 h-4"></i>
            Déclencher Animation
          </button>
          <button id="btn-copy" class="py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5">
            <i data-lucide="copy" class="w-3.5 h-3.5"></i>
            Copier CSS
          </button>
        </div>
      </div>
    </div>

    <!-- Carte de prévisualisation en temps réel -->
    <div class="flex flex-col justify-center items-center">
      <div id="glass-card" class="w-full max-w-sm rounded-2xl p-7 shadow-2xl transition-all duration-300 border">
        <div class="flex items-center justify-between mb-5">
          <span class="text-xs uppercase tracking-wider text-slate-300 font-medium">Studio Prototype</span>
          <div class="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
            <i data-lucide="compass" class="w-4 h-4 text-cyan-300"></i>
          </div>
        </div>

        <h3 class="text-2xl font-bold tracking-tight mb-2 text-white">Interface Réactive</h3>
        <p class="text-xs text-slate-300 leading-relaxed mb-6">
          Modifiez le code HTML, CSS ou JavaScript à gauche pour observer les reflets et les interactions se recalculer instantanément.
        </p>

        <div class="flex items-center justify-between pt-4 border-t border-white/10 text-xs text-slate-300">
          <span id="timestamp-tag">Chargé en temps réel</span>
          <span class="font-mono text-cyan-300 font-semibold">LiveCode 2026</span>
        </div>
      </div>
    </div>
  </div>
</div>`,
    css: `/* Effets & Styles personnalisés pour la carte de verre */
#glass-card {
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border-color: rgba(255, 255, 255, 0.2);
}

.pulsing {
  animation: pulseCard 1s cubic-bezier(0.16, 1, 0.3, 1) infinite alternate;
}

@keyframes pulseCard {
  0% {
    transform: scale(1);
    box-shadow: 0 20px 40px -15px rgba(99, 102, 241, 0.3);
  }
  100% {
    transform: scale(1.03);
    box-shadow: 0 25px 50px -10px rgba(6, 182, 212, 0.5);
  }
}`,
    js: `// Initialisation des icônes Lucide
if (window.lucide) {
  lucide.createIcons();
}

console.log("⚡ LiveCode Studio: Script chargé avec succès!");

const card = document.getElementById('glass-card');
const blurInput = document.getElementById('blur-input');
const opacityInput = document.getElementById('opacity-input');
const borderInput = document.getElementById('border-input');

const blurVal = document.getElementById('blur-val');
const opacityVal = document.getElementById('opacity-val');
const borderVal = document.getElementById('border-val');

const btnPulse = document.getElementById('btn-pulse');
const btnCopy = document.getElementById('btn-copy');

function updateGlass() {
  const blur = blurInput.value;
  const opacity = (opacityInput.value / 100).toFixed(2);
  const border = (borderInput.value / 100).toFixed(2);

  blurVal.textContent = blur + 'px';
  opacityVal.textContent = opacityInput.value + '%';
  borderVal.textContent = borderInput.value + '%';

  card.style.backdropFilter = \`blur(\${blur}px)\`;
  card.style.webkitBackdropFilter = \`blur(\${blur}px)\`;
  card.style.background = \`rgba(255, 255, 255, \${opacity})\`;
  card.style.borderColor = \`rgba(255, 255, 255, \${border})\`;

  console.info(\`Mise à jour du verre: Blur=\${blur}px, Opacité=\${opacity}\`);
}

blurInput.addEventListener('input', updateGlass);
opacityInput.addEventListener('input', updateGlass);
borderInput.addEventListener('input', updateGlass);

btnPulse.addEventListener('click', () => {
  card.classList.toggle('pulsing');
  const isPulsing = card.classList.contains('pulsing');
  console.log("Animation d'impulsion:", isPulsing ? "Activée" : "Désactivée");
});

btnCopy.addEventListener('click', () => {
  const css = \`background: \${card.style.background || 'rgba(255, 255, 255, 0.15)'};\\nbackdrop-filter: blur(\${blurInput.value}px);\\nborder: 1px solid rgba(255, 255, 255, \${borderInput.value / 100});\`;
  navigator.clipboard?.writeText(css);
  btnCopy.innerHTML = '<i data-lucide="check" class="w-3.5 h-3.5"></i> Copié !';
  if (window.lucide) lucide.createIcons();
  setTimeout(() => {
    btnCopy.innerHTML = '<i data-lucide="copy" class="w-3.5 h-3.5"></i> Copier CSS';
    if (window.lucide) lucide.createIcons();
  }, 2000);
});

// Message dynamique
document.getElementById('timestamp-tag').textContent = 'Actif à ' + new Date().toLocaleTimeString('fr-FR');
`,
  },
  {
    id: 'tpl-dashboard',
    title: 'Dashboard Analytique & Graphique SVG',
    description: 'Tableau de bord SaaS avec graphiques vectoriels dynamiques, cartes métriques et filtrage de données.',
    createdAt: Date.now() - 7200000,
    updatedAt: Date.now(),
    mode: 'tabs',
    libraries: POPULAR_LIBRARIES.map((lib) => ({
      ...lib,
      enabled: lib.id === 'tailwind' || lib.id === 'lucide',
    })),
    html: `<div class="min-h-screen bg-slate-900 text-slate-100 p-6 font-sans">
  <div class="max-w-5xl mx-auto space-y-6">
    <!-- Header -->
    <header class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-slate-800">
      <div>
        <h1 class="text-xl font-bold tracking-tight text-white">Métriques d'Activité</h1>
        <p class="text-xs text-slate-400 mt-1">Supervision de performance en temps réel</p>
      </div>
      <div class="flex items-center gap-2">
        <button id="refresh-btn" class="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg border border-slate-700 transition flex items-center gap-1.5">
          <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
          Actualiser
        </button>
        <button id="add-entry-btn" class="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-lg transition shadow-sm">
          + Nouvelle Donnée
        </button>
      </div>
    </header>

    <!-- Cartes KPI -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div class="bg-slate-800/60 border border-slate-700/60 rounded-xl p-5">
        <div class="flex items-center justify-between text-xs text-slate-400 mb-2">
          <span>Trafic Actuel</span>
          <i data-lucide="activity" class="w-4 h-4 text-emerald-400"></i>
        </div>
        <div id="stat-traffic" class="text-2xl font-bold text-white font-mono tabular-nums">48,290</div>
        <div class="text-xs text-emerald-400 mt-2 flex items-center gap-1 font-medium">
          <span>+14.2%</span> <span class="text-slate-400 font-normal">vs mois précédent</span>
        </div>
      </div>

      <div class="bg-slate-800/60 border border-slate-700/60 rounded-xl p-5">
        <div class="flex items-center justify-between text-xs text-slate-400 mb-2">
          <span>Taux de Succès</span>
          <i data-lucide="shield-check" class="w-4 h-4 text-indigo-400"></i>
        </div>
        <div id="stat-success" class="text-2xl font-bold text-white font-mono tabular-nums">99.94%</div>
        <div class="text-xs text-slate-400 mt-2 flex items-center gap-1">
          <span class="text-indigo-400 font-medium">0.02ms</span> <span>latence moyenne</span>
        </div>
      </div>

      <div class="bg-slate-800/60 border border-slate-700/60 rounded-xl p-5">
        <div class="flex items-center justify-between text-xs text-slate-400 mb-2">
          <span>Opérations Calculées</span>
          <i data-lucide="cpu" class="w-4 h-4 text-amber-400"></i>
        </div>
        <div id="stat-ops" class="text-2xl font-bold text-white font-mono tabular-nums">1.42M</div>
        <div class="text-xs text-emerald-400 mt-2 font-medium">
          Régulier & Nominal
        </div>
      </div>
    </div>

    <!-- Graphique SVG Dynamique -->
    <div class="bg-slate-800/60 border border-slate-700/60 rounded-xl p-6">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-sm font-semibold text-slate-200">Courbe de Débit (7 Derniers Jours)</h2>
        <div class="flex items-center gap-2 text-xs text-slate-400">
          <span class="inline-block w-2.5 h-2.5 rounded-sm bg-indigo-500"></span>
          <span>Requêtes / sec</span>
        </div>
      </div>

      <div class="w-full h-48 relative">
        <svg id="chart-svg" class="w-full h-full overflow-visible" viewBox="0 0 600 160" preserveAspectRatio="none">
          <defs>
            <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#6366f1" stop-opacity="0.35"/>
              <stop offset="100%" stop-color="#6366f1" stop-opacity="0.0"/>
            </linearGradient>
          </defs>
          <path id="chart-area" fill="url(#chartGrad)" d="" />
          <path id="chart-line" fill="none" stroke="#6366f1" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="" />
          <g id="chart-points"></g>
        </svg>
      </div>

      <div class="flex justify-between text-xs text-slate-400 pt-3 border-t border-slate-700/50 mt-4 font-mono">
        <span>Lun</span><span>Mar</span><span>Mer</span><span>Jeu</span><span>Ven</span><span>Sam</span><span>Dim</span>
      </div>
    </div>
  </div>
</div>`,
    css: `/* Styles additionnels du tableau de bord */
svg path {
  transition: all 0.4s ease;
}
.chart-dot:hover {
  r: 6;
  fill: #38bdf8;
  cursor: pointer;
}`,
    js: `if (window.lucide) lucide.createIcons();

const dataSeries = [35, 52, 44, 78, 65, 89, 94];

function renderChart(points) {
  const svg = document.getElementById('chart-svg');
  const line = document.getElementById('chart-line');
  const area = document.getElementById('chart-area');
  const pointsGroup = document.getElementById('chart-points');

  const width = 600;
  const height = 150;
  const step = width / (points.length - 1);
  const max = Math.max(...points) * 1.2;

  let pathD = '';
  let coords = [];

  points.forEach((val, i) => {
    const x = i * step;
    const y = height - (val / max) * height;
    coords.push({ x, y, val });
    pathD += (i === 0 ? \`M \${x} \${y}\` : \` L \${x} \${y}\`);
  });

  line.setAttribute('d', pathD);

  const areaD = \`\${pathD} L \${width} \${height} L 0 \${height} Z\`;
  area.setAttribute('d', areaD);

  // Points
  pointsGroup.innerHTML = '';
  coords.forEach((pt) => {
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', pt.x);
    circle.setAttribute('cy', pt.y);
    circle.setAttribute('r', '4');
    circle.setAttribute('fill', '#818cf8');
    circle.setAttribute('class', 'chart-dot');
    circle.innerHTML = \`<title>\${pt.val} req/s</title>\`;
    pointsGroup.appendChild(circle);
  });
}

renderChart(dataSeries);

document.getElementById('refresh-btn').addEventListener('click', () => {
  const newPoints = dataSeries.map(() => Math.floor(20 + Math.random() * 80));
  renderChart(newPoints);
  const randomTraffic = (40000 + Math.floor(Math.random() * 20000)).toLocaleString();
  document.getElementById('stat-traffic').textContent = randomTraffic;
  console.log("Graphique actualisé avec nouvelles séries:", newPoints);
});

document.getElementById('add-entry-btn').addEventListener('click', () => {
  const nextVal = Math.floor(30 + Math.random() * 70);
  dataSeries.shift();
  dataSeries.push(nextVal);
  renderChart(dataSeries);
  console.info("Point ajouté:", nextVal);
});
`,
  },
  {
    id: 'tpl-canvas-particles',
    title: 'Simulation Physique de Particules',
    description: 'Animation HTML5 Canvas haute performance avec attraction au curseur et liaisons gravitationnelles.',
    createdAt: Date.now() - 10800000,
    updatedAt: Date.now(),
    mode: 'tabs',
    libraries: POPULAR_LIBRARIES.map((lib) => ({
      ...lib,
      enabled: lib.id === 'tailwind',
    })),
    html: `<div class="relative w-screen h-screen bg-slate-950 overflow-hidden select-none">
  <canvas id="stage" class="absolute inset-0 w-full h-full"></canvas>

  <!-- Panneau flottant de contrôle -->
  <div class="absolute top-6 left-6 z-10 bg-slate-900/80 backdrop-blur-md border border-slate-800 text-slate-200 p-4 rounded-xl shadow-2xl max-w-xs text-xs space-y-3">
    <div class="flex items-center justify-between font-semibold text-white">
      <span>Particules & Réseau</span>
      <span id="particle-count" class="font-mono text-cyan-400">80 pts</span>
    </div>
    <p class="text-slate-400 leading-normal">
      Déplacez votre curseur sur le canvas pour interagir avec le champ de gravité.
    </p>
    <div class="flex gap-2 pt-1">
      <button id="btn-add" class="flex-1 py-1.5 px-3 bg-cyan-600 hover:bg-cyan-500 text-white font-medium rounded-lg transition">
        +20 Particules
      </button>
      <button id="btn-clear" class="py-1.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition border border-slate-700">
        Réinitialiser
      </button>
    </div>
  </div>
</div>`,
    css: `body {
  margin: 0;
  padding: 0;
  background: #020617;
  overflow: hidden;
}`,
    js: `const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');

let width = (canvas.width = window.innerWidth);
let height = (canvas.height = window.innerHeight);

window.addEventListener('resize', () => {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
});

const mouse = { x: width / 2, y: height / 2, radius: 140 };

window.addEventListener('mousemove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});

class Particle {
  constructor() {
    this.x = Math.random() * width;
    this.y = Math.random() * height;
    this.vx = (Math.random() - 0.5) * 1.5;
    this.vy = (Math.random() - 0.5) * 1.5;
    this.radius = Math.random() * 2 + 1.5;
    this.color = Math.random() > 0.5 ? '#38bdf8' : '#818cf8';
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;

    if (this.x < 0 || this.x > width) this.vx *= -1;
    if (this.y < 0 || this.y > height) this.vy *= -1;

    // Interaction souris
    const dx = mouse.x - this.x;
    const dy = mouse.y - this.y;
    const dist = Math.hypot(dx, dy);

    if (dist < mouse.radius) {
      const force = (mouse.radius - dist) / mouse.radius;
      this.x -= (dx / dist) * force * 3;
      this.y -= (dy / dist) * force * 3;
    }
  }

  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
  }
}

let particles = Array.from({ length: 80 }, () => new Particle());

function animate() {
  ctx.fillStyle = 'rgba(2, 6, 23, 0.25)';
  ctx.fillRect(0, 0, width, height);

  for (let i = 0; i < particles.length; i++) {
    const p1 = particles[i];
    p1.update();
    p1.draw();

    for (let j = i + 1; j < particles.length; j++) {
      const p2 = particles[j];
      const dist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
      if (dist < 100) {
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.strokeStyle = \`rgba(129, 140, 248, \${1 - dist / 100})\`;
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }
    }
  }

  requestAnimationFrame(animate);
}

animate();

const countBadge = document.getElementById('particle-count');
document.getElementById('btn-add').addEventListener('click', () => {
  for (let i = 0; i < 20; i++) particles.push(new Particle());
  countBadge.textContent = particles.length + ' pts';
  console.log("Particules augmentées à:", particles.length);
});

document.getElementById('btn-clear').addEventListener('click', () => {
  particles = Array.from({ length: 40 }, () => new Particle());
  countBadge.textContent = particles.length + ' pts';
  console.log("Particules réinitialisées à 40");
});
`,
  },
  {
    id: 'tpl-retro-pong',
    title: 'Mini Jeu: Cyber Dodge Arcade',
    description: 'Jeu 2D interactif en HTML5 Canvas avec commandes au clavier, détection de collision et score.',
    createdAt: Date.now() - 14400000,
    updatedAt: Date.now(),
    mode: 'tabs',
    libraries: POPULAR_LIBRARIES.map((lib) => ({
      ...lib,
      enabled: lib.id === 'tailwind' || lib.id === 'canvas-confetti',
    })),
    html: `<div class="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4 select-none font-sans">
  <div class="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl flex flex-col items-center">
    <div class="w-full flex justify-between items-center mb-4">
      <div>
        <h1 class="text-base font-bold text-white tracking-wide">CYBER DODGE</h1>
        <p class="text-xs text-slate-400">Flèches [◀ / ▶] ou [A / D] pour esquiver</p>
      </div>
      <div class="text-right">
        <div class="text-xs text-slate-400 uppercase">Score</div>
        <div id="game-score" class="text-xl font-bold font-mono text-cyan-400 tabular-nums">0</div>
      </div>
    </div>

    <div class="relative rounded-lg overflow-hidden border border-slate-800 bg-black">
      <canvas id="game-canvas" width="400" height="300" class="block"></canvas>
      <div id="game-over-screen" class="hidden absolute inset-0 bg-slate-950/85 backdrop-blur-sm flex flex-col items-center justify-center gap-3">
        <div class="text-xl font-bold text-rose-500">PARTIE TERMINÉE</div>
        <div class="text-xs text-slate-300">Score final: <span id="final-score" class="font-mono font-bold text-white">0</span></div>
        <button id="btn-restart" class="mt-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg shadow-lg">
          Rejouer
        </button>
      </div>
    </div>

    <div class="w-full flex justify-between items-center mt-4 text-xs text-slate-400">
      <div class="flex gap-2">
        <button id="btn-left" class="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-md font-mono text-slate-200">◀ Gauche</button>
        <button id="btn-right" class="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-md font-mono text-slate-200">Droite ▶</button>
      </div>
      <span class="text-xs text-slate-500 font-mono">60 FPS</span>
    </div>
  </div>
</div>`,
    css: `#game-canvas {
  image-rendering: pixelated;
}`,
    js: `const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('game-score');
const finalScoreEl = document.getElementById('final-score');
const gameOverEl = document.getElementById('game-over-screen');
const restartBtn = document.getElementById('btn-restart');

let player = { x: 180, y: 260, width: 40, height: 12, speed: 6 };
let obstacles = [];
let score = 0;
let isGameOver = false;
let frameCount = 0;
let keys = {};

window.addEventListener('keydown', (e) => keys[e.key] = true);
window.addEventListener('keyup', (e) => keys[e.key] = false);

document.getElementById('btn-left').addEventListener('mousedown', () => keys['ArrowLeft'] = true);
document.getElementById('btn-left').addEventListener('mouseup', () => keys['ArrowLeft'] = false);
document.getElementById('btn-right').addEventListener('mousedown', () => keys['ArrowRight'] = true);
document.getElementById('btn-right').addEventListener('mouseup', () => keys['ArrowRight'] = false);

function spawnObstacle() {
  const width = Math.random() * 30 + 20;
  obstacles.push({
    x: Math.random() * (canvas.width - width),
    y: -15,
    width,
    height: 12,
    speed: Math.random() * 2 + 3 + score * 0.05
  });
}

function updateGame() {
  if (isGameOver) return;
  frameCount++;

  if (keys['ArrowLeft'] || keys['a'] || keys['A']) {
    player.x = Math.max(0, player.x - player.speed);
  }
  if (keys['ArrowRight'] || keys['d'] || keys['D']) {
    player.x = Math.min(canvas.width - player.width, player.x + player.speed);
  }

  if (frameCount % 24 === 0) spawnObstacle();

  for (let i = obstacles.length - 1; i >= 0; i--) {
    const ob = obstacles[i];
    ob.y += ob.speed;

    // Collision
    if (
      player.x < ob.x + ob.width &&
      player.x + player.width > ob.x &&
      player.y < ob.y + ob.height &&
      player.y + player.height > ob.y
    ) {
      endGame();
      return;
    }

    if (ob.y > canvas.height) {
      obstacles.splice(i, 1);
      score += 10;
      scoreEl.textContent = score;
    }
  }

  render();
  requestAnimationFrame(updateGame);
}

function render() {
  ctx.fillStyle = '#050814';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Player
  ctx.fillStyle = '#38bdf8';
  ctx.shadowColor = '#0ea5e9';
  ctx.shadowBlur = 10;
  ctx.fillRect(player.x, player.y, player.width, player.height);
  ctx.shadowBlur = 0;

  // Obstacles
  ctx.fillStyle = '#f43f5e';
  obstacles.forEach(ob => {
    ctx.fillRect(ob.x, ob.y, ob.width, ob.height);
  });
}

function endGame() {
  isGameOver = true;
  finalScoreEl.textContent = score;
  gameOverEl.classList.remove('hidden');
  console.warn("Fin de partie! Score:", score);
  if (window.confetti && score >= 100) {
    window.confetti({ particleCount: 70, spread: 60 });
  }
}

restartBtn.addEventListener('click', () => {
  obstacles = [];
  score = 0;
  scoreEl.textContent = '0';
  player.x = 180;
  isGameOver = false;
  gameOverEl.classList.add('hidden');
  requestAnimationFrame(updateGame);
  console.log("Nouvelle partie démarrée");
});

requestAnimationFrame(updateGame);
`,
  },
  {
    id: 'tpl-blank',
    title: 'Nouveau Projet Vierge',
    description: 'Une structure propre et minimale pour démarrer une nouvelle création de zéro.',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    mode: 'tabs',
    libraries: POPULAR_LIBRARIES.map((lib) => ({
      ...lib,
      enabled: lib.id === 'tailwind',
    })),
    html: `<div class="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6 font-sans">
  <div class="text-center space-y-4 max-w-md">
    <div class="inline-flex p-3 bg-indigo-600/10 rounded-2xl border border-indigo-500/20 text-indigo-400">
      <svg class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
      </svg>
    </div>
    <h1 class="text-2xl font-bold tracking-tight text-white">Mon Projet Web</h1>
    <p class="text-sm text-slate-400 leading-relaxed">
      Éditez ce code en temps réel. Les changements apparaîtront ici instantanément !
    </p>
    <button id="demo-btn" class="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs rounded-lg transition shadow-lg shadow-indigo-600/20">
      Cliquez-moi
    </button>
    <div id="output" class="text-xs text-indigo-300 font-mono"></div>
  </div>
</div>`,
    css: `/* Vos styles CSS personnalisés ici */
button {
  cursor: pointer;
}`,
    js: `console.log("Bienvenue dans votre nouvel espace de développement !");

let count = 0;
const btn = document.getElementById('demo-btn');
const output = document.getElementById('output');

btn.addEventListener('click', () => {
  count++;
  output.textContent = \`Bouton cliqué \${count} fois !\`;
  console.log(\`Clic numéro \${count}\`);
});`,
  },
];
