/* ==========================================================================
   app.js — 3D ring portfolio
   --------------------------------------------------------------------------
   Opbouw van dit bestand:
     1. Config            – alle instelbare getallen op één plek
     2. Helpers           – wiskunde, easing, tweens
     3. Placeholders      – gegenereerde canvas-afbeeldingen (zolang je geen foto's hebt)
     4. Three.js setup    – renderer, scene, camera
     5. Kaarten & rek     – kaarten, metalen buis en draadhangers (buigen van cilinder naar vlak)
     6. Layout            – posities van de kaarten langs de omtrek
     7. Scroll-physics    – slepen, wiel, inertie, snappen
     8. Camera-rig        – ring view / level view / intro
     9. HUD               – nummers boven de buis, teller
    10. Detail-overlay    – openen/sluiten met FLIP-animatie
    11. Panelen           – index & about
    12. Kleuren           – lichte kleuren voor de 3D-scène
    13. Input             – muis, touch, wiel, toetsenbord
    14. Render-loop

   Data komt uit projects.js (window.PROJECTS en window.SITE).
   ========================================================================== */

(function () {
  'use strict';

  // Foutmelding zichtbaar op het scherm (handig om te zien wat er misloopt)
  function showError(msg) {
    let el = document.getElementById('app-error');
    if (!el) {
      el = document.createElement('div');
      el.id = 'app-error';
      el.style.cssText = 'position:fixed;left:50%;bottom:80px;transform:translateX(-50%);z-index:99;' +
        'max-width:90vw;padding:10px 14px;background:#111;color:#f2f2f2;font:11px/1.4 monospace;';
      document.body.appendChild(el);
    }
    el.textContent = 'Something went wrong: ' + msg;
  }
  window.addEventListener('error', (e) => showError(e.message || String(e.error)));
  if (!window.THREE) { showError('Three.js could not be loaded (no internet connection, or it was blocked).'); return; }

  const PROJECTS = window.PROJECTS || [];
  const SITE = window.SITE || {};
  // Tabs (categorieën) uit projects.js — alleen tabs die echt projecten hebben
  const CATS = (Array.isArray(SITE.categories) && SITE.categories.length ? SITE.categories : [{ id: null, label: 'Work' }])
    .filter((c) => !c.id || PROJECTS.some((p) => (p.category || SITE.categories[0].id) === c.id));

  if (!window.THREE || !PROJECTS.length) {
    console.error('Three.js of PROJECTS ontbreekt.');
    return;
  }

  /* ------------------------------------------------------------------------
     1. CONFIG
     ------------------------------------------------------------------------ */
  const CFG = {
    cardSize: 0.62,        // basisgrootte van een kaart (wereld-eenheden)
    cardGap: 0.4,         // ruimte tussen kaarten langs de omtrek
    border: 0,             // witte papierrand rond elke foto (0 = geen rand, vroeger 0.022)
    segments: 44,          // hoe fijner, hoe ronder de kromming
    rows: 10,              // verticale segmenten (nodig om de kaart te laten plooien)
    railHeight: 0.15,      // hoogte van het midden van de buis boven de kaarten
    railRadius: 0.014,     // dikte van de metalen buis
    wireRadius: 0.0042,    // dikte van de draad van de hangers
    hangerWidth: 0.44,     // breedte van een hanger (onderste staaf)
    hangerRigid: 0.7,      // deel van de zwaai waarbij hanger + kaart samen rond de buis draaien
    hangerFlex: 0.35,      // extra plooien van de kaart zelf (onderaan)
    labelLift: 0.045,      // hoogte van de nummers boven de buis
    home: false,           // (uit) gecombineerde pagina: Graphic design (strook) bovenaan + Styling (rek) onderaan, geen tabs
    homeSplit: 0.5,        // grens tussen boven- en onderhelft (deel van de schermhoogte)
    homeRailCenter: 0.75,  // waar het rek staat (deel van de schermhoogte, van boven gemeten)
    homeRailFill: 0.4,     // hoeveel van de schermhoogte het rek inneemt
    ringZoom: 0.95,        // hoe groot de ring in beeld staat (1 = voorste kaart ± halve schermhoogte, hoger = groter)
    fov: 40,
    ringElevation: 10,     // graden: hoe ver de camera boven de ring kijkt
    introElevation: 84,    // graden: vogelperspectief bij het laden
    friction: 3.4,         // hoe snel de inertie uitbolt (hoger = sneller stil)
    rotateSpeed: 1.0,      // gevoeligheid van het vrij draaien van de ring
    maxTilt: 65,           // graden: verder dan dit kun je de ring niet kantelen (geen ondersteboven)
    returnSpring: 26,      // hoe snel de ring na loslaten terugveert (hoger = sneller)
    swingOut: 0.45,        // wasrek-effect: hoe snel de zwaai opbouwt (hoger = al bij traag draaien veel)
    swingMax: 0.63,        // maximale zwaaihoek naar buiten (radialen: 0.63 ≈ 36°)
    swingLag: 0.09,        // hoe ver de onderkant achterblijft in de draairichting
    swingLagMax: 0.36,     // maximale achterblijf-hoek (radialen, ±21°)
    swingStiffness: 18,    // veer van het nazwaaien (lager = trager deinen)
    swingDamping: 0.3,     // 0 = blijft eeuwig deinen, 1 = geen naschommel
    spring: 42,            // stijfheid van het snappen naar een kaart
    wheelFactor: 0.016,    // gevoeligheid muiswiel / trackpad
    maxVelocity: 22,
    levelDuration: 1.25,   // seconden voor ring <-> level
    introDuration: 2.6,
  };

  // Homepagina: beide tabs tegelijk (strook boven, rek onder)
  const RING_CAT = (CATS.find((c) => (c.layout || 'ring') === 'ring') || {}).id;
  const STRIP_CAT = (CATS.find((c) => c.layout === 'strip') || {}).id;
  const HOME = !!(CFG.home && RING_CAT && STRIP_CAT);   // homepagina beschikbaar?
  let atHome = false;                                    // staan we nu op de homepagina?
  const inHome = () => atHome;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DEG = Math.PI / 180;

  /* ------------------------------------------------------------------------
     2. HELPERS
     ------------------------------------------------------------------------ */
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOutBack = (t) => { const c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  const easeInOutQuart = (t) => (t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2);
  const pad2 = (n) => String(n).padStart(2, '0');
  /** Brengt v terug in het interval [-L/2, L/2) — zo wikkelen kaarten rond de ring. */
  const wrap = (v, L) => ((((v + L / 2) % L) + L) % L) - L / 2;
  const $ = (id) => document.getElementById(id);
  /** Is dit pad een video? (mp4 / mov / webm / m4v) */
  const isVideo = (src) => /\.(mp4|mov|webm|m4v)(\?.*)?$/i.test(src);
  /** Stilstaand beeld bij een video: 'clip.mp4' → 'clip-poster.jpg' */
  const posterFor = (src) => src.replace(/\.[^./]+$/, '-poster.jpg');
  /** Kaartbeeld voor de ring. covers.js bevat ingebakken versies zodat het ook werkt als je index.html gewoon dubbelklikt. */
  /* Taal: EN (standaard) of NL — knop rechtsboven. Teksten uit projects.js: veld_nl, anders SITE.nl-woordenlijst, anders Engels. */
  let LANG = 'en';
  try { if (localStorage.getItem('lang') === 'nl') LANG = 'nl'; } catch (e) { /* geen opslag */ }
  if (/[?&]lang=nl\b/.test(location.search)) LANG = 'nl';
  if (/[?&]lang=en\b/.test(location.search)) LANG = 'en';
  const UI = {
    en: { 'Graphic design': 'Graphic design', Styling: 'Styling', Index: 'Index', About: 'About', Close: 'Close',
      'Level view': 'Level view', 'Ring view': 'Ring view', back_ring: '← Back to the ring', back_overview: '← Back to the overview', next: 'Next project →', back_home: '← Back',
      No: 'No', Project: 'Project', Category: 'Category', Client: 'Client', Type: 'Type', Year: 'Year', Role: 'Role',
      Email: 'Email', Phone: 'Phone', Instagram: 'Instagram', 'Based in': 'Based in', Image: 'Image', Video: 'Video', other: 'NL', other_label: 'Nederlands' },
    nl: { 'Graphic design': 'Grafisch ontwerp', Styling: 'Styling', Index: 'Index', About: 'Over mij', Close: 'Sluiten',
      'Level view': 'Rechte rij', 'Ring view': 'Ring', back_ring: '← Terug naar de ring', back_overview: '← Terug naar het overzicht', next: 'Volgend project →', back_home: '← Terug',
      No: 'Nr', Project: 'Project', Category: 'Categorie', Client: 'Klant', Type: 'Type', Year: 'Jaar', Role: 'Rol',
      Email: 'E-mail', Phone: 'Telefoon', Instagram: 'Instagram', 'Based in': 'Gevestigd in', Image: 'Beeld', Video: 'Video', other: 'EN', other_label: 'English' },
  };
  const T = (k) => (UI[LANG] && UI[LANG][k]) || k;
  /** Veld van een project (of SITE) in de gekozen taal. */
  const pt = (obj, f) => {
    const v = obj[f];
    if (LANG !== 'nl') return v;
    if (obj[f + '_nl'] != null) return obj[f + '_nl'];
    const words = (window.SITE && window.SITE.nl) || {};
    return (v != null && words[v] != null) ? words[v] : v;
  };
  const coverUrl = (src) => (window.COVERS && window.COVERS[src]) || src;

  /** Minimalistische tween: animeert .value van from naar to. */
  class Tween {
    constructor(value) { this.value = value; this.from = value; this.to = value; this.t = 1; this.dur = 1; this.ease = easeInOutCubic; }
    go(to, dur, ease) { this.from = this.value; this.to = to; this.t = 0; this.dur = Math.max(dur, 0.0001); if (ease) this.ease = ease; }
    update(dt) {
      if (this.t >= 1) return this.value;
      this.t = Math.min(1, this.t + dt / this.dur);
      this.value = lerp(this.from, this.to, this.ease(this.t));
      return this.value;
    }
    get done() { return this.t >= 1; }
  }

  /** Klein deterministisch random-getal (zelfde placeholder bij elke reload). */
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ------------------------------------------------------------------------
     3. PLACEHOLDERS — redactionele canvas-composities
     ------------------------------------------------------------------------ */
  const PALETTES = [
    ['#d8d3ca', '#2a2a2a', '#b9b2a6'],
    ['#e6e3de', '#8e8a83', '#1b1b1b'],
    ['#c9c4bb', '#f1eee9', '#c8553d'],
    ['#a9b3bb', '#e9ecee', '#2f3b45'],
    ['#1d1d1d', '#d9d6d0', '#77736c'],
    ['#ece7df', '#3c3a37', '#a39e93'],
    ['#b8bfc4', '#41505b', '#efeeea'],
  ];

  function makePlaceholder(projectIndex, imageIndex, aspect) {
    const r = rng(projectIndex * 7919 + imageIndex * 104729 + 17);
    const W = aspect >= 1 ? 1400 : 1000;
    const H = Math.round(W / aspect);
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    const pal = PALETTES[(projectIndex + imageIndex * 3) % PALETTES.length];
    const [bg, a, b] = pal;

    // Achtergrond met zachte lichtval
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    const lg = g.createLinearGradient(0, 0, W * 0.3, H);
    lg.addColorStop(0, 'rgba(255,255,255,0.18)');
    lg.addColorStop(1, 'rgba(0,0,0,0.14)');
    g.fillStyle = lg; g.fillRect(0, 0, W, H);

    // Vloer / horizon
    const horizon = H * (0.62 + r() * 0.16);
    g.fillStyle = 'rgba(0,0,0,0.07)';
    g.fillRect(0, horizon, W, H - horizon);

    // Hoofdvorm: staande figuur, boog, cirkel of blok
    const kind = Math.floor(r() * 4);
    const cx = W * (0.35 + r() * 0.3);
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.25)';
    g.shadowBlur = W * 0.04;
    g.shadowOffsetY = W * 0.015;
    g.fillStyle = a;
    if (kind === 0) {
      const fw = W * (0.14 + r() * 0.08);
      const top = H * (0.18 + r() * 0.1);
      g.beginPath();
      g.arc(cx, top, fw * 0.32, 0, Math.PI * 2); g.fill();
      g.beginPath();
      g.moveTo(cx - fw * 0.5, top + fw * 0.45);
      g.lineTo(cx + fw * 0.5, top + fw * 0.45);
      g.lineTo(cx + fw * 0.75, horizon + H * 0.04);
      g.lineTo(cx - fw * 0.75, horizon + H * 0.04);
      g.closePath(); g.fill();
    } else if (kind === 1) {
      const aw = W * (0.3 + r() * 0.15);
      const top = H * 0.22;
      g.beginPath();
      g.moveTo(cx - aw / 2, horizon);
      g.lineTo(cx - aw / 2, top + aw / 2);
      g.arc(cx, top + aw / 2, aw / 2, Math.PI, 0);
      g.lineTo(cx + aw / 2, horizon);
      g.closePath(); g.fill();
    } else if (kind === 2) {
      const rad = Math.min(W, H) * (0.18 + r() * 0.12);
      g.beginPath(); g.arc(cx, horizon - rad * 1.1, rad, 0, Math.PI * 2); g.fill();
    } else {
      const bw = W * (0.25 + r() * 0.2);
      const bh = H * (0.3 + r() * 0.2);
      g.fillRect(cx - bw / 2, horizon - bh, bw, bh);
    }
    g.restore();

    // Accentvorm
    g.fillStyle = b;
    g.globalAlpha = 0.9;
    const sx = W * (0.1 + r() * 0.7);
    const sy = H * (0.1 + r() * 0.5);
    if (r() > 0.5) g.fillRect(sx, sy, W * 0.08, H * (0.12 + r() * 0.2));
    else { g.beginPath(); g.arc(sx, sy, W * 0.05, 0, Math.PI * 2); g.fill(); }
    g.globalAlpha = 1;

    // Korrel (film grain) voor een fotografische textuur
    const img = g.getImageData(0, 0, W, H);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const n = (r() - 0.5) * 18;
      d[i] += n; d[i + 1] += n; d[i + 2] += n;
    }
    g.putImageData(img, 0, 0);

    // Technisch label
    g.fillStyle = 'rgba(0,0,0,0.55)';
    if (bg === '#1d1d1d') g.fillStyle = 'rgba(255,255,255,0.6)';
    g.font = `${Math.round(W * 0.018)}px Helvetica, Arial, sans-serif`;
    g.fillText(`PROJECT ${pad2(projectIndex + 1)} / IMG ${pad2(imageIndex + 1)}`, W * 0.04, H - W * 0.04);
    g.textAlign = 'right';
    g.fillText('PLACEHOLDER', W * 0.96, H - W * 0.04);
    return c;
  }

  /* ------------------------------------------------------------------------
     4. THREE.JS SETUP
     ------------------------------------------------------------------------ */
  const canvas = $('stage');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    document.body.insertAdjacentHTML('beforeend', '<div class="webgl-error">WebGL is not available in this browser.</div>');
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0); // transparant: achtergrondkleur komt uit CSS

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(CFG.fov, 1, 0.05, 200);
  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  // De ring hangt in twee groepen zodat hij rond zijn eigen middelpunt kan draaien:
  // ringPivot staat op het middelpunt en draait, ringInner schuift de geometrie terug.
  const ringPivot = new THREE.Group();
  const ringInner = new THREE.Group();
  ringPivot.add(ringInner);
  scene.add(ringPivot);
  const _camLocal = new THREE.Vector3();   // camerapositie in ring-coördinaten
  const _invInner = new THREE.Matrix4();

  // Gedeelde uniforms (thema-afhankelijk)
  const shared = {
    uBg: { value: new THREE.Color('#f2f2f2') },
    uPaper: { value: new THREE.Color('#fafafa') },
  };

  /* ------------------------------------------------------------------------
     5. KAARTEN & STRIP
     ------------------------------------------------------------------------ */

  // Shader: foto met papierrand, aspect ratio blijft behouden (object-fit: cover)
  const cardVertex = /* glsl */ `
    attribute vec2 aLight;          // x = schaduw, y = vervaging naar achtergrond
    varying vec2 vUv;
    varying vec2 vLight;
    void main() {
      vUv = uv;
      vLight = aLight;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;
  const cardFragment = /* glsl */ `
    uniform sampler2D uMap;
    uniform float uImgAspect;
    uniform vec2 uSize;
    uniform float uBorder;
    uniform float uBright;
    uniform float uAlpha;           // < 1 tijdens het wisselen van tab
    uniform vec3 uPaper;
    uniform vec3 uBg;
    varying vec2 vUv;
    varying vec2 vLight;
    void main() {
      vec2 b = vec2(uBorder / uSize.x, uBorder / uSize.y);
      vec2 inner = (vUv - b) / (1.0 - 2.0 * b);
      vec3 col = uPaper;
      if (inner.x >= 0.0 && inner.x <= 1.0 && inner.y >= 0.0 && inner.y <= 1.0) {
        float innerAspect = (uSize.x - 2.0 * uBorder) / (uSize.y - 2.0 * uBorder);
        vec2 uv = inner;
        if (innerAspect > uImgAspect) uv.y = (uv.y - 0.5) * (uImgAspect / innerAspect) + 0.5;
        else uv.x = (uv.x - 0.5) * (innerAspect / uImgAspect) + 0.5;
        col = texture2D(uMap, uv).rgb;
      }
      if (!gl_FrontFacing) col = mix(col, uPaper * 0.9, 0.5); // achterkant: verbleekt
      col *= vLight.x * uBright;
      col = mix(col, uBg, vLight.y);
      gl_FragColor = vec4(col, uAlpha);
    }
  `;

  /* ---- Chroom: een zachte 'studio'-omgeving om in te weerspiegelen ---- */
  (function setupEnvironment() {
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 512;
    const g = c.getContext('2d');
    const sky = g.createLinearGradient(0, 0, 0, 512);
    sky.addColorStop(0.0, '#f6f6f6');
    sky.addColorStop(0.36, '#b9b9b9');
    sky.addColorStop(0.47, '#ffffff');  // heldere horizon → typische chroomstreep
    sky.addColorStop(0.53, '#3a3a3a');  // donkere onderkant → contrast op lichte achtergrond
    sky.addColorStop(1.0, '#1c1c1c');
    g.fillStyle = sky; g.fillRect(0, 0, 1024, 512);
    // twee softboxen voor glimlichtjes
    g.fillStyle = 'rgba(255,255,255,0.95)';
    g.fillRect(180, 90, 70, 210);
    g.fillRect(690, 120, 110, 160);
    g.fillStyle = 'rgba(25,25,25,0.85)';
    g.fillRect(420, 120, 46, 230);      // donkere 'deurposten' voor contrast
    g.fillRect(900, 100, 30, 260);
    const tex = new THREE.CanvasTexture(c);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromEquirectangular(tex).texture;
    tex.dispose();
    pmrem.dispose();
  })();

  const chrome = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.12 });

  // Afgeleide maten van het rek
  const HOOK_R = CFG.railRadius + CFG.wireRadius + 0.003;   // straal van de haak rond de buis
  const CARD_OFF = HOOK_R - CFG.wireRadius - 0.004;          // kaartvlak t.o.v. het midden van de buis
  const hangerGeometry = createHangerGeometry();

  // Alle kaarten worden één keer gemaakt; 'cards' bevat enkel die van de actieve tab.
  const allCards = PROJECTS.map((p, i) => createCard(p, i));
  let cards = [];
  const rail = createRail();
  const floor = createFloor();

  function cardSizeFromAspect(aspect) {
    // Breedte groeit zachtjes mee met de verhouding: staande en liggende beelden
    // krijgen zo een vergelijkbaar visueel gewicht, zoals in de video.
    const w = CFG.cardSize * Math.pow(aspect, 0.3);
    return { w, h: w / aspect };
  }

  function createCard(project, index) {
    const aspect = project.aspect || 0.75;
    const geometry = new THREE.PlaneGeometry(1, 1, CFG.segments, CFG.rows);
    const pos = geometry.attributes.position;
    const base = new Float32Array(pos.count * 2); // lokale x,y in [-0.5, 0.5]
    for (let v = 0; v < pos.count; v++) { base[v * 2] = pos.getX(v); base[v * 2 + 1] = pos.getY(v); }
    geometry.setAttribute('aLight', new THREE.BufferAttribute(new Float32Array(pos.count * 2).fill(1), 2));

    // Startafbeelding: placeholder-canvas (wordt vervangen als je eigen foto laadt)
    const placeholder = makePlaceholder(index, 0, aspect);
    const texture = new THREE.CanvasTexture(placeholder);
    configureTexture(texture);

    const { w, h } = cardSizeFromAspect(aspect);
    const material = new THREE.ShaderMaterial({
      vertexShader: cardVertex,
      fragmentShader: cardFragment,
      side: THREE.DoubleSide,
      uniforms: {
        uMap: { value: texture },
        uImgAspect: { value: aspect },
        uSize: { value: new THREE.Vector2(w, h) },
        uBorder: { value: CFG.border },
        uBright: { value: 1 },
        uAlpha: { value: 1 },
        uPaper: shared.uPaper,
        uBg: shared.uBg,
      },
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.frustumCulled = false;
    mesh.userData.index = index;
    ringInner.add(mesh);

    // Metalen draadhanger (stijve vorm; wordt per frame als geheel geplaatst)
    const hanger = new THREE.Mesh(hangerGeometry, chrome.clone()); // eigen materiaal → kan uitfaden
    hanger.matrixAutoUpdate = false;
    hanger.frustumCulled = false;
    ringInner.add(hanger);

    const card = {
      index, uid: index, project, mesh, hanger, material, base, aspect, w, h,
      category: project.category || (CATS[0] && CATS[0].id) || null,
      appear: { alpha: 1, drop: 0 },  // in-/uitfaden en op/van de buis hangen bij tab-wissel
      s: 0,              // middelpunt langs de omtrek (layout)
      offset: 0,         // huidige afstand tot het midden (na wrap)
      lift: new Tween(0),
      // Wasrek-zwaai: o = naar buiten, t = achterblijven in draairichting (+ snelheden)
      swing: { o: 0, ov: 0, t: 0, tv: 0, k: CFG.swingStiffness * (0.85 + ((index * 37) % 10) / 30) },
      placeholder,
      sources: project.images && project.images.length ? project.images.slice() : null,
      // Beeld op de ring: 'cover' uit projects.js, anders het eerste beeld (of de poster van de eerste video)
      cover: project.cover || (project.images && project.images.length
        ? (project.images.find((src) => !isVideo(src)) || posterFor(project.images[0]))
        : null),
      placeholderUrls: [],
      label: null,
    };

    // Eigen foto laden → textuur + echte verhouding
    if (card.sources) {
      const loader = new THREE.TextureLoader();
      loader.load(
        coverUrl(card.cover),
        (tex) => {
          configureTexture(tex);
          const img = tex.image;
          card.aspect = img.width / img.height;
          material.uniforms.uMap.value = tex;
          material.uniforms.uImgAspect.value = card.aspect;
          texture.dispose();
          const size = cardSizeFromAspect(card.aspect);
          card.w = size.w; card.h = size.h;
          material.uniforms.uSize.value.set(card.w, card.h);
          relayout(true);
        },
        undefined,
        () => console.warn('Could not load image:', card.cover)
      );
    }
    return card;
  }

  function configureTexture(tex) {
    tex.anisotropy = maxAniso;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = true;
    tex.needsUpdate = true;
  }

  /**
   * Draadhanger zoals een klassieke metalen kleerhanger.
   * Lokale assen: x = langs de buis, y = omhoog, z = naar buiten.
   * Oorsprong = midden van de buis; de haak loopt over de buis heen.
   */
  function createHangerGeometry() {
    const hw = CFG.hangerWidth / 2;
    const z = HOOK_R;                                  // vlak van de hanger (vóór de buis)
    const bBar = -CFG.railHeight + 0.006;              // onderste staaf, net boven de kaart
    const bApex = -0.055;                              // waar de schouders samenkomen
    const pts = [];
    // Haak: begint binnen de ring (onder de buis gekruld) en loopt over de bovenkant naar voren
    for (let i = 0; i <= 14; i++) {
      const th = Math.PI + 0.8 - (i / 14) * (Math.PI + 0.8);
      pts.push(new THREE.Vector3(0, HOOK_R * Math.sin(th), HOOK_R * Math.cos(th)));
    }
    pts.push(new THREE.Vector3(0, -0.012, z));          // hals
    pts.push(new THREE.Vector3(0, bApex + 0.012, z));
    pts.push(new THREE.Vector3(0.012, bApex - 0.002, z)); // kleine draai in de hals
    // rechterschouder → hoek → onderstaaf → linkerhoek → linkerschouder
    pts.push(new THREE.Vector3(hw * 0.5, (bApex + bBar) / 2 + 0.004, z));
    pts.push(new THREE.Vector3(hw - 0.018, bBar + 0.012, z));
    pts.push(new THREE.Vector3(hw - 0.002, bBar + 0.003, z));
    pts.push(new THREE.Vector3(hw - 0.03, bBar, z));
    pts.push(new THREE.Vector3(0, bBar, z));
    pts.push(new THREE.Vector3(-hw + 0.03, bBar, z));
    pts.push(new THREE.Vector3(-hw + 0.002, bBar + 0.003, z));
    pts.push(new THREE.Vector3(-hw + 0.018, bBar + 0.012, z));
    pts.push(new THREE.Vector3(-hw * 0.5, (bApex + bBar) / 2 + 0.004, z));
    pts.push(new THREE.Vector3(-0.004, bApex - 0.004, z));
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    return new THREE.TubeGeometry(curve, 260, CFG.wireRadius, 7, false);
  }

  /** De metalen buis: een tube die meebuigt met de ring (rond ↔ recht). */
  function createRail() {
    const SEG = 320, RAD = 12;
    const geometry = new THREE.BufferGeometry();
    const count = (SEG + 1) * (RAD + 1);
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    geometry.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    const index = [];
    for (let i = 0; i < SEG; i++) {
      for (let j = 0; j < RAD; j++) {
        const a = i * (RAD + 1) + j, b = a + RAD + 1;
        index.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    geometry.setIndex(index);
    const mesh = new THREE.Mesh(geometry, chrome);
    mesh.frustumCulled = false;
    ringInner.add(mesh);
    return { mesh, SEG, RAD, lastBend: -1, lastL: -1 };
  }

  // Zachte schaduw onder de ring
  function createFloor() {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d');
    const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grd.addColorStop(0, 'rgba(0,0,0,0.55)');
    grd.addColorStop(0.55, 'rgba(0,0,0,0.18)');
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
    const material = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, opacity: 0 });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.renderOrder = -1;
    scene.add(mesh);
    return { mesh, material };
  }

  /* ------------------------------------------------------------------------
     6. LAYOUT
     ------------------------------------------------------------------------ */
  let L = 1;       // totale omtrek (som van breedtes + tussenruimtes)
  let R = 1;       // straal van de ring = L / 2π
  let maxH = 1;    // hoogste kaart
  let stripY = 0.05;  // bovenkant van de buis (voor de nummers)

  function relayout(keepCurrent) {
    const current = keepCurrent ? currentIndex() : 0;
    const prevOffset = keepCurrent ? wrap(cards[current].s - scroll.pos, L) : 0;

    let acc = 0;
    maxH = 0;
    cards.forEach((c) => {
      c.s = acc + c.w / 2;
      acc += c.w + CFG.cardGap;
      maxH = Math.max(maxH, c.h);
    });
    L = acc;
    R = L / (Math.PI * 2);
    stripY = CFG.railHeight + CFG.railRadius;

    lastPos = null; // geen valse 'snelheid' (en dus zwaai) door een nieuwe layout
    if (keepCurrent) {
      scroll.pos = cards[current].s - prevOffset;
      if (scroll.target !== null) scroll.target = cards[current].s;
    } else {
      scroll.pos = cards[0].s;
    }
    resize();
  }

  /**
   * Kern van het effect: projecteert een punt op de strip (booglengte u)
   * op een cilinder met straal R / bend. Bij bend = 1 is het de ring,
   * bij bend → 0 wordt de straal oneindig groot en is alles plat.
   * De voorkant van de ring ligt altijd op z = 0.
   */
  const _bp = { x: 0, z: 0, nx: 0, nz: 1 };

  /** Cosinus tussen de normaal (horizontaal) en de richting naar de camera. */
  function facingCamera(x, y, z, nx, nz) {
    const cx = _camLocal.x - x, cy = _camLocal.y - y, cz = _camLocal.z - z;
    const len = Math.hypot(cx, cy, cz) || 1;
    // De normaal ligt horizontaal; zet hem af tegen de horizontale kijkrichting
    // zodat een kaart recht van boven gezien nog steeds als 'voorkant' telt.
    const hl = Math.hypot(cx, cz) || 1;
    const horiz = (nx * cx + nz * cz) / hl;
    return lerp(horiz, (nx * cx + nz * cz) / len, 0.35);
  }
  function bendPoint(u, bend) {
    if (bend < 1e-4) { _bp.x = u; _bp.z = 0; _bp.nx = 0; _bp.nz = 1; return _bp; }
    const Re = R / bend;
    const th = u / Re;
    const s = Math.sin(th);
    const h = Math.sin(th / 2);
    _bp.x = Re * s;
    _bp.z = -2 * Re * h * h;     // = -Re(1 - cos θ), numeriek stabiel
    _bp.nx = s;
    _bp.nz = Math.cos(th);
    return _bp;
  }

  function updateCardGeometry(card, bend) {
    const geo = card.mesh.geometry;
    const pos = geo.attributes.position.array;
    const light = geo.attributes.aLight.array;
    const c = (card.offset = wrap(card.s - scroll.pos, L));
    const sw = card.swing;

    // Ophangpunt: midden van de buis boven het midden van de kaart, met lokaal assenstelsel
    const pc = bendPoint(c, bend);
    const Tx = pc.nz, Tz = -pc.nx;                    // langs de buis
    const Nx = pc.nx, Nz = pc.nz;                     // naar buiten
    const Px = pc.x - Nx * CARD_OFF, Py = CFG.railHeight + card.appear.drop, Pz = pc.z - Nz * CARD_OFF;
    // Hanger + kaart zwaaien samen rond de buis; hover duwt de kaart een tikje naar buiten
    const alpha = sw.o * CFG.hangerRigid + card.lift.value * 0.16;
    const beta = sw.t * CFG.hangerRigid;
    const ca = Math.cos(alpha), sa = Math.sin(alpha), cb = Math.cos(beta), sb = Math.sin(beta);

    // Hanger plaatsen: positie × assen × zwaai
    _mBasis.set(
      Tx, 0, Nx, Px,
      0, 1, 0, Py,
      Tz, 0, Nz, Pz,
      0, 0, 0, 1
    );
    _mRot.makeRotationZ(beta).multiply(_mRotX.makeRotationX(-alpha));
    card.hanger.matrix.multiplyMatrices(_mBasis, _mRot);
    card.hanger.matrixWorldNeedsUpdate = true;

    const count = pos.length / 3;
    for (let v = 0; v < count; v++) {
      const u = c + card.base[v * 2] * card.w;
      const p = bendPoint(u, bend);
      // Wasrek: de kaart plooit onderaan nog wat extra bovenop de zwaai van de hanger
      const t = 0.5 - card.base[v * 2 + 1];          // 0 = bovenrand, 1 = onderrand
      const r = t * card.h;                           // afstand tot de bovenrand
      const fo = sw.o * CFG.hangerFlex * t;
      const ft = sw.t * CFG.hangerFlex * t;
      const out = r * Math.sin(fo);
      const tan = r * Math.sin(ft);
      const y0 = -r * Math.cos(fo) * Math.cos(ft);
      const x0 = p.x + p.nx * out + p.nz * tan;
      const z0 = p.z + p.nz * out - p.nx * tan;
      // Rigide zwaai rond de buis (zelfde transformatie als de hanger)
      const dx = x0 - Px, dy = y0 - Py, dz = z0 - Pz;
      const la = dx * Tx + dz * Tz, lb = dy, lc = dx * Nx + dz * Nz;
      const yb = lb * ca + lc * sa;
      const zc = -lb * sa + lc * ca;
      const xa = la * cb - yb * sb;
      const ya = la * sb + yb * cb;
      pos[v * 3] = Px + Tx * xa + Nx * zc;
      pos[v * 3 + 1] = Py + ya;
      pos[v * 3 + 2] = Pz + Tz * xa + Nz * zc;
      const y = pos[v * 3 + 1];
      // Diepte: zijkanten iets donkerder, achterkant vervaagt in de achtergrond.
      // 'facing' = hoe sterk dit punt naar de camera kijkt (werkt in elke kijkhoek).
      const facing = facingCamera(p.x, y, p.z, p.nx, p.nz);
      light[v * 2] = (1 - bend * (0.2 - 0.2 * Math.max(facing, 0)) - bend * 0.08 * Math.max(-facing, 0)) *
        (1 - 0.14 * Math.abs(Math.sin(fo + alpha)));  // opgezwaaide kaart vangt minder licht
      light[v * 2 + 1] = bend * fadeScale * 0.62 * smooth(0.35, -0.9, facing);
    }
    geo.attributes.position.needsUpdate = true;
    geo.attributes.aLight.needsUpdate = true;
    geo.computeBoundingSphere(); // nodig voor raycasting (hover/klik)
  }

  const _mBasis = new THREE.Matrix4(), _mRot = new THREE.Matrix4(), _mRotX = new THREE.Matrix4();

  /** Buis herberekenen — alleen nodig als de kromming of de omtrek verandert. */
  function updateRail(bend) {
    if (Math.abs(bend - rail.lastBend) < 1e-5 && rail.lastL === L) return;
    rail.lastBend = bend; rail.lastL = L;
    const pos = rail.mesh.geometry.attributes.position.array;
    const nor = rail.mesh.geometry.attributes.normal.array;
    const { SEG, RAD } = rail;
    const r = CFG.railRadius;
    let k = 0;
    for (let i = 0; i <= SEG; i++) {
      const p = bendPoint((i / SEG - 0.5) * L, bend);
      const cx = p.x - p.nx * CARD_OFF, cz = p.z - p.nz * CARD_OFF;
      for (let j = 0; j <= RAD; j++) {
        const phi = (j / RAD) * Math.PI * 2;
        const nOut = Math.cos(phi), nUp = Math.sin(phi);
        const nx = p.nx * nOut, ny = nUp, nz = p.nz * nOut;
        pos[k] = cx + nx * r; pos[k + 1] = CFG.railHeight + ny * r; pos[k + 2] = cz + nz * r;
        nor[k] = nx; nor[k + 1] = ny; nor[k + 2] = nz;
        k += 3;
      }
    }
    rail.mesh.geometry.attributes.position.needsUpdate = true;
    rail.mesh.geometry.attributes.normal.needsUpdate = true;
    rail.mesh.geometry.computeBoundingSphere();
  }

  /* ------------------------------------------------------------------------
     7. SCROLL-PHYSICS
     ------------------------------------------------------------------------ */
  const scroll = {
    pos: 0,          // huidige positie (booglengte, niet gewrapt)
    vel: 0,          // eenheden per seconde
    target: null,    // als gezet: veer naar deze positie (snappen / goTo)
    dragging: false,
    lastWheel: 0,
  };

  /* ---- Vrije rotatie van de ring (alle richtingen) ----
     Slepen draait de ring als een trackball. Het deel van de beweging dat rond de
     eigen as van de ring gaat wordt 'scroll' (zodat nummers, strip en snappen
     blijven kloppen); de rest kantelt/tuimelt de hele ring, onbeperkt rond. */
  const orient = {
    q: new THREE.Quaternion(),     // huidige stand van de ring
    vel: new THREE.Vector3(),      // hoeksnelheid (as × rad/s, wereldruimte)
    reset: null,                   // { from, tween } tijdens terugdraaien
  };
  const _axis = new THREE.Vector3(), _ringAxis = new THREE.Vector3();
  const _camRight = new THREE.Vector3(), _camUp = new THREE.Vector3();
  const _dq = new THREE.Quaternion(), _qIdentity = new THREE.Quaternion(), _qNext = new THREE.Quaternion();
  const _err = new THREE.Vector3();

  /** Draai de ring met een rotatievector (as × hoek). Spin rond de eigen as → scroll. */
  function rotateRing(vec) {
    _ringAxis.set(0, 1, 0).applyQuaternion(orient.q);
    const spin = vec.dot(_ringAxis);
    scroll.pos -= spin * R;                       // spin wordt booglengte
    _axis.copy(vec).addScaledVector(_ringAxis, -spin);
    const angle = _axis.length();
    if (angle > 1e-6) {
      _axis.multiplyScalar(1 / angle);
      _dq.setFromAxisAngle(_axis, angle);
      _qNext.copy(orient.q).premultiply(_dq).normalize();
      const now = tiltAngle(orient.q), next = tiltAngle(_qNext);
      const max = CFG.maxTilt * DEG;
      if (next > now) {
        // Elastiek: hoe dichter bij de grens, hoe zwaarder het slepen; nooit voorbij de grens
        const resist = Math.pow(clamp(1 - now / max, 0, 1), 1.6);
        if (resist <= 0.001) return spin;
        _dq.setFromAxisAngle(_axis, angle * resist);
        _qNext.copy(orient.q).premultiply(_dq).normalize();
        if (tiltAngle(_qNext) > max) return spin;
      }
      orient.q.copy(_qNext);
    }
    return spin;
  }

  /** Hoek (radialen) tussen de huidige stand van de ring en rechtop. */
  function tiltAngle(q) {
    return 2 * Math.acos(Math.min(1, Math.abs(q.w)));
  }

  /** Zet een sleepbeweging (pixels) om naar een rotatievector rond de schermassen. */
  function dragToRotation(dx, dy, out) {
    _camRight.setFromMatrixColumn(camera.matrixWorld, 0);
    _camUp.setFromMatrixColumn(camera.matrixWorld, 1);
    const k = (worldPerPixel() / Math.max(R, 0.1)) * 1.15 * CFG.rotateSpeed;
    return out.set(0, 0, 0).addScaledVector(_camUp, dx * k).addScaledVector(_camRight, dy * k);
  }

  function resetOrientation() {
    orient.reset = { from: orient.q.clone(), tween: new Tween(0) };
    orient.reset.tween.go(1, 0.9, easeInOutCubic);
    orient.vel.set(0, 0, 0);
  }

  const _rv = new THREE.Vector3();
  function updateOrientation(dt) {
    if (scroll.dragging) return;
    if (orient.reset) {
      const t = orient.reset.tween.update(dt);
      orient.q.copy(orient.reset.from).slerp(_qIdentity, t);
      if (orient.reset.tween.done) { orient.q.identity(); orient.reset = null; }
      return;
    }
    // Na loslaten veert de ring altijd terug naar rechtop (kritisch gedempte veer:
    // vloeiend, zonder door te schieten). De 'fout' is de rotatievector van de huidige stand.
    if (orient.q.w < 0) orient.q.set(-orient.q.x, -orient.q.y, -orient.q.z, -orient.q.w);
    const angle = tiltAngle(orient.q);
    if (angle < 1e-5 && orient.vel.lengthSq() < 1e-8) { orient.q.identity(); orient.vel.set(0, 0, 0); return; }
    const s = Math.sqrt(Math.max(1e-12, 1 - orient.q.w * orient.q.w));
    _err.set(orient.q.x / s, orient.q.y / s, orient.q.z / s).multiplyScalar(angle);
    const k = CFG.returnSpring, c = 2 * Math.sqrt(k);
    orient.vel.addScaledVector(_err, -k * dt).multiplyScalar(Math.max(0, 1 - c * dt));
    _rv.copy(orient.vel).multiplyScalar(dt);
    const step = _rv.length();
    if (step > 1e-8) {
      _dq.setFromAxisAngle(_rv.multiplyScalar(1 / step), step);
      orient.q.premultiply(_dq).normalize();
    }
  }

  /* ---- Wasrek-zwaai ----
     De echte draaisnelheid wordt gemeten uit de positieverandering per frame
     (werkt voor slepen, wiel, snappen én intro). Elke kaart heeft een eigen,
     licht verschillende veer, zodat ze niet allemaal synchroon deinen. */
  let lastPos = null, swingVel = 0;
  function updateSwing(dt) {
    if (lastPos === null) lastPos = scroll.pos;
    const raw = clamp((scroll.pos - lastPos) / Math.max(dt, 1e-3), -40, 40);
    lastPos = scroll.pos;
    swingVel = lerp(swingVel, raw, 1 - Math.exp(-dt * 14));
    const speed = Math.abs(swingVel);
    // Zachte verzadiging: ook bij gewoon scrollen al goed zichtbaar, nooit verder dan swingMax
    const targetO = CFG.swingMax * (1 - Math.exp(-speed * CFG.swingOut));
    const targetT = CFG.swingLagMax * Math.tanh(swingVel * CFG.swingLag);
    for (const card of cards) {
      const s = card.swing;
      const damp = 2 * CFG.swingDamping * Math.sqrt(s.k);
      s.ov += ((targetO - s.o) * s.k - s.ov * damp) * dt;
      s.o += s.ov * dt;
      s.tv += ((targetT - s.t) * s.k - s.tv * damp) * dt;
      s.t += s.tv * dt;
      // Harde grens: nooit verder dan swingMax (ook niet bij het nadeinen)
      if (s.o > CFG.swingMax) { s.o = CFG.swingMax; s.ov = Math.min(s.ov, 0); }
      if (s.o < -CFG.swingMax * 0.5) { s.o = -CFG.swingMax * 0.5; s.ov = Math.max(s.ov, 0); }
      const lagMax = CFG.swingLagMax * 1.1;
      if (Math.abs(s.t) > lagMax) { s.t = Math.sign(s.t) * lagMax; s.tv = 0; }
    }
  }

  function currentIndex() {
    let best = 0, bestD = Infinity;
    cards.forEach((c, i) => {
      const d = Math.abs(wrap(c.s - scroll.pos, L));
      if (d < bestD) { bestD = d; best = i; }
    });
    return best;
  }

  function goTo(i) {
    if (isStrip()) { stripView.goTo(i); return; }
    const n = cards.length;
    i = ((i % n) + n) % n;
    const from = scroll.target !== null ? scroll.target : scroll.pos;
    scroll.target = from + wrap(cards[i].s - from, L);
    intro.scrolling = false;
  }

  function step(delta) {
    if (isStrip()) { stripView.step(delta); return; }
    const from = scroll.target !== null ? scroll.target : scroll.pos;
    let idx = 0, bestD = Infinity;
    cards.forEach((c, i) => { const d = Math.abs(wrap(c.s - from, L)); if (d < bestD) { bestD = d; idx = i; } });
    goTo(idx + delta);
  }

  function updateScroll(dt, now) {
    if (scroll.dragging) return;
    if (scroll.target !== null) {
      // Kritisch gedempte veer → vloeiend, zonder doorschieten
      const k = CFG.spring;
      const c = 2 * Math.sqrt(k);
      const a = (scroll.target - scroll.pos) * k - scroll.vel * c;
      scroll.vel += a * dt;
      scroll.pos += scroll.vel * dt;
      if (Math.abs(scroll.target - scroll.pos) < 1e-4 && Math.abs(scroll.vel) < 1e-3) {
        scroll.pos = scroll.target; scroll.vel = 0;
      }
    } else {
      // Inertie: snelheid bolt exponentieel uit
      scroll.pos += scroll.vel * dt;
      scroll.vel *= Math.exp(-CFG.friction * dt);
      // Bijna stil en geen wiel-input meer → zacht naar dichtstbijzijnde kaart
      if (Math.abs(scroll.vel) < 0.6 && now - scroll.lastWheel > 140) {
        const i = currentIndex();
        scroll.target = scroll.pos + wrap(cards[i].s - scroll.pos, L);
      }
    }
  }

  /* ------------------------------------------------------------------------
     8. CAMERA-RIG
     ------------------------------------------------------------------------ */
  const levelT = new Tween(0);         // 0 = ring view, 1 = level view
  const homeT = new Tween(0);          // 1 = rek in de onderste helft (homepagina), 0 = normaal
  const intro = { t: new Tween(reducedMotion ? 0 : 1), scrolling: !reducedMotion };
  let isLevel = false;
  let viewW = 1, viewH = 1;
  let fadeScale = 1;

  const _ringPos = new THREE.Vector3(), _ringTarget = new THREE.Vector3();
  const _levelPos = new THREE.Vector3(), _levelTarget = new THREE.Vector3();
  const _tmp = new THREE.Vector3();

  function updateCamera() {
    const aspect = viewW / viewH;
    const tanH = Math.tan((CFG.fov * DEG) / 2);
    const topY = CFG.railHeight + HOOK_R + 0.02;      // hoogste punt: haak boven de buis
    const totalH = maxH + topY;
    const yMid = topY - totalH * 0.52;

    // Ring view: ring vult ±78% van de breedte (desktop), de voorste kaart maximaal
    // de helft van de hoogte (sterk perspectief, zoals in de video)
    // Op smalle (staande) schermen mag de ring breder dan het scherm zijn
    const fill = clamp(1.6 - 0.82 * aspect, 0.78, 1.25);
    const fitW = R / (fill * tanH * aspect);
    const fitH = R + totalH / (1.0 * tanH);
    const ringDist = Math.max(fitW, fitH, R * 1.8);
    // Ingezoomde afstand (CFG.ringZoom) als de ring rechtop staat; bij kantelen/intro terug naar de ruime afstand
    const zoomDist = Math.max(fitW, R + totalH / (CFG.ringZoom * tanH), R * 1.8);
    const ie = easeInOutQuart(intro.t.value);
    const elevDeg = lerp(CFG.ringElevation, CFG.introElevation, ie);
    const elev = elevDeg * DEG;
    // Hoe ver de ring uit zijn rustpositie gedraaid is (0 = rechtop)
    const e = levelT.value;
    const turned = (1 - e) * 2 * Math.acos(Math.min(1, Math.abs(orient.q.w)));
    // Hoe verder gedraaid, hoe meer de camera op het midden van de ring richt
    const toCenter = Math.max(ie, smooth(0.15, 0.9, turned));
    // Bij sterk kantelen vervaagt de achterkant minder (anders wordt alles bleek)
    fadeScale = 1 - 0.8 * Math.max(smooth(15, 60, elevDeg), smooth(0.25, 1.1, turned));
    const dist = lerp(zoomDist, ringDist * 1.18, toCenter);
    const center = _tmp.set(0, yMid, -R);
    _ringPos.set(0, center.y + Math.sin(elev) * dist, center.z + Math.cos(elev) * dist);
    _ringTarget.set(0, yMid - lerp(0.06, 0, toCenter), lerp(-R * 0.62, -R, toCenter));

    // Level view: rechte rij, ±4 kaarten zichtbaar op desktop
    const visibleW = clamp(aspect * 2.2, 2.0, 4.6);
    const lw = visibleW / 2 / (tanH * aspect);
    const hm = easeInOutCubic(homeT.value);
    const lh = (totalH + 0.24) / (2 * tanH * lerp(0.74, CFG.homeRailFill, hm));
    const levelDist = Math.max(lw, lh);
    // Homepagina: rek in de onderste helft (camera iets hoger → inhoud zakt)
    const ly = topY - totalH / 2 + 0.02 + hm * (CFG.homeRailCenter - 0.5) * 2 * levelDist * tanH;
    _levelPos.set(0, ly, levelDist);
    _levelTarget.set(0, ly, 0);

    camera.position.lerpVectors(_ringPos, _levelPos, e);
    const target = _ringTarget.lerp(_levelTarget, e);
    camera.lookAt(target);
    camera.updateMatrixWorld();

    // Ring rond zijn middelpunt draaien (in level view altijd recht)
    ringPivot.position.set(0, yMid, -R);
    ringInner.position.set(0, -yMid, R);
    ringPivot.quaternion.copy(_qIdentity).slerp(orient.q, 1 - e);
    ringPivot.updateMatrixWorld(true);
    _invInner.copy(ringInner.matrixWorld).invert();
    _camLocal.copy(camera.position).applyMatrix4(_invInner);

    // Schaduw onder de ring
    floor.mesh.position.set(0, -maxH - 0.22, -R);
    floor.mesh.scale.set(R * 2.8, R * 2.4, 1);
    floor.material.opacity = (1 - e) * (1 - ie) * (1 - smooth(0.1, 0.6, turned)) * 0.16;
  }

  function setLevel(on) {
    isLevel = on;
    levelT.go(on ? 1 : 0, reducedMotion ? 0.01 : CFG.levelDuration, easeInOutCubic);
    ui.btnLevel.textContent = on ? T('Ring view') : T('Level view');
    ui.btnLevel.setAttribute('aria-pressed', String(on));
  }

  /* ------------------------------------------------------------------------
     9. HUD — nummers boven de buis, teller
     ------------------------------------------------------------------------ */
  const ui = {
    labels: $('ringLabels'),
    counter: $('counter'), title: $('currentTitle'),
    btnLevel: $('btnLevel'), btnBack: $('btnBack'),
    btnIndex: $('btnIndex'), btnAbout: $('btnAbout'),
    detail: $('detail'), frame: null,
    indexPanel: $('indexPanel'), aboutPanel: $('aboutPanel'),
  };

  $('logo').textContent = SITE.name || 'STUDIO';

  // Achtergrondfoto uit projects.js
  const BG = SITE.background && SITE.background.image ? SITE.background : null;
  if (BG) {
    const root = document.documentElement;
    root.classList.add('has-bg-image');
    document.body.style.setProperty('--bg-image', `url("${BG.image}")`);
    if (BG.position) document.body.style.setProperty('--bg-position', BG.position);
  }
  document.title = (SITE.name || 'Studio') + ' — Portfolio';

  allCards.forEach((card) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ring-label';
    b.addEventListener('click', () => goTo(card.index));
    b.style.display = 'none';
    ui.labels.appendChild(b);
    card.label = b;
  });


  /* ------------------------------------------------------------------------
     9b. STROOK — alle beelden klein naast elkaar, eindeloos scrollen.
         Hover: beeld wordt groot + tekstkolom ernaast. Klik: detailweergave.
     ------------------------------------------------------------------------ */
  const stripView = (() => {
    const root = $('strip');
    const track = $('stripTrack');
    const cap = $('stripCaption');
    // Grote versie van het gehoverde beeld (schuift van boven naar beneden open)
    const preview = $('stripPreview');
    const previewImg = $('stripPreviewImg');
    const previewLabel = $('stripPreviewLabel');
    let list = [];                        // kaarten van de actieve tab
    let lefts = [], widths = [];          // positie/breedte per beeld binnen één set
    let setW = 1, copies = 3, els = [];
    let pos = 0, vel = 0, target = null;  // scrollpositie (px) + snelheid
    let active = false;
    let hoverIdx = -1, hoverEl = null;
    const ptr = { x: -1, y: -1, inside: false, down: false, dragging: false, startX: 0, lastX: 0, lastT: 0 };
    let justDragged = false;
    // Touch (gsm/tablet): geen hover → het middelste beeld wordt groot getoond zodra de strook stilstaat.
    const hoverNone = window.matchMedia('(hover: none)');
    let lastPointer = hoverNone.matches ? 'touch' : 'mouse';
    const touchMode = () => lastPointer === 'touch';
    let settled = true;   // na het swipen één keer op het dichtste beeld vastklikken

    const css = (name, fallback) => parseFloat(getComputedStyle(root).getPropertyValue(name)) || fallback;
    const itemH = () => css('--strip-h', 120);
    const previewH = () => css('--strip-preview-h', 0.62) * root.clientHeight; // hoogte grote versie
    /** Verticaal midden van de strook (op de homepagina staat ze in de bovenste helft). */
    const midY = () => { const r = root.getBoundingClientRect(); return r.top + r.height / 2; };

    function thumbSrc(card) {
      return card.sources ? coverUrl(card.cover) : card.placeholder.toDataURL('image/jpeg', 0.7);
    }

    function build(cardsList) {
      list = cardsList;
      const h = itemH();
      const GAP = css('--strip-gap', 110);   // ruimte tussen de beelden (instelbaar in style.css)
      widths = list.map((c) => Math.round(h * c.aspect));
      lefts = [];
      let x = 0;
      widths.forEach((w) => { lefts.push(x); x += w + GAP; });
      setW = Math.max(1, x);
      copies = Math.max(3, Math.ceil(window.innerWidth / setW) + 2);
      track.innerHTML = '';
      els = [];
      for (let k = 0; k < copies; k++) {
        list.forEach((card, i) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'strip__item';
          b.style.width = widths[i] + 'px';
          b.setAttribute('aria-label', `${pad2(i + 1)} — ${pt(card.project, 'title')}`);
          if (k !== 1) b.tabIndex = -1;    // alleen de middelste set is bereikbaar met Tab
          b.innerHTML = `<img src="${thumbSrc(card)}" alt="" draggable="false">`;
          b.addEventListener('click', (ev) => {
            ev.stopPropagation();
            if (justDragged) return;
            // Touch: eerste tik op een beeld dat niet in het midden staat → ernaartoe schuiven; tik op het grote beeld → openen
            if (inHome()) { goPage(STRIP_CAT, i); return; }   // homepagina → naar het overzicht
            if (touchMode() && !(hoverEl && hoverEl.el === b)) { goTo(i); settled = true; return; }
            openDetail(i, list);
          });
          b.addEventListener('focus', () => { if (k === 1) goTo(i); });
          track.appendChild(b);
          els.push({ el: b, i, k });
        });
      }
      pos = lefts[0] + widths[0] / 2 - window.innerWidth / 2; // project 01 in het midden
      vel = 0; target = null;
      setHover(-1);
      place();
    }

    function offset() {
      return setW + (((pos % setW) + setW) % setW);
    }
    function place() {
      track.style.transform = `translate3d(${(-offset()).toFixed(2)}px, 0, 0)`;
    }

    /** Welk beeld (en welke kopie) ligt onder de muis? Rekent met de basisposities. */
    function itemAt(x, y) {
      const h = itemH();
      const cy = midY();
      const off = offset();
      for (const e of els) {
        const left = e.k * setW + lefts[e.i] - off;
        const w = widths[e.i];
        const cx = left + w / 2;
        if (Math.abs(x - cx) <= w / 2 + 2 && Math.abs(y - cy) <= h / 2 + 2) return e;
      }
      // Tussen twee beelden in (op dezelfde rij): het vorige beeld blijft actief → geen geflikker
      if (hoverEl && Math.abs(y - cy) <= h / 2 + 24) return hoverEl;
      return null;
    }

    function setHover(e) {
      const next = e && e !== -1 ? e : null;
      if (next === hoverEl) return;
      if (hoverEl) hoverEl.el.classList.remove('is-hover');
      hoverEl = next;
      hoverIdx = next ? next.i : -1;
      root.classList.toggle('has-hover', !!next);
      if (next) {
        next.el.classList.add('is-hover');
        fillCaption(list[next.i], next.i);
        cap.classList.add('is-visible');
        showPreview(list[next.i], next.i);
      } else {
        cap.classList.remove('is-visible');
        preview.classList.remove('is-revealed');
      }
    }

    /** Grote versie tonen: opnieuw 'openschuiven' bij elk nieuw beeld. */
    function showPreview(card, i) {
      const src = card.sources ? card.cover : card.placeholder.toDataURL('image/jpeg', 0.85);
      const H = previewH();
      let w = H * card.aspect, h = H;
      const maxW = window.innerWidth * (window.innerWidth < 820 ? 0.86 : 0.62);
      if (w > maxW) { w = maxW; h = w / card.aspect; }
      previewImg.style.width = `${Math.round(w)}px`;
      previewImg.style.height = `${Math.round(h)}px`;
      previewLabel.textContent = pt(card.project, 'title');
      preview.classList.remove('is-revealed');
      void preview.offsetWidth;                  // reflow → animatie start opnieuw
      previewImg.src = src;
      preview.classList.add('is-revealed');
      placePreview();
    }

    /** Grote versie centreren op het gehoverde beeld (blijft binnen het scherm). */
    function placePreview() {
      if (!hoverEl) return;
      const off = offset();
      const w = widths[hoverEl.i];
      const cx = hoverEl.k * setW + lefts[hoverEl.i] - off + w / 2;
      const pw = previewImg.offsetWidth, ph = previewImg.offsetHeight;
      const x = clamp(cx - pw / 2, 16, window.innerWidth - pw - 16);
      const y = root.clientHeight / 2 - ph / 2;
      preview.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    }

    function fillCaption(card, i) {
      const p = card.project;
      const meta = [pt(p, 'client'), pt(p, 'type'), p.year].filter(Boolean).join(' · ');
      cap.innerHTML =
        `<h3 class="cap__title">${pt(p, 'title')}</h3>` +
        (p.description ? `<p class="cap__text">${pt(p, 'description')}</p>` : '') +
        (meta ? `<p class="cap__meta">${meta}</p>` : '') +
        (p.role ? `<p class="cap__meta">${pt(p, 'role')}</p>` : '');
    }

    /** Tekstkolom naast het vergrote beeld zetten (rechts, of links als er geen plaats is). */
    function placeCaption() {
      if (!hoverEl) return;
      const off = offset();
      const w = widths[hoverEl.i], h = itemH(), z = 1;
      const cx = hoverEl.k * setW + lefts[hoverEl.i] - off + w / 2;
      const cy = midY();
      const capW = cap.offsetWidth || 200;
      let x = cx + (w * z) / 2 + 18;
      if (x + capW > window.innerWidth - 16) x = cx - (w * z) / 2 - 18 - capW;
      const y = cy - (h * z) / 2;
      cap.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    }

    function update(dt) {
      if (!active) return;
      if (!ptr.dragging) {
        if (target !== null) {
          const k = 60, c = 2 * Math.sqrt(k);
          vel += ((target - pos) * k - vel * c) * dt;
          pos += vel * dt;
          if (Math.abs(target - pos) < 0.3 && Math.abs(vel) < 2) { pos = target; vel = 0; target = null; }
        } else {
          pos += vel * dt;
          vel *= Math.exp(-3.2 * dt);
          if (Math.abs(vel) < 1) vel = 0;
        }
      }
      place();
      // Hover: niet tijdens slepen, snel scrollen of als de detailweergave open is
      const calm = !ptr.dragging && Math.abs(vel) < 900 && !detail.open && root.classList.contains('is-visible');
      if (touchMode()) {
        // Na het swipen zachtjes op het dichtste beeld laten landen
        if (!ptr.down && target === null && !settled && Math.abs(vel) < 160) { goTo(centerIndex()); settled = true; }
        const still = !ptr.down && Math.abs(vel) < 60 && (target === null || Math.abs(target - pos) < 4);
        setHover(calm && still ? centerEl() : null);
      } else {
        setHover(calm && ptr.inside ? itemAt(ptr.x, ptr.y) : null);
      }
      placeCaption();
      placePreview();
      // Teller linksonder: beeld onder de muis, anders het middelste beeld
      const cur = hoverIdx >= 0 ? hoverIdx : centerIndex();
      if (isStrip() && cur !== lastIndex) {   // alleen op de overzichtspagina zelf (niet op home of de ring)
        lastIndex = cur;
        ui.counter.textContent = `${pad2(cur + 1)} / ${pad2(list.length)}`;
        ui.title.textContent = pt(list[cur].project, 'title');
      }
    }

    /** Het beeld (welke kopie ook) dat het dichtst bij het midden van het scherm staat. */
    function centerEl() {
      const off = offset(), mid = window.innerWidth / 2;
      let best = null, bestD = Infinity;
      for (const e of els) {
        const d = Math.abs(e.k * setW + lefts[e.i] - off + widths[e.i] / 2 - mid);
        if (d < bestD) { bestD = d; best = e; }
      }
      return best;
    }

    function centerIndex() {
      const mid = (((pos + window.innerWidth / 2) % setW) + setW) % setW;
      let best = 0, bestD = Infinity;
      lefts.forEach((l, i) => {
        const d = Math.abs(l + widths[i] / 2 - mid);
        const dd = Math.min(d, setW - d);
        if (dd < bestD) { bestD = dd; best = i; }
      });
      return best;
    }

    function goTo(i) {
      const want = lefts[i] + widths[i] / 2 - window.innerWidth / 2;
      // kortste weg (de strook is eindeloos)
      const from = target !== null ? target : pos;
      const d = ((((want - from) % setW) + setW * 1.5) % setW) - setW / 2;
      target = from + d;
    }
    function step(delta) {
      const i = centerIndex();
      goTo((i + delta + list.length) % list.length);
    }
    function wheel(delta) {
      target = null;
      settled = false;
      vel = clamp(vel + delta * 9, -6000, 6000);
    }

    function show() {
      active = true;
      lastIndex = -1;
      // Beelden vallen één voor één in (kleine vertraging per beeld)
      els.forEach((e) => { e.el.style.transitionDelay = `${(e.i % 12) * 0.035}s`; });
      requestAnimationFrame(() => {
        root.classList.add('is-visible');
        root.setAttribute('aria-hidden', 'false');
        setTimeout(() => els.forEach((e) => { e.el.style.transitionDelay = ''; }), 900);
      });
    }
    function hide() {
      setHover(null);
      root.classList.remove('is-visible');
      root.setAttribute('aria-hidden', 'true');
      setTimeout(() => { if (!root.classList.contains('is-visible')) active = false; }, 450);
    }

    /** Schermrechthoek van beeld i (de zichtbare kopie die het dichtst bij het midden ligt). */
    function rectOf(i) {
      // Vanuit de grote versie openen als die zichtbaar is (mooiere overgang)
      if (hoverEl && hoverEl.i === i && preview.classList.contains('is-revealed')) {
        return previewImg.getBoundingClientRect();
      }
      let best = null, bestD = Infinity;
      els.forEach((e) => {
        if (e.i !== i) return;
        const r = e.el.getBoundingClientRect();
        const d = Math.abs(r.left + r.width / 2 - window.innerWidth / 2);
        if (d < bestD) { bestD = d; best = r; }
      });
      return best || { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 1, height: 1 };
    }

    // Muis / touch: slepen = scrollen, met inertie
    root.addEventListener('pointerdown', (e) => {
      ptr.down = true; ptr.dragging = false;
      lastPointer = e.pointerType === 'touch' ? 'touch' : 'mouse';
      ptr.startX = ptr.lastX = e.clientX; ptr.lastT = performance.now();
      target = null;
    });
    root.addEventListener('pointermove', (e) => {
      ptr.x = e.clientX; ptr.y = e.clientY;
      ptr.inside = e.pointerType === 'mouse' || e.pointerType === 'pen'; // geen hover-effect op touch
      if (!ptr.down) return;
      if (!ptr.dragging && Math.abs(e.clientX - ptr.startX) > 6) {
        ptr.dragging = true;
        settled = false;
        root.setPointerCapture(e.pointerId);
        root.classList.add('is-dragging');
      }
      if (ptr.dragging) {
        const now = performance.now();
        const dx = e.clientX - ptr.lastX;
        const dt = Math.max((now - ptr.lastT) / 1000, 1 / 240);
        pos -= dx;
        vel = lerp(vel, -dx / dt, 0.35);
        ptr.lastX = e.clientX; ptr.lastT = now;
      }
    });
    const end = () => {
      if (ptr.dragging) {
        justDragged = true;
        setTimeout(() => { justDragged = false; }, 0);
        if (performance.now() - ptr.lastT > 90) vel = 0;
      }
      ptr.down = false; ptr.dragging = false;
      root.classList.remove('is-dragging');
    };
    root.addEventListener('pointerup', end);
    root.addEventListener('pointercancel', end);
    root.addEventListener('pointerleave', () => { ptr.inside = false; });
    // Tik/klik op de grote versie (die zelf niet klikbaar is) → dat project openen. Op gsm tik je meestal daarop.
    root.addEventListener('click', (e) => {
      if (justDragged || !hoverEl || !preview.classList.contains('is-revealed')) return;
      const r = previewImg.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
      if (inHome()) { goPage(STRIP_CAT, hoverEl.i); return; }
      openDetail(hoverEl.i, list);
    });

    window.addEventListener('resize', () => { if (list.length && (isStrip() || inHome())) build(list); });

    return { build, show, hide, update, goTo, step, wheel, rectOf, centerIndex, getList: () => list };
  })();

  /* ---- Tabs: wisselen tussen categorieën ----
     Uit: de kaarten vallen van de buis en vervagen terwijl de ring doordraait.
     In:  de nieuwe kaarten hangen zich van bovenaf aan de buis en zwaaien na. */
  const tabsEl = $('tabs');
  let activeCat = null;
  /** Weergave van een tab: 'ring' (3D-rek) of 'strip' (rij kleine beelden). Instelbaar in projects.js. */
  const layoutOf = (id) => ((CATS.find((c) => c.id === id) || {}).layout || 'ring');
  const isStrip = () => layoutOf(activeCat) === 'strip';
  const tabSwitch = { phase: null, t: 0, next: null };

  function setActiveCards(id) {
    activeCat = id;
    const strip = layoutOf(id) === 'strip';
    allCards.forEach((c) => {
      const on = (!id || c.category === id) && !strip;
      c.mesh.visible = c.hanger.visible = on;
      c.label.style.display = on ? '' : 'none';
    });
    document.body.classList.toggle('is-strip', strip);
    applyCategoryBackground(id);
    cards = allCards.filter((c) => !id || c.category === id);
    cards.forEach((c, i) => {
      c.index = i;
      c.mesh.userData.index = i;
      c.label.textContent = pad2(i + 1);
      c.label.setAttribute('aria-label', `${pad2(i + 1)}: ${pt(c.project, 'title')}`);
    });
    lastIndex = -1;
    indexBuilt = false;
    if (hovered && !cards.includes(hovered)) hovered = null;
    if (strip) stripView.build(cards);
    [...tabsEl.children].forEach((b) => b.setAttribute('aria-selected', String(b.dataset.cat === String(id))));
  }

  function setCardAlpha(c, a) {
    const t = a < 0.999;
    c.appear.alpha = a;
    c.material.uniforms.uAlpha.value = a;
    c.material.transparent = t;
    c.hanger.material.transparent = t;
    c.hanger.material.opacity = a;
  }

  function switchCategory(id, instant) {
    if (id === activeCat) return;
    if (detail.open) closeDetail();
    closePanels();
    try { history.replaceState(null, '', '#' + id); } catch (e) { /* bv. file:// in Safari */ }
    const fromStrip = isStrip();
    if (instant || reducedMotion || !cards.length) {
      if (fromStrip) stripView.hide();
      setActiveCards(id);
      cards.forEach((c) => { setCardAlpha(c, 1); c.appear.drop = 0; });
      if (layoutOf(id) === 'strip') stripView.show();
      else relayout(false);
      return;
    }
    [...tabsEl.children].forEach((b) => b.setAttribute('aria-selected', String(b.dataset.cat === String(id))));
    tabSwitch.t = 0;
    tabSwitch.next = id;
    if (fromStrip) {
      // Strook vervaagt eerst, daarna komt de nieuwe weergave
      stripView.hide();
      tabSwitch.phase = 'stripOut';
    } else {
      tabSwitch.phase = 'out';
      scroll.target = null;
      scroll.vel = Math.max(scroll.vel, 7);   // ring draait door → kaarten zwaaien uit
    }
  }

  /** Na het uitfaden: nieuwe tab actief maken en laten binnenkomen. */
  function enterNextCategory() {
    setActiveCards(tabSwitch.next);
    if (isStrip()) {
      stripView.show();
      tabSwitch.phase = null;
      return;
    }
    relayout(false);
    cards.forEach((c) => {
      setCardAlpha(c, 0);
      c.appear.drop = 0.22;
      c.swing.ov += 1.5 + Math.random() * 1.5;          // een duwtje → nazwaaien
    });
    // Binnenkomen met een stukje draai, eindigen op project 01
    scroll.pos = cards[0].s - L * 0.18;
    scroll.vel = 0;
    scroll.target = cards[0].s;
    lastPos = null;
    tabSwitch.phase = 'in';
    tabSwitch.t = 0;
  }

  function updateTabSwitch(dt) {
    if (!tabSwitch.phase) return;
    if (tabSwitch.phase === 'stripOut') {
      tabSwitch.t = Math.min(1, tabSwitch.t + dt / 0.4);
      if (tabSwitch.t >= 1) enterNextCategory();
    } else if (tabSwitch.phase === 'out') {
      tabSwitch.t = Math.min(1, tabSwitch.t + dt / 0.45);
      const e = tabSwitch.t * tabSwitch.t;                  // versnellend vallen
      cards.forEach((c) => { setCardAlpha(c, 1 - e); c.appear.drop = -0.35 * e; });
      if (tabSwitch.t >= 1) {
        cards.forEach((c) => { setCardAlpha(c, 1); c.appear.drop = 0; });
        enterNextCategory();
      }
    } else {
      tabSwitch.t = Math.min(1, tabSwitch.t + dt / 0.9);
      const n = cards.length;
      cards.forEach((c, i) => {
        // Kaarten hangen zich één voor één op (licht verschoven in de tijd)
        const local = clamp((tabSwitch.t - (i / n) * 0.35) / 0.65, 0, 1);
        const e = easeOutBack(local);
        setCardAlpha(c, clamp(local * 1.6, 0, 1));
        c.appear.drop = 0.22 * (1 - e);
      });
      if (tabSwitch.t >= 1) {
        cards.forEach((c) => { setCardAlpha(c, 1); c.appear.drop = 0; });
        tabSwitch.phase = null;
      }
    }
  }

  function buildTabs() {
    tabsEl.innerHTML = '';
    if (CATS.length < 2) { tabsEl.style.display = 'none'; return; }
    CATS.forEach((cat) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn tab';
      b.setAttribute('role', 'tab');
      b.dataset.cat = String(cat.id);
      b.textContent = T(cat.label);
      b.addEventListener('click', () => switchCategory(cat.id));
      tabsEl.appendChild(b);
    });
  }

  const _proj = new THREE.Vector3();
  function toScreen(x, y, z) {
    _proj.set(x, y, z).applyMatrix4(ringInner.matrixWorld).project(camera);
    return { x: (_proj.x * 0.5 + 0.5) * viewW, y: (-_proj.y * 0.5 + 0.5) * viewH, behind: _proj.z > 1 };
  }

  let lastIndex = -1;
  function updateHud(bend) {
    const cur = currentIndex();
    cards.forEach((card, i) => {
      const u = card.offset - card.w / 2;
      const p = bendPoint(u, bend);
      const lx = p.x - p.nx * CARD_OFF, lz = p.z - p.nz * CARD_OFF;
      const s = toScreen(lx, stripY + CFG.labelLift, lz);
      const f = facingCamera(lx, stripY, lz, p.nx, p.nz);
      const vis = s.behind ? 0 : smooth(0.35, 0.75, f);
      card.label.style.transform = `translate3d(${s.x.toFixed(1)}px, ${(s.y - 7).toFixed(1)}px, 0)`;
      card.label.style.opacity = vis.toFixed(3);
      card.label.style.pointerEvents = vis > 0.3 ? 'auto' : 'none';
      card.label.classList.toggle('is-active', i === cur);
    });

    if (cur !== lastIndex) {
      lastIndex = cur;
      ui.counter.textContent = `${pad2(cur + 1)} / ${pad2(cards.length)}`;
      ui.title.textContent = pt(cards[cur].project, 'title');
    }
  }

  /* ------------------------------------------------------------------------
     10. DETAIL-OVERLAY
     ------------------------------------------------------------------------ */
  const detail = { open: false, index: 0, image: 0, closing: null, list: [] };
  /** Komt het geopende project uit de strook (Graphic design)? */
  const detailFromStrip = () => detail.list !== cards || isStrip();

  /** Alle afbeeldingen van een project (eigen foto's of placeholders). */
  function imagesFor(card) {
    if (card.sources) {
      return card.sources.map((src) => (isVideo(src)
        ? { src, video: true, poster: posterFor(src), aspect: null }
        : { src, aspect: null }));
    }
    if (!card.placeholderUrls.length) {
      const aspects = [card.aspect, 0.78, 1.38, 0.7];
      card.placeholderUrls = aspects.map((a, j) => ({
        src: (j === 0 ? card.placeholder : makePlaceholder(card.uid, j, a)).toDataURL('image/jpeg', 0.88),
        aspect: a,
      }));
    }
    return card.placeholderUrls;
  }

  /** Schermrechthoek van een kaart (voor de FLIP-animatie). */
  function cardScreenRect(card) {
    const pos = card.mesh.geometry.attributes.position.array;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let v = 0; v < pos.length; v += 3) {
      const s = toScreen(pos[v], pos[v + 1], pos[v + 2]);
      x0 = Math.min(x0, s.x); x1 = Math.max(x1, s.x);
      y0 = Math.min(y0, s.y); y1 = Math.max(y1, s.y);
    }
    return { left: x0, top: y0, width: x1 - x0, height: y1 - y0 };
  }

  /* ---- Detailweergave: alle beelden van een project onder elkaar, scrollen = door het werk ----
     Desktop: staande beelden rechts op volle schermhoogte, liggende beelden over de volle breedte
     (de tekst staat erbovenop en wordt dan wit). Gsm: tekst bovenaan, beelden eronder. */
  const scroller = $('detailScroll');
  const infoHead = $('detailHead');
  const infoDesc = $('detailDesc');
  const isMobile = () => window.innerWidth <= 820;

  function sizeFig(fig, aspect) {
    if (!aspect || !isFinite(aspect)) return;
    fig.dataset.aspect = aspect;
    fig.classList.toggle('is-wide', aspect > 1);
    if (isMobile()) { fig.style.width = ''; fig.style.height = ''; fig.style.aspectRatio = String(aspect); return; }
    fig.style.aspectRatio = '';
    if (aspect > 1) { fig.style.width = '100%'; fig.style.height = `${window.innerHeight}px`; }
    else { fig.style.height = `${window.innerHeight}px`; fig.style.width = `${Math.round(window.innerHeight * aspect)}px`; }
  }

  function buildFigures(card) {
    stopVideo();
    scroller.innerHTML = '';
    imagesFor(card).forEach((item, k) => {
      const fig = document.createElement('figure');
      fig.className = 'detail__fig';
      let media;
      if (item.video) {
        media = document.createElement('video');
        media.muted = true; media.loop = true; media.playsInline = true; media.controls = true; media.autoplay = true;
        media.setAttribute('muted', ''); media.setAttribute('playsinline', '');
        media.preload = 'metadata';
        media.poster = item.poster;
        media.addEventListener('loadedmetadata', () => { sizeFig(fig, media.videoWidth / media.videoHeight); updateTextOnPhoto(); });
        media.src = item.src;
      } else {
        media = document.createElement('img');
        media.alt = `${pt(card.project, 'title')} — ${T('Image').toLowerCase()} ${k + 1}`;
        media.draggable = false;
        media.decoding = 'async';
        if (k > 1) media.loading = 'lazy';
        media.addEventListener('load', () => { sizeFig(fig, media.naturalWidth / media.naturalHeight); updateTextOnPhoto(); });
        media.src = item.src;
      }
      fig.appendChild(media);
      sizeFig(fig, k === 0 ? card.aspect : (item.video ? 1.6 : 0.75));
      scroller.appendChild(fig);
    });
    scroller.scrollTop = 0;
    ui.detail.scrollTop = 0;
    ui.frame = scroller.firstElementChild || scroller;
    updateTextOnPhoto();
  }

  /** Tekst die over een foto valt, wordt wit (met een zachte schaduw). */
  function updateTextOnPhoto() {
    const els = [infoHead, infoDesc, ui.btnBack, $('btnNext')];
    if (isMobile() || !detail.open) { els.forEach((el) => el.classList.remove('on-photo')); return; }
    const figs = [...scroller.children].map((f) => f.getBoundingClientRect());
    els.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (!r.width) { el.classList.remove('on-photo'); return; }
      const hit = figs.some((f) => f.bottom > r.top + r.height * 0.5 && f.top < r.top + r.height * 0.5 && f.right > r.left && f.left < r.right);
      el.classList.toggle('on-photo', hit);
    });
  }
  scroller.addEventListener('scroll', updateTextOnPhoto, { passive: true });

  function scrollDetail(dir) {
    const el = isMobile() ? ui.detail : scroller;
    el.scrollBy({ top: dir * window.innerHeight * 0.9, behavior: reducedMotion ? 'auto' : 'smooth' });
  }

  function animateFrame(fromRect, toRect, duration) {
    const dx = fromRect.left - toRect.left;
    const dy = fromRect.top - toRect.top;
    const sx = fromRect.width / toRect.width;
    const sy = fromRect.height / toRect.height;
    return ui.frame.animate(
      [
        { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` },
        { transform: 'none' },
      ],
      { duration: reducedMotion ? 1 : duration, easing: 'cubic-bezier(0.65, 0, 0.15, 1)', fill: 'both' }
    );
  }

  function stopVideo() {
    scroller.querySelectorAll('video').forEach((v) => v.pause());
  }

  /** Teksten van de detailweergave (ook opnieuw bij taalwissel). */
  function fillDetailText() {
    const i = detail.index;
    const p = detail.list[i].project;
    $('detailNo').textContent = `${T('No')} ${pad2(i + 1)} / ${pad2(detail.list.length)}`;
    $('detailTitle').textContent = pt(p, 'title');
    $('metaClient').textContent = pt(p, 'client') || '—';
    $('metaType').textContent = pt(p, 'type') || '—';
    $('metaYear').textContent = p.year || '—';
    $('metaRole').textContent = pt(p, 'role') || '—';
    $('detailDesc').textContent = pt(p, 'description') || '';
    ui.btnBack.textContent = inHome() ? T('back_home') : (detailFromStrip() ? T('back_overview') : T('back_ring'));
    $('btnNext').textContent = T('next');
  }

  /** Inhoud van de detailweergave vullen voor project i (tekst, kleur, alle beelden). */
  function fillDetail(i) {
    const card = detail.list[i];
    const p = card.project;
    detail.index = i;
    fillDetailText();
    // Achtergrond in de kleur van de outfit (veld `color` in projects.js), met lichte of donkere tekst
    if (p.color) {
      const c = new THREE.Color(p.color);
      const lum = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
      document.documentElement.style.setProperty('--detail-bg', p.color);
      document.documentElement.classList.toggle('detail-dark', p.whiteText === true || lum < 0.42); // whiteText: true in projects.js = altijd witte tekst
      document.body.classList.add('detail-colored');
    } else {
      document.body.classList.remove('detail-colored');
      document.documentElement.classList.remove('detail-dark');
    }

    buildFigures(card);
  }

  function openDetail(i, list) {
    if (detail.open) return;
    if (detail.closing) { detail.closing.cancel(); detail.closing = null; }
    detail.list = list || (isStrip() ? stripView.getList() : cards);
    const card = detail.list[i];
    detail.open = true;
    closePanels();

    const fromRect = detailFromStrip() ? stripView.rectOf(i) : cardScreenRect(card);
    ui.detail.classList.add('is-open');
    ui.detail.setAttribute('aria-hidden', 'false');
    document.body.classList.add('detail-open');
    fillDetail(i);

    // FLIP: het eerste beeld vliegt vanuit de kaart naar zijn plek
    const toRect = ui.frame.getBoundingClientRect();
    if (toRect.width) animateFrame(fromRect, toRect, 900);
    requestAnimationFrame(() => {
      ui.detail.classList.add('is-revealed');
      updateTextOnPhoto();
    });
    ui.btnBack.focus({ preventScroll: true });
  }

  /** Knop "Volgend project": blijft in de detailweergave, ring/strook draait mee op de achtergrond. */
  let nextBusy = false;
  function nextDetail() {
    if (!detail.open || nextBusy || detail.list.length < 2) return;
    nextBusy = true;
    const i = (detail.index + 1) % detail.list.length;
    if (detailFromStrip()) stripView.goTo(i); else goTo(i);
    ui.detail.classList.add('is-swapping');
    setTimeout(() => {
      fillDetail(i);
      ui.detail.classList.remove('is-swapping');
      nextBusy = false;
    }, 320);
  }

  function closeDetail() {
    if (!detail.open) return;
    detail.open = false;
    stopVideo();
    const card = detail.list[detail.index];
    ui.detail.classList.remove('is-revealed');
    document.body.classList.remove('detail-open', 'detail-colored');
    document.documentElement.classList.remove('detail-dark');
    [infoHead, infoDesc, ui.btnBack, $('btnNext')].forEach((el) => el.classList.remove('on-photo'));

    // Bovenaan: het eerste beeld vliegt terug naar de kaart. Verder gescrold: alles vervaagt.
    const scrolled = (isMobile() ? ui.detail.scrollTop : scroller.scrollTop) > window.innerHeight * 0.3;
    let anim;
    if (!scrolled && ui.frame && ui.frame !== scroller) {
      const target = detailFromStrip() ? stripView.rectOf(detail.index) : cardScreenRect(card);
      const from = ui.frame.getBoundingClientRect();
      anim = ui.frame.animate(
        [
          { transform: 'none', opacity: 1 },
          {
            transform: `translate(${target.left - from.left}px, ${target.top - from.top}px) scale(${target.width / from.width}, ${target.height / from.height})`,
            opacity: 0,
          },
        ],
        { duration: reducedMotion ? 1 : 750, easing: 'cubic-bezier(0.65, 0, 0.15, 1)', fill: 'both' }
      );
    } else {
      anim = scroller.animate([{ opacity: 1 }, { opacity: 0 }], { duration: reducedMotion ? 1 : 450, easing: 'ease', fill: 'both' });
    }
    detail.closing = anim;
    anim.onfinish = () => {
      if (detail.open) return;
      ui.detail.classList.remove('is-open');
      ui.detail.setAttribute('aria-hidden', 'true');
      anim.cancel();
      detail.closing = null;
    };
  }

  /* ------------------------------------------------------------------------
     11. PANELEN — Index & About
     ------------------------------------------------------------------------ */
  /** Index: ALLE projecten (alle tabs samen), met een label dat zegt in welke tab ze hangen. */
  function buildIndex() {
    const list = $('indexList');
    list.innerHTML = '';
    // Tabs door elkaar: elke tab wordt gelijkmatig over de lijst verdeeld (vaste volgorde, geen toeval)
    const ordered = CATS
      .flatMap((cat, k) => {
        const own = allCards.filter((c) => c.category === cat.id);
        return own.map((c, j) => ({ c, at: (j + 0.5) / own.length + k * 1e-6 }));
      })
      .sort((x, y) => x.at - y.at)
      .map((x) => x.c);
    ordered.forEach((card, n) => {
      const p = card.project;
      const cat = CATS.find((c) => c.id === card.category) || {};
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'index-row';
      // Hover-kleur van de strook = de achtergrondkleur van het project (veld `color` in projects.js)
      if (p.color) {
        const c = new THREE.Color(p.color);
        const lum = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
        b.style.setProperty('--row-bg', p.color);
        b.style.setProperty('--row-fg', (p.whiteText === true || lum < 0.42) ? '#f2f2f2' : '#111111');
      }
      const thumb = card.sources ? coverUrl(card.cover) : card.placeholder.toDataURL('image/jpeg', 0.6);
      b.innerHTML =
        `<span class="index-title"><img src="${thumb}" alt="" loading="lazy">${pt(p, 'title')}</span>` +
        `<span class="index-cat">${T(cat.label || '')}</span>` +
        `<span class="index-client">${pt(p, 'client') || ''}</span>` +
        `<span class="index-type">${pt(p, 'type') || ''}</span>` +
        `<span class="index-year">${p.year || ''}</span>`;
      b.addEventListener('click', () => {
        closePanels();
        const i = allCards.filter((c) => c.category === card.category).indexOf(card);
        // Index → altijd meteen de detailpagina van dat werk
        if (inHome()) {
          if (card.category === RING_CAT) { goTo(i); openDetail(i, cards); }
          else { stripView.goTo(i); openDetail(i, stripView.getList()); }
          return;
        }
        if (card.category === activeCat) { goTo(i); openDetail(i, cards); return; }
        // Andere tab: eerst wisselen, en zodra de nieuwe tab binnen is het werk openen
        switchCategory(card.category);
        const wait = () => {
          if (activeCat === card.category && !tabSwitch.phase) { goTo(i); openDetail(i, cards); }
          else requestAnimationFrame(wait);
        };
        requestAnimationFrame(wait);
      });
      li.appendChild(b);
      list.appendChild(li);
    });
  }

  function buildAbout() {
    $('aboutText').textContent = pt(SITE, 'about') || '';
    const rows = [];
    if (SITE.email) rows.push([T('Email'), `<a href="mailto:${SITE.email}">${SITE.email}</a>`]);
    if (SITE.phone) rows.push([T('Phone'), `<a href="tel:${SITE.phone.replace(/\s+/g, '')}">${SITE.phone}</a>`]);
    if (SITE.instagram) rows.push([T('Instagram'), `<a href="https://instagram.com/${SITE.instagram}" target="_blank" rel="noopener">@${SITE.instagram}</a>`]);
    if (SITE.location) rows.push([T('Based in'), pt(SITE, 'location')]);
    $('aboutMeta').innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('');
  }

  let indexBuilt = false;
  function togglePanel(name) {
    const panel = name === 'index' ? ui.indexPanel : ui.aboutPanel;
    const btn = name === 'index' ? ui.btnIndex : ui.btnAbout;
    const willOpen = !panel.classList.contains('is-open');
    closePanels();
    if (!willOpen) return;
    if (detail.open) closeDetail();
    if (name === 'index' && !indexBuilt) { buildIndex(); indexBuilt = true; }
    panel.classList.add('is-open');
    panel.setAttribute('aria-hidden', 'false');
    btn.setAttribute('aria-expanded', 'true');
    btn.textContent = T('Close');
    document.body.classList.add('panel-open');
    document.body.classList.toggle('index-open', name === 'index');
    document.body.classList.toggle('about-open', name === 'about');
  }

  function closePanels() {
    [[ui.indexPanel, ui.btnIndex, T('Index')], [ui.aboutPanel, ui.btnAbout, T('About')]].forEach(([panel, btn, label]) => {
      panel.classList.remove('is-open');
      panel.setAttribute('aria-hidden', 'true');
      btn.setAttribute('aria-expanded', 'false');
      btn.textContent = label;
    });
    document.body.classList.remove('panel-open', 'index-open', 'about-open');
  }

  buildAbout();

  /* Taalknop (EN / NL) */
  const btnLang = $('btnLang');
  function applyLang() {
    document.documentElement.lang = LANG;
    btnLang.textContent = T('other');
    btnLang.setAttribute('aria-label', T('other_label'));
    $('indexHead').innerHTML = ['Project', 'Category', 'Client', 'Type', 'Year'].map((k) => `<span>${T(k)}</span>`).join('');
    $('metaClientLabel').textContent = T('Client');
    $('metaTypeLabel').textContent = T('Type');
    $('metaYearLabel').textContent = T('Year');
    $('metaRoleLabel').textContent = T('Role');
    [...tabsEl.children].forEach((b) => {
      const cat = CATS.find((c) => String(c.id) === b.dataset.cat);
      if (cat) b.textContent = T(cat.label);
    });
    ui.btnLevel.textContent = isLevel ? T('Ring view') : T('Level view');
    ui.btnIndex.textContent = ui.indexPanel.classList.contains('is-open') ? T('Close') : T('Index');
    ui.btnAbout.textContent = ui.aboutPanel.classList.contains('is-open') ? T('Close') : T('About');
    document.querySelectorAll('[data-label]').forEach((el) => { el.textContent = T(el.dataset.label); });
    buildAbout();
    buildIndex();
    indexBuilt = true;
    if (detail.open) fillDetailText();
    cards.forEach((c, i) => c.label && c.label.setAttribute('aria-label', `${pad2(i + 1)}: ${pt(c.project, 'title')}`));
    const cur = Math.max(0, Math.min(cards.length - 1, lastIndex));
    if (cards[cur]) ui.title.textContent = pt(cards[cur].project, 'title');
  }
  btnLang.addEventListener('click', () => {
    LANG = LANG === 'nl' ? 'en' : 'nl';
    try { localStorage.setItem('lang', LANG); } catch (e) { /* geen opslag */ }
    applyLang();
  });

  /* ------------------------------------------------------------------------
     12. KLEUREN — de site is altijd licht
     ------------------------------------------------------------------------ */
  /**
   * Achtergrond per tab: `background: '#ffffff'` in SITE.categories geeft die tab een effen
   * kleur over de foto heen; zonder `background` blijft de foto zichtbaar.
   * (Het INDEX- en ABOUT-paneel tonen altijd de foto.)
   */
  const bgCover = $('bgCover');
  function applyCategoryBackground(id) {
    const cat = CATS.find((c) => c.id === id) || {};
    const solid = cat.background || null;
    if (solid) bgCover.style.background = solid;
    document.body.classList.toggle('has-solid-bg', !!solid);
    applyColors();
  }

  function applyColors() {
    const css = getComputedStyle(document.documentElement);
    const cat = CATS.find((c) => c.id === activeCat) || {};
    // Kleur waarnaar de achterkant van de ring vervaagt: effen tab-kleur, anders passend bij de foto
    shared.uBg.value.set(cat.background || (BG && BG.fade) || css.getPropertyValue('--bg').trim() || '#f2f2f2');
    shared.uPaper.value.set(css.getPropertyValue('--paper').trim() || '#fafafa');
  }

  /* ------------------------------------------------------------------------
     13. INPUT
     ------------------------------------------------------------------------ */
  const pointer = { x: 0, y: 0, inside: false, downX: 0, downY: 0, downT: 0, lastX: 0, lastY: 0, lastT: 0, moved: 0, id: null };
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let hovered = null;

  const _dragRot = new THREE.Vector3();

  function worldPerPixel() {
    const d = camera.position.distanceTo(_tmp.set(0, -maxH / 2, 0));
    return (2 * d * Math.tan((CFG.fov * DEG) / 2)) / viewH;
  }

  function pick(x, y) {
    ndc.set((x / viewW) * 2 - 1, -(y / viewH) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(cards.map((c) => c.mesh), false);
    return hits.length ? cards[hits[0].object.userData.index] : null;
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (pointer.id !== null) return;
    pointer.id = e.pointerId;
    canvas.setPointerCapture(e.pointerId);
    pointer.downX = pointer.lastX = e.clientX;
    pointer.downY = pointer.lastY = e.clientY;
    orient.vel.set(0, 0, 0);
    orient.reset = null;
    pointer.downT = pointer.lastT = performance.now();
    pointer.moved = 0;
    scroll.dragging = true;
    scroll.target = null;
    scroll.vel = 0;
    intro.scrolling = false;
    canvas.classList.add('is-dragging');
  });

  canvas.addEventListener('pointermove', (e) => {
    pointer.x = e.clientX; pointer.y = e.clientY; pointer.inside = true;
    if (!scroll.dragging || e.pointerId !== pointer.id) return;
    const now = performance.now();
    const dx = e.clientX - pointer.lastX;
    const dy = e.clientY - pointer.lastY;
    const dt = Math.max((now - pointer.lastT) / 1000, 1 / 240);
    pointer.moved += Math.abs(dx) + Math.abs(dy);
    if (isLevel) {
      // Level view: alleen horizontaal schuiven
      const du = -dx * worldPerPixel();
      scroll.pos += du;
      scroll.vel = lerp(scroll.vel, du / dt, 0.35);
    } else {
      // Ring view: vrij draaien in elke richting (trackball)
      const rot = dragToRotation(dx, dy, _dragRot);
      const spin = rotateRing(rot);
      scroll.vel = lerp(scroll.vel, (-spin * R) / dt, 0.35);      // vloeiende snelheidsschatting
      orient.vel.lerp(rot.multiplyScalar(1 / dt), 0.35);
    }
    pointer.lastX = e.clientX; pointer.lastY = e.clientY; pointer.lastT = now;
  });

  function endPointer(e) {
    if (e.pointerId !== pointer.id) return;
    pointer.id = null;
    scroll.dragging = false;
    canvas.classList.remove('is-dragging');
    if (performance.now() - pointer.lastT > 90) { scroll.vel = 0; orient.vel.set(0, 0, 0); } // stilgehouden voor loslaten
    scroll.vel = clamp(scroll.vel, -CFG.maxVelocity, CFG.maxVelocity);
    if (orient.vel.length() > 3) orient.vel.setLength(3);
    // Klik (nauwelijks bewogen) → project openen
    if (e.type === 'pointerup' && pointer.moved < 6 && performance.now() - pointer.downT < 500) {
      const card = pick(e.clientX, e.clientY);
      if (card) { scroll.vel = 0; if (inHome()) goPage(RING_CAT, card.index); else openDetail(card.index, cards); }
    }
  }
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);
  canvas.addEventListener('pointerleave', () => { pointer.inside = false; });

  window.addEventListener('wheel', (e) => {
    if (detail.open || document.body.classList.contains('panel-open')) return;
    e.preventDefault();
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? viewH : 1;
    if (isStrip() || (inHome() && e.clientY < window.innerHeight * CFG.homeSplit)) {
      // Strook: verticaal én horizontaal scrollen schuift de rij
      stripView.wheel((Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * unit);
      return;
    }
    // Shift + scroll (of ⌥ + scroll) → ring kantelen/tuimelen
    if ((e.shiftKey || e.altKey) && !isLevel) {
      const d = (e.shiftKey && Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * unit;
      _camRight.setFromMatrixColumn(camera.matrixWorld, 0);
      orient.reset = null;
      orient.vel.addScaledVector(_camRight, d * 0.012);
      if (orient.vel.length() > 3) orient.vel.setLength(3);
      return;
    }
    const delta = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * unit;
    scroll.target = null;
    intro.scrolling = false;
    scroll.vel = clamp(scroll.vel + delta * CFG.wheelFactor, -CFG.maxVelocity, CFG.maxVelocity);
    scroll.lastWheel = performance.now();
  }, { passive: false });

  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const panelOpen = document.body.classList.contains('panel-open');
    switch (e.key) {
      case 'Escape':
        if (detail.open) closeDetail();
        else if (panelOpen) closePanels();
        break;
      case 'ArrowRight':
      case 'ArrowLeft':
        if (panelOpen) return;
        e.preventDefault();
        if (detail.open) scrollDetail(e.key === 'ArrowRight' ? 1 : -1);
        else step(e.key === 'ArrowRight' ? 1 : -1);
        break;
      case 'ArrowUp':
      case 'ArrowDown':
        if (panelOpen) return;
        e.preventDefault();
        if (detail.open) scrollDetail(e.key === 'ArrowDown' ? 1 : -1);
        else if (!isLevel && !isStrip()) {
          _camRight.setFromMatrixColumn(camera.matrixWorld, 0);
          orient.reset = null;
          orient.vel.addScaledVector(_camRight, e.key === 'ArrowDown' ? 1.8 : -1.8);
        }
        break;
      case 'r':
      case 'R':
        resetOrientation();
        break;
      case 'Enter':
        if (!detail.open && !panelOpen && document.activeElement === document.body) openDetail(isStrip() ? stripView.centerIndex() : currentIndex(), isStrip() ? stripView.getList() : cards);
        break;
    }
  });

  // Dubbelklik → ring vloeiend terug rechtop
  canvas.addEventListener('dblclick', resetOrientation);

  ui.btnLevel.addEventListener('click', () => { if (detail.open) closeDetail(); if (!isLevel) resetOrientation(); setLevel(!isLevel); });
  ui.btnBack.addEventListener('click', closeDetail);
  $('btnNext').addEventListener('click', nextDetail);
  ui.btnIndex.addEventListener('click', () => togglePanel('index'));
  ui.btnAbout.addEventListener('click', () => togglePanel('about'));

  function resize() {
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    renderer.setSize(viewW, viewH, false);
    camera.aspect = viewW / viewH;
    camera.updateProjectionMatrix();
    if (detail.open) { scroller.querySelectorAll('.detail__fig').forEach((f) => sizeFig(f, +f.dataset.aspect)); updateTextOnPhoto(); }
  }
  window.addEventListener('resize', resize);

  /* ------------------------------------------------------------------------
     14. RENDER-LOOP
     ------------------------------------------------------------------------ */
  function updateHover() {
    let next = null;
    if (pointer.inside && !scroll.dragging && !detail.open && intro.t.done && !tabSwitch.phase && !isStrip()) next = pick(pointer.x, pointer.y);
    if (next !== hovered) {
      if (hovered) { hovered.lift.go(0, 0.45, easeInOutCubic); }
      if (next) { next.lift.go(1, 0.35, easeInOutCubic); }
      hovered = next;
      canvas.classList.toggle('is-hover', !!next);
    }
  }

  let stripSince = 0;   // sinds wanneer de strook actief is (de 3D-scène mag dan even uitfaden)
  function render() {
    // In de strook-weergave is de 3D-scène onzichtbaar: na het uitfaden niet meer tekenen (spaart batterij)
    if (isStrip()) {
      if (!stripSince) stripSince = performance.now();
      if (performance.now() - stripSince > 800 && !tabSwitch.phase) return;
    } else {
      stripSince = 0;
    }
    const bend = 1 - levelT.value;
    updateCamera();
    cards.forEach((c) => {
      updateCardGeometry(c, bend);
      c.material.uniforms.uBright.value = 1 + c.lift.value * 0.06;
    });
    updateRail(bend);
    renderer.render(scene, camera);
    if (!isStrip()) updateHud(bend);
  }

  let last = performance.now();
  let hoverTick = 0;
  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;

    // Intro: van vogelperspectief naar de gekantelde ring, met een halve draai
    if (!intro.t.done) {
      intro.t.update(dt);
      if (intro.scrolling) {
        const p = easeInOutQuart(1 - intro.t.value);
        scroll.pos = lerp(cards[0].s - L * 0.32, cards[0].s, p);
        scroll.vel = 0;
      }
      if (intro.t.done) document.body.classList.remove('is-intro');
    } else {
      updateScroll(dt, now);
    }
    updateOrientation(dt);
    updateTabSwitch(dt);
    stripView.update(dt);
    updateSwing(dt);

    levelT.update(dt);
    homeT.update(dt);
    cards.forEach((c) => c.lift.update(dt));
    if ((hoverTick = (hoverTick + 1) % 2) === 0) updateHover();

    render();
    requestAnimationFrame(frame);
  }

  // Start: tab uit de URL (#styling) of de eerste tab
  buildTabs();
  applyLang();
  /* ---- Homepagina ⇄ aparte pagina's (ring en overzicht) ----
     Homepagina = klik op je naam. Klik daar op een werk → je komt op de ring (Styling)
     of op het overzicht (Graphic design), op dat werk. */
  function goHome(instant) {
    if (!HOME) return;
    if (detail.open) closeDetail();
    closePanels();
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* file:// */ }
    const wasStrip = isStrip();
    atHome = true;
    document.body.classList.add('is-home');
    if (wasStrip) stripView.hide();
    const enter = () => {
      if (activeCat !== RING_CAT) { setActiveCards(RING_CAT); cards.forEach((c) => { setCardAlpha(c, 1); c.appear.drop = 0; }); relayout(false); }
      stripView.build(allCards.filter((c) => c.category === STRIP_CAT));
      stripView.show();
      applyColors();
    };
    if (wasStrip && !instant) setTimeout(enter, 380); else enter();
    if (instant) {
      isLevel = true; levelT.value = levelT.to = 1; levelT.t = 1;
      homeT.value = homeT.to = 1; homeT.t = 1;
    } else {
      setLevel(true);
      homeT.go(1, reducedMotion ? 0.01 : CFG.levelDuration, easeInOutCubic);
    }
  }
  function goPage(id, focus) {
    if (detail.open) closeDetail();
    closePanels();
    try { history.replaceState(null, '', '#' + id); } catch (e) { /* file:// */ }
    const fromHome = atHome;
    atHome = false;
    lastIndex = -1;   // titel linksonder opnieuw invullen
    document.body.classList.remove('is-home');
    if (id === RING_CAT) {
      if (fromHome) {
        stripView.hide();
        homeT.go(0, reducedMotion ? 0.01 : CFG.levelDuration, easeInOutCubic);
        resetOrientation();
        setLevel(false);
        [...tabsEl.children].forEach((b) => b.setAttribute('aria-selected', String(b.dataset.cat === String(id))));
      } else if (activeCat !== id) switchCategory(id, true);
      if (focus != null) goTo(focus);
    } else {
      if (fromHome) {
        stripView.hide();
        homeT.go(0, 0.01);
        setActiveCards(id);
        setTimeout(() => { stripView.show(); if (focus != null) stripView.goTo(focus); }, 380);
      } else {
        if (activeCat !== id) switchCategory(id, true);
        if (focus != null) stripView.goTo(focus);
      }
    }
    applyColors();
  }
  $('logo').addEventListener('click', (e) => {
    e.preventDefault();
    if (HOME) { if (!atHome) goHome(false); return; }
    // Startpagina = de Styling-ring
    if (detail.open) closeDetail();
    closePanels();
    try { history.replaceState(null, '', location.pathname + location.search); } catch (err) { /* file:// */ }
    if (activeCat !== RING_CAT) switchCategory(RING_CAT);
    else { goTo(0); }
  });
  // Labels op de homepagina: klik → naar die pagina
  document.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => goPage(b.dataset.go)));

  const fromHash = decodeURIComponent((location.hash || '').slice(1));
  const hashCat = CATS.find((c) => String(c.id) === fromHash);
  if (HOME && !hashCat) {
    goHome(true);
  } else {
    const startCat = (hashCat || CATS.find((c) => c.id === RING_CAT) || CATS[0]).id;   // zonder #: start op de Styling-ring
    setActiveCards(startCat);
    relayout(false);
    if (isStrip()) stripView.show();
  }
  applyColors();
  if (!reducedMotion) {
    document.body.classList.add('is-intro');
    scroll.pos = cards[0].s - L * 0.32;
    intro.t.go(0, CFG.introDuration, easeInOutQuart);
  }
  requestAnimationFrame((t) => { last = t; frame(t); });

  // Handig om te debuggen in de console: window.ring.goTo(3)
  window.ring = { goTo, openDetail, closeDetail, setLevel, resetOrientation, switchCategory, orient, scroll, goHome, goPage };
})();
