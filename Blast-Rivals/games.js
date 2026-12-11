"use strict";

/* ========================================
   1. CANVAS INITIALIZATION
======================================== */

const $ = id => document.getElementById(id);

const C = $("game");
const ctx = C.getContext("2d");

const W = C.width;
const H = C.height;

/* ========================================
   2. CHARACTER PROPERTIES
======================================== */

const heroes = [

  {
    name: "Bolt",
    color: "#43c8ff",
    accent: "#d0f7ff",
    hat: "helmet"
  },

  {
    name: "Ember",
    color: "#ff765d",
    accent: "#ffe0a4",
    hat: "visor"
  },

  {
    name: "Nova",
    color: "#b68bff",
    accent: "#f4d9ff",
    hat: "antenna"
  },

  {
    name: "Sprout",
    color: "#6fe3a1",
    accent: "#e4ff9b",
    hat: "leaf"
  }

];

/* ========================================
   3. ARENA PROPERTIES
======================================== */

const maps = [

  {
    name: "Sky Factory",
    sky: ["#153260", "#71c6ef"],
    top: "#e8f9ff",
    side: "#3b6b91",
    glow: "#55d7ff",

    p: [
      [168, 415, 624],
      [70, 306, 220],
      [375, 280, 210],
      [670, 306, 220],
      [310, 176, 340]
    ]
  },

  {
    name: "Frost Summit",
    sky: ["#253b75", "#addfed"],
    top: "#f1ffff",
    side: "#568ba9",
    glow: "#b1f4ff",

    p: [
      [145, 420, 670],
      [62, 300, 200],
      [380, 315, 200],
      [698, 300, 200],
      [265, 195, 180],
      [515, 195, 180]
    ]
  },

  {
    name: "Neon Reactor",
    sky: ["#20153e", "#503177"],
    top: "#f1a5ff",
    side: "#493b73",
    glow: "#ff70d6",

    p: [
      [150, 425, 660],
      [90, 310, 240],
      [630, 310, 240],
      [385, 250, 190],
      [190, 165, 200],
      [570, 165, 200]
    ]
  }

];

/* ========================================
   4. WEAPON PROPERTIES
======================================== */

const weapons = {

  Pulse: {
    speed: 640,
    rate: 0.30,
    power: 230,
    ammo: Infinity,
    count: 1,
    spread: 0,
    color: "#7cecff"
  },

  Burst: {
    speed: 760,
    rate: 0.16,
    power: 135,
    ammo: 22,
    count: 1,
    spread: 0.035,
    color: "#ffe77c"
  },

  Scatter: {
    speed: 570,
    rate: 0.65,
    power: 125,
    ammo: 8,
    count: 4,
    spread: 0.23,
    color: "#ffbd7d"
  },

  Heavy: {
    speed: 480,
    rate: 0.78,
    power: 410,
    ammo: 6,
    count: 1,
    spread: 0,
    color: "#ffa0f6"
  }

};
// ========================================
// 4.1 LOAD WEAPON SPRITES
// ========================================

const weaponImages = {};

const weaponFiles = [
  "AK47",
  "Luger",
  "M15",
  "M24",
  "M92",
  "MP5",
  "Revolver",
  "SawedOffShotgun"
];

weaponFiles.forEach(name => {

  const image = new Image();

  weaponImages[name] = image;

  image.onload = () => {
    refreshCharacterPreviews();
  };

  image.onerror = () => {
    console.warn("Cannot load weapon:", name);
  };

  image.src = `assets/weapons/${name}.png`;

});


// Starting weapon appearance for each character

const startingWeapons = {
  Bolt: "M92",
  Ember: "Luger",
  Nova: "Revolver",
  Sprout: "MP5"
};


// Weapon appearance during battle

function getWeaponSprite(weapon, hero) {

  switch (weapon) {

    case "Pulse":
      return startingWeapons[hero.name] || "M92";

    case "Burst":
      if (hero.name === "Bolt") return "AK47";
      if (hero.name === "Ember") return "M15";
      return "MP5";

    case "Scatter":
      return "SawedOffShotgun";

    case "Heavy":
      return "M24";

    default:
      return "M92";
  }

}
/* ========================================
   5. GLOBAL GAME VARIABLES
======================================== */

let screen = "menu";
let previous = "menu";
let choice = 0;
let config = null;

let players = [];
let shots = [];
let particles = [];
let crates = [];
let effects = [];

let keys = new Set();
let pressed = new Set();

let countdown = 0;
let elapsed = 0;
let spawnClock = 0;
let shake = 0;

let now = 0;
let last = 0;

let settings = {
  sound: true,
  volume: 45,
  shake: true,
  reduced: false,
  showHints: true
};

/* ========================================
   6. SAVE AND LOAD SETTINGS
======================================== */

try {

  Object.assign(
    settings,
    JSON.parse(
      localStorage.getItem("blastRivalsSettings") || "{}"
    )
  );

} catch (e) { }

let audio;
let music = null;
let musicName = "";

function syncSettings() {

  for (const k of Object.keys(settings)) {

    if (k === "volume") {

      $(k).value = settings[k];

    } else {

      $(k).checked = settings[k];

    }

  }

  $("hints").style.display =
    settings.showHints ? "flex" : "none";

  if (music) {

    music.volume = audioVolume(
      musicName === "battle" ? 0.42 : 0.5
    );

  }

  if (!settings.sound || !settings.volume) {

    music?.pause();

  } else if (
    musicName &&
    music?.paused &&
    screen !== "paused"
  ) {

    music.play().catch(() => { });

  }

}

function save() {

  for (const k of Object.keys(settings)) {

    settings[k] = k === "volume"
      ? +$("volume").value
      : $(k).checked;

  }

  try {

    localStorage.setItem(
      "blastRivalsSettings",
      JSON.stringify(settings)
    );

  } catch (e) { }

  syncSettings();

}

/* ========================================
   7. SOUND EFFECTS
======================================== */

const musicTracks = {

  menu: "assets/music/menu.wav",
  battle: "assets/music/battle.wav",
  victory: "assets/music/victory.wav",
  defeat: "assets/music/defeat.wav"

};

const soundTracks = {

  click: "assets/sounds/click.wav",
  countdown: "assets/sounds/countdown.wav",
  go: "assets/sounds/go.wav",
  jump: "assets/sounds/jump.wav",
  doubleJump: "assets/sounds/double-jump.wav",
  land: "assets/sounds/land.wav",
  shoot: "assets/sounds/shoot.wav",
  pulse: "assets/sounds/pulse.wav",
  hit: "assets/sounds/hit.wav",
  explosion: "assets/sounds/explosion.wav",
  pickup: "assets/sounds/pickup.wav",
  shield: "assets/sounds/shield.wav",
  fall: "assets/sounds/fall.wav",
  respawn: "assets/sounds/respawn.wav"

};

const soundCache = {};

function audioVolume(scale = 1) {

  if (!settings.sound) {

    return 0;

  }

  return Math.max(
    0,
    Math.min(1, settings.volume / 100 * scale)
  );

}

function playMusic(name) {

  if (!settings.sound || !settings.volume) {

    if (music) {

      music.pause();

    }

    musicName = "";

    return;

  }

  if (musicName === name && music && !music.paused) {

    return;

  }

  if (music) {

    music.pause();
    music.currentTime = 0;

  }

  musicName = name;
  music = new Audio(musicTracks[name]);
  music.loop = name === "menu" || name === "battle";
  music.volume = audioVolume(name === "battle" ? 0.42 : 0.5);

  music.play().catch(() => { });

}

function playSound(name, scale = 1) {

  if (
    !settings.sound ||
    !settings.volume ||
    !soundTracks[name]
  ) {

    return;

  }

  let sound = soundCache[name];

  if (sound) {

    sound = sound.cloneNode();

  } else {

    sound = new Audio(soundTracks[name]);
    soundCache[name] = sound;

  }

  sound.volume = audioVolume(scale);
  sound.play().catch(() => { });

}

syncSettings();
playMusic("menu");

function beep(
  freq = 300,
  d = 0.08,
  type = "triangle",
  vol = 0.1
) {

  if (!settings.sound || !settings.volume) {
    return;
  }

  try {

    audio ||= new (
      window.AudioContext ||
      window.webkitAudioContext
    )();

    if (audio.state === "suspended") {
      audio.resume();
    }

    const o = audio.createOscillator();
    const g = audio.createGain();

    o.type = type;

    o.frequency.setValueAtTime(
      freq,
      audio.currentTime
    );

    o.frequency.exponentialRampToValueAtTime(
      Math.max(50, freq * 0.55),
      audio.currentTime + d
    );

    g.gain.setValueAtTime(
      vol * settings.volume / 100,
      audio.currentTime
    );

    g.gain.exponentialRampToValueAtTime(
      0.001,
      audio.currentTime + d
    );

    o.connect(g);
    g.connect(audio.destination);

    o.start();
    o.stop(audio.currentTime + d);

  } catch (e) { }

}

/* ========================================
   8. SCREEN MANAGEMENT
======================================== */

function show(id) {

  screen = id;

  keys.clear();
  pressed.clear();

  document.querySelectorAll(".screen")
    .forEach(e => {

      e.hidden = e.id !== id;

    });

  $("pauseBtn").hidden = id !== "battle";

  if (id === "battle") {

    playMusic("battle");

  } else if (id === "paused") {

    music?.pause();

  } else if (id === "results") {

    // Victory or defeat music is selected in finish().

  } else {

    playMusic("menu");

  }

}

/* ========================================
   9. DRAWING UTILITIES
======================================== */

function rr(c, x, y, w, h, r, fill, stroke) {

  c.beginPath();

  c.roundRect(x, y, w, h, r);

  if (fill) {

    c.fillStyle = fill;
    c.fill();

  }

  if (stroke) {

    c.strokeStyle = stroke;
    c.lineWidth = 2;
    c.stroke();

  }

}

function line(c, x, y, a, b, color, width = 2) {

  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = "round";

  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(a, b);
  c.stroke();

}

function circle(c, x, y, r, color) {

  c.fillStyle = color;

  c.beginPath();

  c.arc(x, y, r, 0, Math.PI * 2);

  c.fill();

}

/* ========================================
   10. CHARACTER DESIGN AND ANIMATION
 
   Replace this function later when using
   your new character and armor sprites.
======================================== */

function drawHero(
  c,
  x,
  y,
  h,
  dir = 1,
  phase = 0,
  run = 0,
  air = false,
  kick = 0,
  flash = 0,
  weapon = "Pulse"
) {

  c.save();

  c.translate(x, y);

  c.scale(dir, 1);

  const step = Math.sin(phase * 15) * run * 6;

  const bob = air
    ? -2
    : Math.abs(step) * 0.22;

  const outline = "#14223c";

  c.translate(0, -bob);

  c.save();

  c.translate(-9, 0);

  c.rotate(step * 0.035);

  rr(c, -6, -12, 13, 12, 5, "#243750", outline);
  rr(c, -8, -5, 18, 7, 3, h.accent, outline);

  c.restore();

  c.save();

  c.translate(9, 0);

  c.rotate(-step * 0.035);

  rr(c, -6, -12, 13, 12, 5, "#243750", outline);
  rr(c, -6, -5, 18, 7, 3, h.accent, outline);

  c.restore();

// Body

rr(
  c, -15, -34, 30, 24, 9,
  h.color, outline
);

// Belt

rr(
  c, -12, -21, 24, 7, 3,
  "#293b58"
);

rr(
  c, -4, -21, 8, 7, 2,
  h.accent
);

// Head

rr(
  c, -18, -56, 36, 31, 12,
  flash ? "#fff" : h.color,
  outline
);

// Face

rr(
  c, -12, -47, 28, 15, 6,
  "#eaf7ff", outline
);

// Eyes

rr(c, 1, -44, 4, 8, 2, "#17243b");

rr(c, 10, -44, 3, 8, 1, "#17243b");

// Helmet customization

if (h.hat === "helmet") {

  rr(
    c, -20, -59, 38, 10, 5,
    h.accent, outline
  );

  rr(
    c, -17, -51, 6, 16, 3,
    h.accent, outline
  );

}

if (h.hat === "visor") {

  rr(
    c, -20, -53, 39, 8, 3,
    "#ffda8a", outline
  );

  rr(
    c, -3, -58, 23, 7, 3,
    h.accent, outline
  );

}

if (h.hat === "antenna") {

  line(
    c, -4, -56, -9, -66,
    outline, 4
  );

  circle(
    c, -9, -67, 5,
    h.accent
  );

}

if (h.hat === "leaf") {

  c.fillStyle = h.accent;

  c.beginPath();

  c.ellipse(
    -5, -60, 7, 13,
    -0.7, 0, 7
  );

  c.fill();

  c.strokeStyle = outline;

  c.stroke();

}

// Back arm

rr(
  c, -20, -30, 10, 14, 5,
  h.color, outline
);

// Front arm and weapon

c.save();

c.translate(12 - kick * 6, -24);

rr(
  c, -7, 0, 12, 10, 4,
  h.color, outline
);

const weaponName = getWeaponSprite(weapon, h);
const gun = weaponImages[weaponName];
const gunWidth = 34;

if (gun && gun.complete && gun.naturalWidth > 0) {

  const gunHeight =
    gunWidth * gun.naturalHeight / gun.naturalWidth;

  c.imageSmoothingEnabled = false;
  c.drawImage(
    gun,
    0,
    -gunHeight / 2 - 3,
    gunWidth,
    gunHeight
  );

} else {

  rr(
    c, 0, -7, 27, 12, 4,
    "#273953", outline
  );

  rr(
    c, 4, -5, 13, 5, 2,
    h.accent
  );

  rr(
    c, 23, -8, 6, 14, 2,
    h.color, outline
  );

}

// Muzzle flash

if (kick > 0.2) {

  circle(
    c, gunWidth + 2, -1,
    3 + kick * 5,
    "#fff1a0"
  );

}

c.restore();

c.restore();

}


/* ========================================
   11. CHARACTER SELECTION
======================================== */
function refreshCharacterPreviews() {

  const cards =
    document.querySelectorAll("#roster .choice");

  cards.forEach((card, i) => {

    const canvas = card.querySelector("canvas");

    if (!canvas || !heroes[i]) return;

    const previewCtx = canvas.getContext("2d");

    previewCtx.clearRect(
      0,
      0,
      canvas.width,
      canvas.height
    );

    drawHero(
      previewCtx,
      43,
      73,
      heroes[i],
      1,
      0,
      0,
      false,
      0,
      0,
      "Pulse"
    );

  });

}
heroes.forEach((h, i) => {

  const b = document.createElement("button");

  b.className = "choice" +
    (i === 0 ? " active" : "");

  b.innerHTML = `
        <canvas width="100" height="80"></canvas>
        ${h.name}
    `;

  drawHero(
    b.querySelector("canvas").getContext("2d"),
    48,
    73,
    h
  );

  b.onclick = () => {

    choice = i;

    document.querySelectorAll(".choice")
      .forEach((e, j) => {

        e.classList.toggle(
          "active",
          j === i
        );

      });

  };

  $("roster").append(b);

});

/* ========================================
   12. MENU BUTTON EVENTS
======================================== */

const bind = (id, fn) => $(id).onclick = fn;

document.addEventListener("click", e => {

  if (e.target.closest("button")) {

    playSound("click", 0.45);

  }

});

document.querySelectorAll("[data-back]")
  .forEach(b => {

    b.onclick = () => show("menu");

  });

bind("play", () => start({

  mode: "solo",
  map: 0,
  difficulty: "normal",
  bots: 2,
  lives: 3,
  limit: 180,
  choice

}));

bind("custom", () => show("setup"));

bind("help", () => show("instructions"));

bind("settings", () => {

  previous = "menu";

  show("options");

});

bind("pauseOptions", () => {

  previous = "paused";

  show("options");

});

bind("saveSettings", () => {

  save();

  show(previous);

});

bind("pauseBtn", () => show("paused"));

bind("resume", () => show("battle"));

bind("restart", () => start(config));

bind("rematch", () => start(config));

bind("start", () => {

  const mode = $("mode").value;

  let n = +$("bots").value;

  n = Math.min(
    mode === "duo" ? 2 : 3,
    Math.max(mode === "solo" ? 1 : 0, n)
  );

  start({

    mode,
    map: +$("arena").value,
    difficulty: $("difficulty").value,
    bots: n,
    lives: +$("lives").value,
    limit: +$("limit").value,
    choice

  });

});

/* ========================================
   13. KEYBOARD INPUT
======================================== */

window.addEventListener("keydown", e => {

  if (

    [
      "ArrowLeft",
      "ArrowRight",
      "ArrowUp",
      "Space"
    ].includes(e.code) &&

    screen === "battle"

  ) {

    e.preventDefault();

  }

  if (e.code === "Escape" && !e.repeat) {

    if (screen === "battle") {

      show("paused");

    } else if (screen === "paused") {

      show("battle");

    }

    return;

  }

  if (!keys.has(e.code)) {

    pressed.add(e.code);

  }

  keys.add(e.code);

});

window.addEventListener("keyup", e => {

  keys.delete(e.code);

});

window.addEventListener("blur", () => {

  keys.clear();

  pressed.clear();

  if (screen === "battle") {

    show("paused");

  }

});

/* ========================================
   14. TOUCH INPUT
======================================== */

document.querySelectorAll("[data-key]")
  .forEach(b => {

    const k = b.dataset.key;

    b.onpointerdown = e => {

      e.preventDefault();

      b.setPointerCapture(e.pointerId);

      keys.add(k);

      pressed.add(k);

    };

    b.onpointerup = b.onpointercancel = () => {

      keys.delete(k);

    };

  });

/* ========================================
   15. PLAYER SPAWN AND RESPAWN
======================================== */

function spawn(p) {

  const base = maps[config.map].p[0];

  p.x = base[0] +
    base[2] * (p.id + 1) /
    (players.length + 1);

  p.y = base[1] - 80;

  p.vx = 0;
  p.vy = 0;

  p.jumps = 2;

  p.ground = false;

  p.impact = 0;

  p.inv = 1.8;

  p.weapon = "Pulse";

  p.ammo = Infinity;

  p.shield = 0;
  p.boost = 0;

  p.lastHit = -1;

  p.hit = 0;

  p.cool = 0;

  p.pulse = 0;

  p.respawn = 0;

}

/* ========================================
   16. START GAME
======================================== */

function start(c) {

  config = { ...c };

  players = [];
  shots = [];
  particles = [];
  crates = [];
  effects = [];

  shake = 0;
  elapsed = 0;
  countdown = 3.3;
  spawnClock = 3;

  let total =
    (c.mode === "duo" ? 2 : 1) + c.bots;

  for (let i = 0; i < total; i++) {

    const human =
      i === 0 ||
      (c.mode === "duo" && i === 1);

    players.push({

      id: i,

      hero: heroes[
        (c.choice + i) % heroes.length
      ],

      name: human
        ? "P" + (i + 1)
        : "CPU " + i,

      human,

      lives: c.lives,

      kos: 0,

      dir: i === 0 ? 1 : -1,

      phase: 0,

      decision: 0,

      aiFire: 0

    });

  }

  players.forEach(spawn);

  show("battle");

  playSound("respawn", 0.55);
  beep(560, 0.15);

}

/* ========================================
   17. PARTICLE EFFECTS
======================================== */

function burst(
  x,
  y,
  color,
  n = 10,
  force = 140
) {

  if (settings.reduced) {

    n = Math.min(n, 4);

  }

  for (let i = 0; i < n; i++) {

    const a =
      Math.random() * Math.PI * 2;

    const v =
      force * (0.3 + Math.random());

    particles.push({

      x,
      y,

      vx: Math.cos(a) * v,

      vy: Math.sin(a) * v,

      life: 0.25 + Math.random() * 0.45,

      max: 0.7,

      color,

      r: 2 + Math.random() * 4

    });

  }

}

/* ========================================
   18. JUMP AND DOUBLE JUMP
======================================== */

function jump(p) {

  if (p.jumps > 0) {

    const doubleJump = p.jumps === 1;

    p.vy = p.jumps === 2
      ? -490
      : -440;

    p.jumps--;

    p.ground = false;

    burst(
      p.x,
      p.y,
      "#e4f8ff",
      6,
      70
    );

    playSound(doubleJump ? "doubleJump" : "jump", 0.48);
    beep(420, 0.07, "sine", 0.06);

  }

}

/* ========================================
   19. SHOOTING SYSTEM
======================================== */

function fire(p) {

  if (
    p.cool > 0 ||
    p.respawn ||
    p.lives <= 0
  ) {

    return;

  }

  const w = weapons[p.weapon];

  p.cool = w.rate;

  p.kick = 1;

  for (let i = 0; i < w.count; i++) {

    const a =

      (i - (w.count - 1) / 2) *
      w.spread +

      (Math.random() - 0.5) *
      w.spread;

    shots.push({

      x: p.x + p.dir * 42,

      y: p.y - 25,

      vx: p.dir * w.speed * Math.cos(a),

      vy: w.speed * Math.sin(a),

      owner: p.id,

      life: 1.7,

      power: w.power,

      color: w.color,

      r: p.weapon === "Heavy" ? 7 : 4

    });

  }

  // Recoil animation and movement

  p.vx -= p.dir *

    (p.weapon === "Heavy" ? 65 : 16);

  // Return to default weapon when ammo runs out

  if (
    Number.isFinite(p.ammo) &&
    --p.ammo <= 0
  ) {

    p.weapon = "Pulse";

    p.ammo = Infinity;

  }

  playSound("shoot", p.weapon === "Heavy" ? 0.7 : 0.5);
  beep(
    p.weapon === "Heavy" ? 150 : 360,
    0.07,
    "triangle",
    0.055
  );

}

/* ========================================
   20. HIT AND KNOCKBACK SYSTEM
======================================== */

function hit(p, force, dir, owner) {

  if (
    p.inv > 0 ||
    p.respawn ||
    p.lives <= 0
  ) {

    return;

  }

  // Shield absorbs one attack

  if (p.shield > 0) {

    p.shield = 0;

    burst(
      p.x,
      p.y - 28,
      "#a0ffff",
      12
    );
    playSound("shield", 0.7);

    return;

  }

  // Increase impact percentage

  p.impact = Math.min(
    200,
    p.impact + force / 19
  );

  const mult = 1 + p.impact / 85;

  // Apply knockback velocity

  p.vx += dir * force * mult;

  p.vy -= Math.min(
    235,
    force * 0.45 * mult
  );

  p.hit = 0.14;

  p.lastHit = owner;

  p.ground = false;

  burst(
    p.x,
    p.y - 26,
    p.hero.accent,
    10,
    140
  );

  shake = Math.max(shake, 5);

  beep(
    160,
    0.09,
    "triangle",
    0.1
  );
  playSound("hit", 0.62);

}

/* ========================================
   21. SPECIAL ENERGY PULSE
======================================== */

function pulse(p) {

  if (
    p.pulse > 0 ||
    p.respawn ||
    p.lives <= 0
  ) {

    return;

  }

  p.pulse = 3.5;

  effects.push({

    x: p.x,

    y: p.y - 27,

    r: 8,

    life: 0.35,

    max: 0.35,

    color: p.hero.accent

  });

  players.forEach(q => {

    if (

      q !== p &&

      Math.hypot(
        q.x - p.x,
        q.y - p.y
      ) < 145

    ) {

      hit(
        q,
        340,
        Math.sign(q.x - p.x) || p.dir,
        p.id
      );

    }

  });

  burst(
    p.x,
    p.y - 25,
    p.hero.accent,
    18,
    180
  );

  beep(
    100,
    0.25,
    "sine",
    0.2
  );
  playSound("pulse", 0.75);

  shake = 8;

}

/* ========================================
   22. ENEMY AI SYSTEM
======================================== */

function ai(p, dt) {

  const candidates = players.filter(q =>

    q !== p &&

    q.lives > 0 &&

    !q.respawn

  );

  if (!candidates.length) {

    return { move: 0 };

  }

  // Find nearest opponent

  const target = candidates.reduce((a, b) =>

    Math.hypot(
      a.x - p.x,
      a.y - p.y
    ) <

      Math.hypot(
        b.x - p.x,
        b.y - p.y
      )

      ? a : b

  );

  const base = maps[config.map].p[0];

  const dx = target.x - p.x;
  const dy = target.y - p.y;

  // Detect danger near arena edges

  const danger =

    p.x < base[0] + 20 ||

    p.x > base[0] + base[2] - 20 ||

    p.y > base[1] + 25;

  let move = danger

    ? Math.sign(W / 2 - p.x)

    : Math.abs(dx) > 135

      ? Math.sign(dx)

      : Math.abs(dx) < 75

        ? -Math.sign(dx)

        : 0;

  p.decision -= dt;

  let j = false;
  let f = false;
  let s = false;

  const rate = {

    easy: 0.62,
    normal: 0.36,
    hard: 0.22

  }[config.difficulty];

  if (p.decision <= 0) {

    p.decision =
      rate * (0.65 + Math.random() * 0.7);

    // Jump and recover

    j =

      (
        danger &&
        p.vy > 0 &&
        p.y < base[1] + 115
      ) ||

      (
        dy < -65 &&
        p.ground
      ) ||

      Math.random() < 0.12;

    // Fire when opponent is in range

    f =

      Math.abs(dy) < 65 &&

      Math.abs(dx) < 570 &&

      Math.random() < {

        easy: 0.48,
        normal: 0.77,
        hard: 0.95

      }[config.difficulty];

    // Special attack

    s =

      Math.abs(dx) < 115 &&

      Math.abs(dy) < 70 &&

      Math.random() < 0.38;

  }

  if (f) {

    p.dir = Math.sign(dx) || p.dir;

  }

  return {

    move,

    j,

    f,

    s,

    face: f ? Math.sign(dx) : 0

  };

}

/* ========================================
   23. MAIN GAME UPDATE
======================================== */

function update(dt) {

  // Countdown before battle

  if (countdown > 0) {

    const old = Math.ceil(countdown);

    countdown = Math.max(
      0,
      countdown - dt
    );

    if (Math.ceil(countdown) !== old) {

      playSound(countdown ? "countdown" : "go", 0.7);
      beep(
        countdown ? 500 : 900,
        0.13
      );

    }

    return;

  }

  elapsed += dt;

  const plats = maps[config.map].p;

  /* ------------------------------------
     POWER-UP SPAWNING
  ------------------------------------ */

  spawnClock -= dt;

  if (spawnClock <= 0) {

    spawnClock = 6 + Math.random() * 3;

    const pl = plats[

      1 + Math.floor(

        Math.random() *
        (plats.length - 1)

      )

    ];

    const types = [

      "Burst",
      "Scatter",
      "Heavy",
      "Shield",
      "Speed"

    ];

    crates.push({

      x: pl[0] +
        pl[2] *
        (0.2 + Math.random() * 0.6),

      y: pl[1] - 22,

      type: types[

        Math.floor(Math.random() * 5)

      ],

      age: 0

    });

    if (crates.length > 4) {

      crates.shift();

    }

  }

  /* ------------------------------------
     UPDATE ALL PLAYERS
  ------------------------------------ */

  for (const p of players) {

    if (p.lives <= 0) {

      continue;

    }

    // Respawn countdown

    if (p.respawn > 0) {

      p.respawn -= dt;

      if (p.respawn <= 0) {

        spawn(p);
        playSound("respawn", 0.6);

      }

      continue;

    }

    const wasGrounded = p.ground;

    // Update cooldowns and temporary effects

    p.cool = Math.max(0, p.cool - dt);

    p.pulse = Math.max(0, p.pulse - dt);

    p.inv = Math.max(0, p.inv - dt);

    p.hit = Math.max(0, p.hit - dt);

    p.boost = Math.max(0, p.boost - dt);

    p.shield = Math.max(0, p.shield - dt);

    p.kick = Math.max(
      0,
      (p.kick || 0) - dt * 8
    );

    let a;

    // Human player controls

    if (p.human) {

      const k = p.id === 0

        ? [
          "KeyA",
          "KeyD",
          "KeyW",
          "KeyF",
          "KeyG"
        ]

        : [
          "ArrowLeft",
          "ArrowRight",
          "ArrowUp",
          "KeyK",
          "KeyL"
        ];

      a = {

        move:

          (keys.has(k[1]) ? 1 : 0) -

          (keys.has(k[0]) ? 1 : 0),

        j: pressed.has(k[2]),

        f: keys.has(k[3]),

        s: pressed.has(k[4])

      };

    } else {

      a = ai(p, dt);

    }

    // Character direction

    if (a.move) {

      p.dir = Math.sign(a.move);

    }

    if (a.face) {

      p.dir = a.face;

    }

    if (a.j) jump(p);

    if (a.f) fire(p);

    if (a.s) pulse(p);

    /* --------------------------------
       MOVEMENT PHYSICS
    -------------------------------- */

    const speed = p.boost ? 330 : 245;

    p.vx += a.move * speed * 7 * dt;

    p.vx *= Math.pow(
      p.ground ? 0.025 : 0.23,
      dt
    );

    p.vx = Math.max(

      -1000,

      Math.min(1000, p.vx)

    );

    // Gravity

    p.vy += 1100 * dt;

    const prevY = p.y;

    p.x += p.vx * dt;

    p.y += p.vy * dt;

    p.ground = false;

    /* --------------------------------
       PLATFORM COLLISION
    -------------------------------- */

    for (const [x, y, w] of plats) {

      if (

        p.vy >= 0 &&

        prevY <= y + 2 &&

        p.y >= y &&

        p.x + 13 > x &&

        p.x - 13 < x + w

      ) {

        p.y = y;

        p.vy = 0;

        if (!wasGrounded) {

          playSound("land", 0.42);

        }

        p.ground = true;

        p.jumps = 2;

        break;

      }

    }

    // Update character animation

    p.phase += dt;

    p.run = Math.min(
      1,
      Math.abs(p.vx) / 200
    );

    /* --------------------------------
       FALLING AND LOSING LIVES
    -------------------------------- */

    if (

      p.y > H + 85 ||

      p.x < -125 ||

      p.x > W + 125

    ) {

      p.lives--;

      if (

        p.lastHit >= 0 &&

        players[p.lastHit]

      ) {

        players[p.lastHit].kos++;

      }

      burst(
        Math.max(
          20,
          Math.min(W - 20, p.x)
        ),

        Math.min(H - 15, p.y),

        "#ffcf80",

        20,

        200
      );

      playSound("fall", 0.75);
      beep(
        85,
        0.25,
        "sine",
        0.15
      );

      p.respawn = p.lives ? 1.15 : 0;

      continue;

    }

    /* --------------------------------
       POWER-UP COLLISION
    -------------------------------- */

    for (
      let i = crates.length - 1;
      i >= 0;
      i--
    ) {

      const c = crates[i];

      if (

        Math.hypot(

          c.x - p.x,

          c.y - (p.y - 24)

        ) < 34

      ) {

        if (c.type === "Shield") {

          p.shield = 10;

        } else if (c.type === "Speed") {

          p.boost = 7;

        } else {

          p.weapon = c.type;

          p.ammo = weapons[c.type].ammo;

        }

        burst(
          c.x,
          c.y,
          "#ffe590",
          14,
          100
        );

        playSound(
          c.type === "Shield" ? "shield" : "pickup",
          c.type === "Shield" ? 0.68 : 0.62
        );
        beep(
          800,
          0.1,
          "sine",
          0.1
        );

        crates.splice(i, 1);

      }

    }

  }

  /* ------------------------------------
     UPDATE PROJECTILES
  ------------------------------------ */

  for (
    let i = shots.length - 1;
    i >= 0;
    i--
  ) {

    const b = shots[i];

    const oldX = b.x;
    const oldY = b.y;

    b.x += b.vx * dt;

    b.y += b.vy * dt;

    b.life -= dt;

    let remove =

      b.life <= 0 ||

      b.x < -20 ||

      b.x > W + 20 ||

      b.y > H + 40 ||

      b.y < 0;

    // Detect projectile collisions

    for (const p of players) {

      if (remove) break;

      if (

        p.id === b.owner ||

        p.lives <= 0 ||

        p.respawn ||

        p.inv > 0

      ) {

        continue;

      }

      const dx = b.x - oldX;

      const dy = b.y - oldY;

      const t = Math.max(

        0,

        Math.min(

          1,

          (

            (p.x - oldX) * dx +

            (p.y - 27 - oldY) * dy

          ) /

          (dx * dx + dy * dy || 1)

        )

      );

      if (

        Math.abs(
          oldX + dx * t - p.x
        ) < 20 &&

        Math.abs(
          oldY + dy * t - (p.y - 27)
        ) < 26

      ) {

        hit(
          p,
          b.power,
          Math.sign(b.vx),
          b.owner
        );

        remove = true;

      }

    }

    if (remove) {

      shots.splice(i, 1);

    }

  }

  /* ------------------------------------
     UPDATE PARTICLES AND EFFECTS
  ------------------------------------ */

  for (const p of particles) {

    p.life -= dt;

    p.x += p.vx * dt;

    p.y += p.vy * dt;

    p.vy += 250 * dt;

  }

  particles = particles.filter(
    p => p.life > 0
  );

  for (const e of effects) {

    e.life -= dt;

    e.r += 420 * dt;

  }

  effects = effects.filter(
    e => e.life > 0
  );

  for (const c of crates) {

    c.age += dt;

  }

  crates = crates.filter(
    c => c.age < 18
  );

  shake = Math.max(
    0,
    shake - dt * 35
  );

  /* ------------------------------------
     WINNING AND LOSING CONDITIONS
  ------------------------------------ */

  const alive = players.filter(
    p => p.lives > 0
  );

  if (alive.length <= 1) {

    finish(

      alive[0] || null,

      "Last fighter standing"

    );

  } else if (

    config.limit &&

    elapsed >= config.limit

  ) {

    const max = Math.max(

      ...players.map(p => p.lives)

    );

    const top = players.filter(

      p => p.lives === max

    );

    finish(

      top.length === 1 ? top[0] : null,

      "Time limit reached"

    );

  }

}

/* ========================================
   24. MATCH RESULTS
======================================== */

function finish(winner, reason) {

  $("resultTitle").textContent =

    !winner

      ? "Draw!"

      : winner.human

        ? `Victory — ${winner.name}!`

        : "Defeat — CPU wins";

  $("resultSub").textContent =

    reason +

    (

      winner

        ? ` · ${winner.hero.name} wins the arena.`

        : reason === "Time limit reached"

          ? " · Equal remaining lives."

          : " · No fighters remaining."

    );

  $("resultRows").replaceChildren(

    ...[...players]

      .sort((a, b) =>

        b.lives - a.lives ||

        b.kos - a.kos

      )

      .map(p => {

        const d =
          document.createElement("div");

        const a =
          document.createElement("span");

        const b =
          document.createElement("span");

        a.textContent =
          `${p.name} · ${p.hero.name}`;

        b.textContent =
          `${p.lives} lives · ${p.kos} KOs`;

        d.append(a, b);

        return d;

      })

  );

  beep(

    winner && winner.human ? 880 : 180,

    0.5,

    "triangle",

    0.12

  );

  playMusic(
    winner && winner.human
      ? "victory"
      : "defeat"
  );

  show("results");

}

/* ========================================
   25. ARENA BACKGROUND
======================================== */

function background(map, t) {

  const g = ctx.createLinearGradient(
    0, 0, 0, H
  );

  g.addColorStop(0, map.sky[0]);

  g.addColorStop(1, map.sky[1]);

  ctx.fillStyle = g;

  ctx.fillRect(0, 0, W, H);

  // Background sun

  circle(
    ctx,
    760,
    125,
    74,
    "#ffffff19"
  );

  // Moving clouds

  for (let j = 0; j < 7; j++) {

    const x =
      ((j * 191 + t * 6) % 1180) - 100;

    const y = 95 + j % 3 * 53;

    ctx.fillStyle = "#ffffff16";

    ctx.beginPath();

    ctx.ellipse(
      x, y, 85, 19,
      0, 0, 7
    );

    ctx.fill();

  }

  // Distant mountains

  for (let j = 0; j < 12; j++) {

    const x = j * 94 - 40;

    const h =
      70 + Math.sin(j * 2.2) * 45;

    ctx.fillStyle = "#1324433b";

    ctx.beginPath();

    ctx.moveTo(x, H);

    ctx.lineTo(x + 15, H - h);

    ctx.lineTo(x + 60, H - h - 45);

    ctx.lineTo(x + 115, H);

    ctx.fill();

  }

  ctx.fillStyle = "#0b183633";

  ctx.fillRect(0, 477, W, 63);

}

/* ========================================
   26. PLATFORM DESIGN
======================================== */

function platforms(map) {

  for (const [x, y, w] of map.p) {

    // Platform shadow

    ctx.fillStyle = "#0b172c55";

    ctx.beginPath();

    ctx.moveTo(x + 5, y + 12);

    ctx.lineTo(x + w - 5, y + 12);

    ctx.lineTo(x + w - 30, y + 34);

    ctx.lineTo(x + 30, y + 34);

    ctx.fill();

    // Platform body

    rr(

      ctx,
      x, y, w, 20, 6,
      map.side,
      "#162842"

    );

    // Platform top

    rr(

      ctx,
      x, y, w, 6, 3,
      map.top

    );

    // Platform decorative lights

    for (

      let a = x + 20;

      a < x + w - 12;

      a += 45

    ) {

      rr(

        ctx,

        a, y + 9, 21, 4, 2,

        map.glow

      );

    }

  }

}

/* ========================================
   27. GAME RENDERING
======================================== */

function draw() {

  ctx.save();

  ctx.clearRect(0, 0, W, H);

  const m = maps[config?.map || 0];

  background(m, now);

  // Screen shake effect

  if (

    settings.shake &&

    !settings.reduced &&

    shake > 0 &&

    screen === "battle"

  ) {

    ctx.translate(

      (Math.random() - 0.5) * shake,

      (Math.random() - 0.5) * shake

    );

  }

  platforms(m);

  /* ------------------------------------
     MAIN MENU CHARACTER DISPLAY
  ------------------------------------ */

  if (

    screen === "menu" ||

    screen === "setup" ||

    !config

  ) {

    ctx.save();

    ctx.translate(706, 356);

    ctx.scale(2.2, 2.2);

    drawHero(

      ctx,

      -42,

      0,

      heroes[0],

      1,

      now,

      0,

      false,

      0.2

    );

    drawHero(

      ctx,

      40,

      0,

      heroes[1],

      -1,

      now,

      0,

      false,

      0.2

    );

    ctx.restore();

    ctx.restore();

    return;

  }

  /* ------------------------------------
     DRAW POWER-UP CRATES
  ------------------------------------ */

  for (const c of crates) {

    const y =
      c.y + Math.sin(now * 4 + c.x) * 4;

    ctx.shadowColor = "#ffe68a";

    ctx.shadowBlur = 12;

    rr(

      ctx,

      c.x - 13,

      y - 13,

      26,

      26,

      5,

      "#edb64f",

      "#684d29"

    );

    ctx.shadowBlur = 0;

    line(

      ctx,

      c.x - 10,

      y - 9,

      c.x + 10,

      y + 9,

      "#ffe5a7",

      2

    );

    line(

      ctx,

      c.x + 10,

      y - 9,

      c.x - 10,

      y + 9,

      "#ffe5a7",

      2

    );

    ctx.fillStyle = "#fff";

    ctx.font = "bold 10px system-ui";

    ctx.textAlign = "center";

    ctx.fillText(
      c.type,
      c.x,
      y - 17
    );

  }

  /* ------------------------------------
     DRAW PROJECTILES
  ------------------------------------ */

  for (const b of shots) {

    line(

      ctx,

      b.x - b.vx * 0.035,

      b.y - b.vy * 0.035,

      b.x,

      b.y,

      b.color,

      b.r * 1.4

    );

    circle(
      ctx,
      b.x,
      b.y,
      b.r,
      "#fff"
    );

  }

  /* ------------------------------------
     DRAW CHARACTERS
  ------------------------------------ */

  for (const p of players) {

    if (
      p.lives <= 0 ||
      p.respawn > 0
    ) {

      continue;

    }

    // Shield effect

    if (p.shield > 0) {

      ctx.strokeStyle = "#96ffff";

      ctx.lineWidth = 3;

      ctx.beginPath();

      ctx.ellipse(

        p.x,

        p.y - 27,

        32,

        39,

        0,

        0,

        7

      );

      ctx.stroke();

    }

    // Invincibility flashing effect

    ctx.globalAlpha =

      p.inv > 0 &&

        Math.floor(p.inv * 10) % 2 === 0

        ? 0.55 : 1;

    drawHero(

      ctx,

      p.x,

      p.y,

      p.hero,

      p.dir,

      p.phase,

      p.ground ? p.run : 0,

      !p.ground,

      p.kick,

      p.hit

    );

    ctx.globalAlpha = 1;

    // Character name

    ctx.font = "bold 11px system-ui";

    ctx.textAlign = "center";

    ctx.fillStyle = "#fff";

    ctx.fillText(

      p.name,

      p.x,

      p.y - 72

    );

    // Impact bar background

    ctx.fillStyle = "#102038";

    ctx.fillRect(

      p.x - 19,

      p.y - 67,

      38,

      4

    );

    // Impact bar fill

    ctx.fillStyle = p.hero.color;

    ctx.fillRect(

      p.x - 19,

      p.y - 67,

      38 * Math.min(1, p.impact / 150),

      4

    );

  }

  /* ------------------------------------
     DRAW ENERGY SHOCKWAVES
  ------------------------------------ */

  for (const e of effects) {

    ctx.globalAlpha = e.life / e.max;

    ctx.strokeStyle = e.color;

    ctx.lineWidth = 7;

    ctx.beginPath();

    ctx.arc(
      e.x,
      e.y,
      e.r,
      0,
      7
    );

    ctx.stroke();

  }

  ctx.globalAlpha = 1;

  /* ------------------------------------
     DRAW PARTICLE EFFECTS
  ------------------------------------ */

  for (const p of particles) {

    ctx.globalAlpha = Math.min(

      1,

      p.life / 0.3

    );

    circle(

      ctx,

      p.x,

      p.y,

      p.r,

      p.color

    );

  }

  ctx.globalAlpha = 1;

  ctx.restore();

  /* ------------------------------------
     DRAW GAME HUD
  ------------------------------------ */

  const w = Math.min(
    199,
    740 / players.length
  );

  players.forEach((p, i) => {

    const x = 13 + i * (w + 6);

    // HUD panel

    rr(

      ctx,

      x,

      12,

      w,

      58,

      9,

      "#101c34df",

      "#ffffff28"

    );

    // Character color icon

    circle(

      ctx,

      x + 17,

      29,

      7,

      p.hero.color

    );

    ctx.textAlign = "left";

    ctx.font = "bold 12px system-ui";

    ctx.fillStyle = "#fff";

    ctx.fillText(

      `${p.name} · ${p.hero.name}`,

      x + 30,

      33

    );

    // Lives and impact percentage

    ctx.font = "11px system-ui";

    ctx.fillStyle = p.lives

      ? p.hero.accent

      : "#a6b2c9";

    ctx.fillText(

      p.lives

        ? `${"● ".repeat(p.lives)}  ${Math.round(p.impact)}%`

        : "ELIMINATED",

      x + 12,

      48

    );

    // Weapon, ammo, and special attack

    ctx.fillStyle = "#c2cde4";

    ctx.font = "10px system-ui";

    ctx.fillText(

      `${p.weapon} ${Number.isFinite(p.ammo) ? p.ammo : "∞"} · Pulse ${p.pulse > 0 ? p.pulse.toFixed(1) + "s" : "ready"}`,

      x + 12,

      62

    );

  });

  /* ------------------------------------
     MATCH TIMER
  ------------------------------------ */

  ctx.textAlign = "center";

  ctx.font = "bold 14px system-ui";

  ctx.fillStyle = "#fff";

  const t = config.limit

    ? Math.max(
      0,
      Math.ceil(config.limit - elapsed)
    )

    : Math.floor(elapsed);

  ctx.fillText(

    `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`,

    W / 2,

    91

  );

  /* ------------------------------------
     BATTLE COUNTDOWN
  ------------------------------------ */

  if (countdown > 0) {

    ctx.fillStyle = "#10192d66";

    ctx.fillRect(0, 0, W, H);

    ctx.font = "950 90px system-ui";

    ctx.fillStyle = "#fff";

    ctx.textAlign = "center";

    ctx.fillText(

      countdown < 0.35

        ? "GO!"

        : Math.ceil(countdown - 0.3),

      W / 2,

      H / 2 + 30

    );

  }

}

/* ========================================
   28. MAIN GAME LOOP
======================================== */

function loop(ms) {

  now = ms / 1000;

  const dt = Math.min(

    0.033,

    (ms - (last || ms)) / 1000

  );

  last = ms;

  if (screen === "battle") {

    update(dt);

  }

  pressed.clear();

  draw();

  requestAnimationFrame(loop);

}

requestAnimationFrame(loop);