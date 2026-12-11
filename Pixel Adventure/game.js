"use strict";

const canvas = document.getElementById("game");
const context = canvas.getContext("2d");
const previewCanvas = document.getElementById("avatarPreview");
const previewContext = previewCanvas.getContext("2d");
const gameMenu = document.getElementById("gameMenu");
const gameMessage = document.getElementById("gameMessage");
const sceneLabel = document.getElementById("sceneLabel");
const sceneProgress = document.getElementById("sceneProgress");
const levelTitle = document.getElementById("levelTitle");
const levelEyebrow = document.getElementById("levelEyebrow");
const difficultyBadge = document.getElementById("difficultyBadge");
const livesLabel = document.getElementById("livesLabel");
const scoreLabel = document.getElementById("scoreLabel");
const fruitCount = document.getElementById("fruitCount");
const collectible = document.querySelector(".collectible");
const sceneToast = document.getElementById("sceneToast");
const pauseButton = document.getElementById("pauseGame");
const menuPrimary = document.getElementById("menuPrimary");
const menuSecondary = document.getElementById("menuSecondary");
const menuTertiary = document.getElementById("menuTertiary");
const menuTip = document.getElementById("menuTip");
const characterPicker = document.getElementById("characterPicker");
const difficultyPicker = document.getElementById("difficultyPicker");
const levelGridWrap = document.getElementById("levelGridWrap");
const levelGrid = document.getElementById("levelGrid");
const assetGuide = document.getElementById("assetGuide");
const guideOpen = document.getElementById("guideOpen");
const guideImage = document.getElementById("guideImage");
const guideToggle = document.getElementById("guideToggle");
const guideClose = document.getElementById("guideClose");
const sceneWidth = canvas.width;
const sceneHeight = canvas.height;
const levelCount = 50;
const frameDuration = 50;
const tileSize = 48;
const floorY = 492;
const gravity = 1850;
const maxSpeed = 285;
const jumpSpeed = 690;

const characters = [
  { name: "Virtual Guy", folder: "Virtual Guy" },
  { name: "Mask Dude", folder: "Mask Dude" },
  { name: "Ninja Frog", folder: "Ninja Frog" },
  { name: "Pink Man", folder: "Pink Man" }
];

const animationFiles = {
  idle: "Idle (32x32).png",
  run: "Run (32x32).png",
  jump: "Jump (32x32).png",
  fall: "Fall (32x32).png",
  doubleJump: "Double Jump (32x32).png",
  wallJump: "Wall Jump (32x32).png",
  hit: "Hit (32x32).png"
};

const fruitTypes = ["Apple", "Bananas", "Cherries", "Kiwi", "Melon", "Orange", "Pineapple", "Strawberry"];
const difficultySettings = {
  easy: { name: "Easy", lives: 6, gap: [50, 86], step: 32, platform: [188, 240], hazards: 0.13, sections: 7, jump: 730 },
  medium: { name: "Medium", lives: 4, gap: [70, 108], step: 50, platform: [164, 220], hazards: 0.29, sections: 9, jump: 690 },
  hard: { name: "Hard", lives: 2, gap: [88, 128], step: 64, platform: [142, 194], hazards: 0.48, sections: 11, jump: 660 }
};

const biomes = [
  { name: "Green Hills", background: "backgroundGreen", tint: "#b9e8f4", hills: ["#92d0ca", "#76b7a9"], terrain: [96, 0] },
  { name: "Amber Canyon", background: "backgroundBrown", tint: "#f6d5aa", hills: ["#e6b887", "#d59968"], terrain: [96, 48] },
  { name: "Frosty Peaks", background: "backgroundBlue", tint: "#c5e8f2", hills: ["#9ec9da", "#75a9c5"], terrain: [0, 0] },
  { name: "Berry Heights", background: "backgroundPink", tint: "#f3c8dc", hills: ["#e2a8c7", "#c77fae"], terrain: [96, 96] },
  { name: "Twilight Woods", background: "backgroundPurple", tint: "#d4c7f5", hills: ["#b6a8df", "#9289c7"], terrain: [0, 128] },
  { name: "Cloudstone Ruins", background: "backgroundGray", tint: "#d1dce5", hills: ["#aebecb", "#8699a9"], terrain: [272, 48] },
  { name: "Sunburst Sands", background: "backgroundYellow", tint: "#ffe6a4", hills: ["#f3d37e", "#d5ad55"], terrain: [272, 128] }
];

const assetPaths = {
  backgroundBlue: "Background/Blue.png",
  backgroundBrown: "Background/Brown.png",
  backgroundGray: "Background/Gray.png",
  backgroundGreen: "Background/Green.png",
  backgroundPink: "Background/Pink.png",
  backgroundPurple: "Background/Purple.png",
  backgroundYellow: "Background/Yellow.png",
  terrain: "Terrain/Terrain (16x16).png",
  start: "Items/Checkpoints/Start/Start (Idle).png",
  startMoving: "Items/Checkpoints/Start/Start (Moving) (64x64).png",
  appearing: "Main Characters/Appearing (96x96).png",
  disappearing: "Main Characters/Desappearing (96x96).png",
  checkpointIdle: "Items/Checkpoints/Checkpoint/Checkpoint (Flag Idle)(64x64).png",
  checkpointOut: "Items/Checkpoints/Checkpoint/Checkpoint (Flag Out) (64x64).png",
  checkpointEmpty: "Items/Checkpoints/Checkpoint/Checkpoint (No Flag).png",
  finish: "Items/Checkpoints/End/End (Idle).png",
  finishPressed: "Items/Checkpoints/End/End (Pressed) (64x64).png",
  shadow: "Other/Shadow.png",
  dust: "Other/Dust Particle.png",
  confetti: "Other/Confetti (16x16).png",
  transition: "Other/Transition.png",
  spikes: "Traps/Spikes/Idle.png",
  fireOn: "Traps/Fire/On (16x32).png",
  fireOff: "Traps/Fire/Off.png",
  fireHit: "Traps/Fire/Hit (16x32).png",
  sawOn: "Traps/Saw/On (38x38).png",
  sawOff: "Traps/Saw/Off.png",
  sawChain: "Traps/Saw/Chain.png",
  spikedBall: "Traps/Spiked Ball/Spiked Ball.png",
  spikedBallChain: "Traps/Spiked Ball/Chain.png",
  arrowIdle: "Traps/Arrow/Idle (18x18).png",
  arrowHit: "Traps/Arrow/Hit (18x18).png",
  fanOn: "Traps/Fan/On (24x8).png",
  fanOff: "Traps/Fan/Off.png",
  trampolineIdle: "Traps/Trampoline/Idle.png",
  trampolineJump: "Traps/Trampoline/Jump (28x28).png",
  fallingOn: "Traps/Falling Platforms/On (32x10).png",
  fallingOff: "Traps/Falling Platforms/Off.png",
  platformBrown: "Traps/Platforms/Brown On (32x8).png",
  platformGray: "Traps/Platforms/Grey On (32x8).png",
  platformChain: "Traps/Platforms/Chain.png",
  blockIdle: "Traps/Blocks/Idle.png",
  blockHitSide: "Traps/Blocks/HitSide (22x22).png",
  blockHitTop: "Traps/Blocks/HitTop (22x22).png",
  blockPart1: "Traps/Blocks/Part 1 (22x22).png",
  blockPart2: "Traps/Blocks/Part 2 (22x22).png",
  rockIdle: "Traps/Rock Head/Idle.png",
  rockBlink: "Traps/Rock Head/Blink (42x42).png",
  rockTopHit: "Traps/Rock Head/Top Hit (42x42).png",
  rockBottomHit: "Traps/Rock Head/Bottom Hit (42x42).png",
  rockLeftHit: "Traps/Rock Head/Left Hit (42x42).png",
  rockRightHit: "Traps/Rock Head/Right Hit (42x42).png",
  spikeHeadIdle: "Traps/Spike Head/Idle.png",
  spikeHeadBlink: "Traps/Spike Head/Blink (54x52).png",
  spikeHeadTopHit: "Traps/Spike Head/Top Hit (54x52).png",
  spikeHeadBottomHit: "Traps/Spike Head/Bottom Hit (54x52).png",
  spikeHeadLeftHit: "Traps/Spike Head/Left Hit (54x52).png",
  spikeHeadRightHit: "Traps/Spike Head/Right Hit (54x52).png",
  mudIceTile: "Traps/Sand Mud Ice/Sand Mud Ice (16x6).png",
  sandParticle: "Traps/Sand Mud Ice/Sand Particle.png",
  mudParticle: "Traps/Sand Mud Ice/Mud Particle.png",
  iceParticle: "Traps/Sand Mud Ice/Ice Particle.png"
};

characters.forEach((character, heroIndex) => {
  Object.entries(animationFiles).forEach(([animation, filename]) => {
    assetPaths[`hero${heroIndex}_${animation}`] = `Main Characters/${character.folder}/${filename}`;
  });
});

fruitTypes.forEach((fruit) => {
  assetPaths[`fruit_${fruit.toLowerCase()}`] = `Items/Fruits/${fruit}.png`;
});
assetPaths.fruitCollected = "Items/Fruits/Collected.png";

for (let boxIndex = 1; boxIndex <= 3; boxIndex += 1) {
  assetPaths[`box${boxIndex}Idle`] = `Items/Boxes/Box${boxIndex}/Idle.png`;
  assetPaths[`box${boxIndex}Hit`] = `Items/Boxes/Box${boxIndex}/Hit (28x24).png`;
  assetPaths[`box${boxIndex}Break`] = `Items/Boxes/Box${boxIndex}/Break.png`;
}

const assets = {};
const keys = new Set();
const particles = [];
const projectiles = [];
const player = {
  x: 48, y: floorY - 36, width: 28, height: 36,
  velocityX: 0, velocityY: 0, facing: 1, grounded: true,
  checkpointX: 48, checkpointY: floorY - 36, coyoteTime: 0.12,
  jumpBuffer: 0, jumpCount: 0, wallSide: 0, standingPlatformId: null,
  invulnerable: 0, animation: "idle", animationFrame: 0, animationTimer: 0
};

let difficulty = "easy";
let currentLevel = 1;
let levelData;
let heroIndex = 0;
let cameraX = 0;
let lastTime = 0;
let levelTime = 0;
let lives = difficultySettings[difficulty].lives;
let score = 0;
let collected = new Set();
let active = false;
let started = false;
let paused = true;
let menuMode = "start";
let finished = false;
let toastTimer;
let shakeTime = 0;
let shakeStrength = 0;
let audioContext;
let soundEnabled = true;
let showingEnemyGuide = true;
let confetti = [];

function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function randomInt(random, min, max) {
  return min + Math.floor(random() * (max - min + 1));
}

function createLevel(number, mode) {
  const settings = difficultySettings[mode];
  const biome = biomes[(number - 1) % biomes.length];
  const random = seededRandom(number * 7919 + Object.keys(difficultySettings).indexOf(mode) * 104729);
  const progression = Math.floor((number - 1) / 8);
  const sections = settings.sections + Math.min(9, progression);
  const platforms = [];
  const movingPlatforms = [];
  const hazards = [];
  const springs = [];
  const fans = [];
  const boxes = [];
  const fruits = [];
  const start = { x: 16, y: floorY, width: 304, depth: sceneHeight - floorY, kind: "terrain", id: "ground-start" };
  platforms.push(start);
  let previous = start;

  for (let index = 1; index <= sections; index += 1) {
    const gapGrowth = Math.min(20, progression * 2);
    const gap = randomInt(random, settings.gap[0] + gapGrowth, settings.gap[1] + gapGrowth);
    const width = index === sections ? 370 : randomInt(random, Math.max(130, settings.platform[0] - progression * 2), settings.platform[1]);
    const x = previous.x + previous.width + gap;
    const heightChange = randomInt(random, -settings.step, settings.step);
    const y = index === sections ? floorY : Math.max(floorY - 152, Math.min(floorY - 12, previous.y + heightChange));
    const platform = {
      x, y, width, depth: y >= floorY - 8 ? sceneHeight - y : 48,
      kind: "terrain", id: `ground-${index}`
    };
    platforms.push(platform);

    if (index > 1 && index < sections && random() < Math.min(0.78, settings.hazards + progression * 0.018)) {
      const trapTypes = ["spikes", "fire", "saw", "ball", "arrow", "rock", "spikeHead"];
      const type = trapTypes[randomInt(random, 0, trapTypes.length - 1)];
      const margin = type === "spikeHead" ? 56 : 38;
      hazards.push({
        type,
        x: platform.x + randomInt(random, margin, Math.max(margin, platform.width - margin)),
        surfaceY: platform.y,
        phase: random() * Math.PI * 2,
        timer: 0.7 + random() * 2
      });
    }

    if (index > 1 && index < sections && index % 4 === 2) {
      springs.push({ x: platform.x + platform.width / 2 - 14, y: platform.y - 27, activeUntil: 0 });
    }
    if (index > 1 && index < sections && index % 5 === 1) {
      fans.push({ x: platform.x + platform.width / 2 - 22, y: platform.y - 14, phase: random() * Math.PI * 2 });
    }
    if (index > 1 && index < sections && index % 3 === 0) {
      const gapMidpoint = previous.x + previous.width + gap / 2;
      const modeType = random() > 0.45 ? "moving" : "falling";
      const platformY = Math.min(previous.y, platform.y) - randomInt(random, 44, 72);
      movingPlatforms.push({
        id: `special-${index}`,
        kind: modeType,
        x: gapMidpoint - 58,
        previousX: gapMidpoint - 58,
        baseX: gapMidpoint - 58,
        y: platformY,
        baseY: platformY,
        width: 116,
        depth: 12,
        phase: random() * Math.PI * 2,
        range: randomInt(random, 28, 54),
        triggered: false,
        dropSpeed: 0,
        resetTimer: 0
      });
    }
    if (index > 1 && index < sections && index % 3 === 1) {
      boxes.push({
        x: platform.x + randomInt(random, 22, Math.max(22, platform.width - 44)),
        y: platform.y - 25,
        variant: randomInt(random, 1, 3),
        hitAt: -1,
        broken: false
      });
    }
    previous = platform;
  }

  const fruitCountForLevel = 5 + Math.min(4, Math.floor((number - 1) / 12));
  for (let index = 0; index < fruitCountForLevel; index += 1) {
    const segment = Math.min(sections - 1, 1 + Math.floor((index + 0.5) * (sections - 1) / fruitCountForLevel));
    const platform = platforms[segment];
    fruits.push({
      x: platform.x + randomInt(random, 26, Math.max(26, platform.width - 46)),
      y: platform.y - randomInt(random, 58, 104),
      type: fruitTypes[(index + number + randomInt(random, 0, fruitTypes.length - 1)) % fruitTypes.length],
      phase: random() * Math.PI * 2
    });
  }

  const checkpointIndexes = mode === "hard" ? [Math.floor(sections / 3), Math.floor(sections * 2 / 3)] : [Math.floor(sections / 2)];
  const checkpoints = checkpointIndexes.map((section) => {
    const platform = platforms[Math.max(1, Math.min(sections, section))];
    return { x: platform.x + 18, y: platform.y - 64, platformY: platform.y, active: false };
  });

  const finishX = previous.x + previous.width - 88;
  return {
    number,
    biome,
    name: `${biome.name} · Stage ${String(number).padStart(2, "0")}`,
    worldWidth: previous.x + previous.width + 32,
    platforms,
    movingPlatforms,
    hazards,
    springs,
    fans,
    boxes,
    fruits,
    checkpoints,
    finishX,
    startY: floorY - player.height
  };
}

levelData = createLevel(currentLevel, difficulty);

function loadImage(name, path) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve([name, image]);
    image.onerror = () => reject(new Error(`Could not load game asset: assests/${path}`));
    image.src = `assests/${path}`;
  });
}

async function loadAssetManifest() {
  const entries = Object.entries(assetPaths);
  for (let index = 0; index < entries.length; index += 4) {
    const batch = await Promise.all(entries.slice(index, index + 4).map(([name, path]) => loadImage(name, path)));
    batch.forEach(([name, image]) => { assets[name] = image; });
  }
}

function currentBiome() {
  return levelData.biome;
}

function heroAsset(animation) {
  return assets[`hero${heroIndex}_${animation}`];
}

function allPlatforms() {
  return levelData.platforms.concat(levelData.movingPlatforms.filter((platform) => !platform.hidden));
}

function frameImage(targetContext, image, frameWidth, frameHeight, frameIndex, x, y, width, height, flip) {
  const frameCount = Math.max(1, Math.floor(image.width / frameWidth));
  const frame = ((frameIndex % frameCount) + frameCount) % frameCount;
  targetContext.save();
  targetContext.imageSmoothingEnabled = false;
  if (flip) {
    targetContext.translate(x + width, y);
    targetContext.scale(-1, 1);
    targetContext.drawImage(image, frame * frameWidth, 0, frameWidth, frameHeight, 0, 0, width, height);
  } else {
    targetContext.drawImage(image, frame * frameWidth, 0, frameWidth, frameHeight, x, y, width, height);
  }
  targetContext.restore();
}

function updateLabels() {
  const biome = currentBiome();
  const settings = difficultySettings[difficulty];
  sceneLabel.textContent = biome.name;
  sceneProgress.textContent = `LEVEL ${String(currentLevel).padStart(2, "0")} / ${levelCount}`;
  levelEyebrow.textContent = `LEVEL ${String(currentLevel).padStart(2, "0")} · ${difficulty.toUpperCase()}`;
  levelTitle.textContent = levelData.name;
  difficultyBadge.textContent = difficulty.toUpperCase();
  livesLabel.textContent = `♥ ${lives}`;
  scoreLabel.textContent = `SCORE ${String(score).padStart(5, "0")}`;
  fruitCount.textContent = `${collected.size} / ${levelData.fruits.length}`;
  document.querySelectorAll(".difficulty-option").forEach((button) => {
    button.classList.toggle("selected", button.dataset.difficulty === difficulty);
  });
  document.querySelectorAll(".level-card").forEach((button) => {
    button.classList.toggle("selected", Number(button.dataset.level) === currentLevel);
  });
  if (!settings) throw new Error(`Unknown difficulty: ${difficulty}`);
}

function showToast(text) {
  sceneToast.textContent = text;
  sceneToast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => sceneToast.classList.remove("visible"), 1650);
}

function showMenu(mode) {
  menuMode = mode;
  paused = true;
  keys.clear();
  gameMenu.hidden = false;
  gameMenu.dataset.mode = mode;
  const eyebrow = document.getElementById("menuEyebrow");
  const title = document.getElementById("menuTitle");
  const copy = document.getElementById("menuCopy");
  const primaryIcon = menuPrimary.querySelector("img");
  const primaryText = menuPrimary.querySelector("span");
  const secondaryIcon = menuSecondary.querySelector("img");
  const secondaryText = menuSecondary.querySelector("span");
  const showPicker = mode === "start";
  difficultyPicker.hidden = !(mode === "start" || mode === "levels");
  characterPicker.hidden = !showPicker;
  levelGridWrap.hidden = mode !== "levels";
  assetGuide.hidden = mode !== "guide";
  guideOpen.hidden = mode !== "start";
  menuTip.hidden = mode === "levels" || mode === "guide";
  menuPrimary.hidden = mode === "guide";
  menuSecondary.hidden = mode === "levels" || mode === "guide";
  menuTertiary.hidden = !(mode === "paused" || mode === "complete" || mode === "gameover");
  pauseButton.setAttribute("aria-label", mode === "paused" ? "Resume game" : "Pause game");
  pauseButton.title = mode === "paused" ? "Resume game" : "Pause game";

  if (mode === "start") {
    eyebrow.textContent = "50 STAGES · 7 WORLDS · 4 HEROES";
    title.textContent = "Choose your adventure";
    copy.textContent = "Pick a difficulty and hero. Collect fruit, dodge traps, and make it to the finish!";
    primaryIcon.src = "assests/Menu/Buttons/Play.png";
    primaryText.textContent = "Start level";
    secondaryIcon.src = "assests/Menu/Buttons/Levels.png";
    secondaryText.textContent = "Choose from 50 levels";
    menuSecondary.hidden = false;
    menuTip.innerHTML = '<kbd>←</kbd><kbd>→</kbd> move <span>·</span> <kbd>↑</kbd> jump <span>·</span> jump again in midair';
  } else if (mode === "levels") {
    eyebrow.textContent = "THE PIXEL WORLD MAP";
    title.textContent = "Pick a level";
    copy.textContent = "Every stage is playable. Try a new difficulty to change the course and its hazards.";
    primaryIcon.src = "assests/Menu/Buttons/Back.png";
    primaryText.textContent = "Back to menu";
  } else if (mode === "paused") {
    eyebrow.textContent = "TAKE A BREATHER";
    title.textContent = "Adventure paused";
    copy.textContent = `Stage ${currentLevel} · ${difficultySettings[difficulty].name} · ${collected.size} fruit collected`;
    primaryIcon.src = "assests/Menu/Buttons/Play.png";
    primaryText.textContent = "Resume game";
    secondaryIcon.src = "assests/Menu/Buttons/Restart.png";
    secondaryText.textContent = "Restart level";
    menuTertiary.textContent = "Choose a level";
    menuTip.innerHTML = '<kbd>Esc</kbd> resume <span>·</span> jump again in midair';
  } else if (mode === "complete") {
    eyebrow.textContent = currentLevel === levelCount ? "YOU BEAT ALL 50 STAGES!" : "LEVEL COMPLETE";
    title.textContent = currentLevel === levelCount ? "Pixel champion!" : "Beautifully done!";
    copy.textContent = `You found ${collected.size} of ${levelData.fruits.length} fruit and scored ${score} points.`;
    primaryIcon.src = currentLevel === levelCount ? "assests/Menu/Buttons/Play.png" : "assests/Menu/Buttons/Next.png";
    primaryText.textContent = currentLevel === levelCount ? "Play again" : "Next level";
    secondaryIcon.src = "assests/Menu/Buttons/Restart.png";
    secondaryText.textContent = "Replay this level";
    menuTertiary.textContent = "Choose a level";
  } else if (mode === "gameover") {
    eyebrow.textContent = "TRY ANOTHER ROUTE";
    title.textContent = "Out of hearts!";
    copy.textContent = `Stage ${currentLevel} is ready for another try. Pick an easier mode or restart.`;
    primaryIcon.src = "assests/Menu/Buttons/Restart.png";
    primaryText.textContent = "Try again";
    secondaryIcon.src = "assests/Menu/Buttons/Levels.png";
    secondaryText.textContent = "Choose a level";
    menuTertiary.textContent = "Change difficulty";
  } else if (mode === "guide") {
    eyebrow.textContent = "YOUR SPRITE COLLECTION";
    title.textContent = "Field guide";
    copy.textContent = "A peek at the wonderful characters and scenes packed into your asset collection.";
  }
}

function hideMenu() {
  gameMenu.hidden = true;
  paused = false;
  keys.clear();
  pauseButton.setAttribute("aria-label", "Pause game");
  pauseButton.title = "Pause game";
  canvas.focus({ preventScroll: true });
}

function resetPlayer() {
  keys.clear();
  player.x = 48;
  player.y = levelData.startY;
  player.velocityX = 0;
  player.velocityY = 0;
  player.facing = 1;
  player.checkpointX = 48;
  player.checkpointY = levelData.startY;
  player.coyoteTime = 0.12;
  player.jumpBuffer = 0;
  player.jumpCount = 0;
  player.wallSide = 0;
  player.standingPlatformId = null;
  player.invulnerable = 0;
  player.grounded = true;
  player.animation = "idle";
  player.animationFrame = 0;
  player.animationTimer = 0;
  cameraX = 0;
  levelTime = 0;
  shakeTime = 0;
  particles.length = 0;
  projectiles.length = 0;
  confetti = [];
  levelData.movingPlatforms.forEach((platform) => {
    platform.x = platform.baseX;
    platform.previousX = platform.baseX;
    platform.y = platform.baseY;
    platform.triggered = false;
    platform.dropSpeed = 0;
    platform.resetTimer = 0;
    platform.hidden = false;
  });
  levelData.hazards.forEach((hazard) => { hazard.timer = 1 + hazard.phase; });
  levelData.checkpoints.forEach((checkpoint) => { checkpoint.active = false; });
  levelData.boxes.forEach((box) => { box.hitAt = -1; box.broken = false; });
  levelData.springs.forEach((spring) => { spring.activeUntil = 0; });
}

function startLevel(number, begin = true) {
  currentLevel = Math.max(1, Math.min(levelCount, number));
  levelData = createLevel(currentLevel, difficulty);
  collected.clear();
  lives = difficultySettings[difficulty].lives;
  finished = false;
  resetPlayer();
  updateLabels();
  if (begin) {
    started = true;
    pauseButton.disabled = false;
    hideMenu();
    showToast(`${levelData.name} · ${difficultySettings[difficulty].name}`);
    playSound("start");
  }
}

function selectLevel(number) {
  startLevel(number, true);
}

function setDifficulty(value) {
  if (!difficultySettings[value]) return;
  difficulty = value;
  levelData = createLevel(currentLevel, difficulty);
  lives = difficultySettings[difficulty].lives;
  collected.clear();
  resetPlayer();
  updateLabels();
  if (menuMode === "levels") renderLevelGrid();
}

function changeLevel(direction) {
  const previousMenu = menuMode;
  const nextLevel = ((currentLevel - 1 + direction + levelCount) % levelCount) + 1;
  startLevel(nextLevel, started && !paused);
  if (started && paused) {
    showMenu(previousMenu === "start" ? "start" : previousMenu === "levels" ? "levels" : "paused");
  }
}

function renderLevelGrid() {
  levelGrid.replaceChildren();
  for (let level = 1; level <= levelCount; level += 1) {
    const button = document.createElement("button");
    const image = document.createElement("img");
    const number = String(level).padStart(2, "0");
    button.type = "button";
    button.className = "level-card";
    button.dataset.level = String(level);
    button.setAttribute("aria-label", `Play level ${level}`);
    button.title = `Level ${level}`;
    image.src = `assests/Menu/Levels/${number}.png`;
    image.alt = "";
    image.loading = "lazy";
    const label = document.createElement("span");
    label.textContent = number;
    button.append(image, label);
    button.addEventListener("click", () => selectLevel(level));
    levelGrid.append(button);
  }
  updateLabels();
}

function chooseHero(direction) {
  heroIndex = (heroIndex + direction + characters.length) % characters.length;
  document.getElementById("heroName").textContent = characters[heroIndex].name;
  document.getElementById("heroPosition").textContent = `HERO ${heroIndex + 1} / ${characters.length}`;
  drawAvatarPreview(performance.now());
}

function spawnParticles(x, y, count, color, spread, upwardSpeed, size, useConfetti = false) {
  for (let index = 0; index < count; index += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 25 + Math.random() * spread;
    particles.push({
      x, y,
      velocityX: Math.cos(angle) * speed,
      velocityY: -Math.random() * upwardSpeed,
      life: 0.3 + Math.random() * 0.35,
      maxLife: 0.65,
      size: size * (0.65 + Math.random() * 0.7),
      color,
      useConfetti,
      frame: Math.floor(Math.random() * 8)
    });
  }
}

function playSound(type) {
  if (!soundEnabled) return;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  if (!audioContext) audioContext = new AudioContextClass();
  if (audioContext.state === "suspended") audioContext.resume();
  const tones = { jump: [440, 620], fruit: [660, 880], hit: [180, 110], start: [392, 523], win: [523, 659, 784] };
  const sequence = tones[type] || tones.jump;
  sequence.forEach((frequency, index) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const start = audioContext.currentTime + index * 0.07;
    oscillator.type = "square";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.035, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.095);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(start);
    oscillator.stop(start + 0.1);
  });
}

function updateSpecialPlatforms(delta, now) {
  for (const platform of levelData.movingPlatforms) {
    platform.previousX = platform.x;
    if (platform.kind === "moving") {
      platform.x = platform.baseX + Math.sin(now * 1.65 + platform.phase) * platform.range;
    } else if (platform.hidden) {
      platform.resetTimer -= delta;
      if (platform.resetTimer <= 0) {
        platform.y = platform.baseY;
        platform.triggered = false;
        platform.hidden = false;
        platform.dropSpeed = 0;
      }
    } else if (platform.triggered) {
      if (platform.resetTimer > 0) {
        platform.resetTimer -= delta;
      } else {
        platform.dropSpeed += 1200 * delta;
        platform.y += platform.dropSpeed * delta;
        if (platform.y > sceneHeight + 40) {
          platform.hidden = true;
          platform.resetTimer = 2.4;
        }
      }
    }
    if (player.grounded && player.standingPlatformId === platform.id) {
      player.x += platform.x - platform.previousX;
    }
  }
}

function spawnArrow(hazard) {
  const direction = player.x < hazard.x ? -1 : 1;
  projectiles.push({
    x: hazard.x,
    y: hazard.surfaceY - 30,
    velocityX: direction * 250,
    direction,
    life: 4,
    hit: false
  });
}

function updateArrowTraps(delta) {
  for (const hazard of levelData.hazards) {
    if (hazard.type !== "arrow") continue;
    hazard.timer -= delta;
    if (hazard.timer <= 0) {
      spawnArrow(hazard);
      hazard.timer = 2.2 + hazard.phase % 1.4;
    }
  }
}

function updateProjectiles(delta) {
  for (let index = projectiles.length - 1; index >= 0; index -= 1) {
    const projectile = projectiles[index];
    projectile.x += projectile.velocityX * delta;
    projectile.life -= delta;
    if (!projectile.hit && player.invulnerable <= 0 &&
      player.x < projectile.x + 16 && player.x + player.width > projectile.x - 16 &&
      player.y < projectile.y + 16 && player.y + player.height > projectile.y - 8) {
      projectile.hit = true;
      projectile.life = 0.12;
      takeDamage();
    }
    if (projectile.life <= 0 || projectile.x < cameraX - 100 || projectile.x > cameraX + sceneWidth + 100) {
      projectiles.splice(index, 1);
    }
  }
}

function update(delta) {
  if (!started || paused || finished) return;
  levelTime += delta;
  player.invulnerable = Math.max(0, player.invulnerable - delta);
  updateSpecialPlatforms(delta, levelTime);

  const left = keys.has("ArrowLeft") || keys.has("a") || keys.has("A");
  const right = keys.has("ArrowRight") || keys.has("d") || keys.has("D");
  const direction = (right ? 1 : 0) - (left ? 1 : 0);
  const wasGrounded = player.grounded;
  if (wasGrounded) player.coyoteTime = 0.12;
  else player.coyoteTime = Math.max(0, player.coyoteTime - delta);

  const targetVelocity = direction * maxSpeed;
  const acceleration = direction ? (player.grounded ? 2100 : 1350) : (player.grounded ? 2350 : 520);
  player.velocityX = approach(player.velocityX, targetVelocity, acceleration * delta);
  if (Math.abs(player.velocityX) < 1) player.velocityX = 0;
  if (direction) player.facing = direction;
  if (player.jumpBuffer > 0) {
    if (player.grounded || (player.coyoteTime > 0 && player.jumpCount === 0) || player.jumpCount === 1 || player.wallSide !== 0) {
      performJump();
    }
    player.jumpBuffer = Math.max(0, player.jumpBuffer - delta);
  }

  const previousX = player.x;
  const previousY = player.y;
  const previousBottom = player.y + player.height;
  player.x = Math.max(16, Math.min(levelData.worldWidth - player.width - 16, player.x + player.velocityX * delta));
  player.wallSide = 0;
  for (const platform of allPlatforms()) {
    const verticalOverlap = player.y + player.height > platform.y + 5 && player.y < platform.y + platform.depth;
    if (!verticalOverlap) continue;
    if (player.velocityX > 0 && previousX + player.width <= platform.x && player.x + player.width > platform.x) {
      player.x = platform.x - player.width;
      player.velocityX = 0;
      player.wallSide = 1;
    } else if (player.velocityX < 0 && previousX >= platform.x + platform.width && player.x < platform.x + platform.width) {
      player.x = platform.x + platform.width;
      player.velocityX = 0;
      player.wallSide = -1;
    }
  }

  player.y += player.velocityY * delta;
  player.velocityY += gravity * delta;
  player.grounded = false;
  player.standingPlatformId = null;
  let landing = null;

  for (const platform of allPlatforms()) {
    const overlapsX = player.x + player.width > platform.x && player.x < platform.x + platform.width;
    const bottom = player.y + player.height;
    if (overlapsX && player.velocityY >= 0 && previousBottom <= platform.y + 5 && bottom >= platform.y) {
      if (!landing || platform.y < landing.y) landing = platform;
    }
    const previousTop = previousY;
    if (overlapsX && player.velocityY < 0 && platform.depth > 14 &&
      previousTop >= platform.y + platform.depth && player.y <= platform.y + platform.depth) {
      player.y = platform.y + platform.depth;
      player.velocityY = 0;
    }
  }

  if (landing) {
    player.y = landing.y - player.height;
    player.velocityY = 0;
    player.grounded = true;
    player.jumpCount = 0;
    player.coyoteTime = 0.12;
    player.standingPlatformId = landing.id;
    if (!wasGrounded) spawnParticles(player.x + player.width / 2, landing.y, 5, "#f7fff8", 65, 38, 3);
    if (landing.kind === "falling") {
      landing.triggered = true;
      landing.resetTimer = Math.max(landing.resetTimer, 0.45);
    }
    const spring = levelData.springs.find((item) => player.x + player.width > item.x && player.x < item.x + 28);
    if (spring && !wasGrounded) {
      player.velocityY = -difficultySettings[difficulty].jump * 1.18;
      player.grounded = false;
      player.jumpCount = 1;
      spring.activeUntil = levelTime + 0.35;
      showToast("Boing! Super bounce!");
      playSound("jump");
    }
  }

  collideWithBoxes(previousY);
  applyFans(delta);
  checkHazards();
  updateArrowTraps(delta);
  updateProjectiles(delta);
  updateCheckpoints();
  collectFruits();
  updateCrates();

  if (player.y > sceneHeight + 80) takeDamage();
  if (player.x + player.width >= levelData.finishX) completeLevel();

  const targetCamera = player.x + player.width / 2 - sceneWidth * 0.42;
  cameraX += (Math.max(0, Math.min(levelData.worldWidth - sceneWidth, targetCamera)) - cameraX) * Math.min(1, delta * 8);
  updateParticles(delta);
  updateAnimation(delta);
  shakeTime = Math.max(0, shakeTime - delta);
}

function approach(value, target, amount) {
  return value < target ? Math.min(value + amount, target) : Math.max(value - amount, target);
}

function performJump() {
  if (player.wallSide && !player.grounded) {
    player.velocityY = -difficultySettings[difficulty].jump * 0.95;
    player.velocityX = -player.wallSide * 310;
    player.facing = -player.wallSide;
    player.jumpCount = 1;
    player.animation = "wallJump";
    showToast("Wall jump!");
  } else if (player.grounded || (player.coyoteTime > 0 && player.jumpCount === 0)) {
    player.jumpCount = 1;
    player.velocityY = -difficultySettings[difficulty].jump;
    player.animation = "jump";
    playSound("jump");
    spawnParticles(player.x + player.width / 2, player.y + player.height, 7, "#f5fff8", 90, 75, 4);
  } else if (player.jumpCount < 2) {
    player.jumpCount = 2;
    player.velocityY = -difficultySettings[difficulty].jump * 0.9;
    player.animation = "doubleJump";
    playSound("jump");
    spawnParticles(player.x + player.width / 2, player.y + player.height / 2, 9, "#ffe89b", 125, 120, 4);
    showToast("Double jump!");
  }
  player.grounded = false;
  player.coyoteTime = 0;
  player.jumpBuffer = 0;
  player.animationFrame = 0;
  player.animationTimer = 0;
}

function collideWithBoxes(previousY) {
  for (const box of levelData.boxes) {
    if (box.broken) continue;
    const overlapsX = player.x + player.width > box.x && player.x < box.x + 28;
    const crossedBottom = player.velocityY < 0 && previousY >= box.y + 24 && player.y <= box.y + 24;
    if (overlapsX && crossedBottom) {
      box.broken = true;
      box.hitAt = levelTime;
      player.y = box.y + 24;
      player.velocityY = 0;
      score += 50;
      updateLabels();
      spawnParticles(box.x + 14, box.y + 12, 8, "#f8d880", 100, 95, 4);
      playSound("fruit");
      showToast("Crate smashed! +50");
    }
  }
}

function applyFans(delta) {
  for (const fan of levelData.fans) {
    const withinColumn = player.x + player.width > fan.x - 25 && player.x < fan.x + 70;
    const aboveFan = player.y + player.height < fan.y + 22 && player.y + player.height > fan.y - 150;
    if (withinColumn && aboveFan) player.velocityY -= 780 * delta;
  }
}

function hazardRect(hazard, now) {
  switch (hazard.type) {
    case "spikes":
      return { x: hazard.x - 22, y: hazard.surfaceY - 14, width: 44, height: 13 };
    case "fire":
      return { x: hazard.x - 14, y: hazard.surfaceY - 30, width: 28, height: 28 };
    case "saw":
      return { x: hazard.x + Math.sin(now / 600 + hazard.phase) * 24 - 17, y: hazard.surfaceY - 46, width: 34, height: 34 };
    case "ball": {
      const ballY = hazard.surfaceY - 112 + Math.sin(now / 480 + hazard.phase) * 38;
      return { x: hazard.x - 13, y: ballY - 13, width: 26, height: 26 };
    }
    case "rock":
      return { x: hazard.x - 21, y: hazard.surfaceY - 41, width: 42, height: 40 };
    case "spikeHead":
      return { x: hazard.x - 26, y: hazard.surfaceY - 49, width: 52, height: 48 };
    default:
      return null;
  }
}

function overlapsPlayer(rect) {
  return rect && player.x + player.width - 5 > rect.x && player.x + 5 < rect.x + rect.width &&
    player.y + player.height - 4 > rect.y && player.y + 4 < rect.y + rect.height;
}

function checkHazards() {
  if (player.invulnerable > 0) return;
  for (const hazard of levelData.hazards) {
    if (hazard.type === "arrow") continue;
    if (overlapsPlayer(hazardRect(hazard, levelTime * 1000))) {
      takeDamage();
      return;
    }
  }
}

function updateCheckpoints() {
  for (const checkpoint of levelData.checkpoints) {
    if (!checkpoint.active && player.x > checkpoint.x) {
      checkpoint.active = true;
      player.checkpointX = checkpoint.x;
      player.checkpointY = checkpoint.platformY - player.height;
      showToast("Checkpoint saved!");
    }
  }
}

function collectFruits() {
  levelData.fruits.forEach((fruit, index) => {
    if (collected.has(index)) return;
    const nearX = Math.abs(player.x + player.width / 2 - fruit.x - 16) < 30;
    const nearY = Math.abs(player.y + player.height / 2 - fruit.y - 16) < 30;
    if (!nearX || !nearY) return;
    collected.add(index);
    score += 100;
    updateLabels();
    collectible.classList.remove("pulse");
    requestAnimationFrame(() => collectible.classList.add("pulse"));
    setTimeout(() => collectible.classList.remove("pulse"), 260);
    spawnParticles(fruit.x + 16, fruit.y + 16, 11, "#ffd26b", 145, 140, 4);
    playSound("fruit");
    showToast("Fruit collected! +100");
  });
}

function takeDamage() {
  if (player.invulnerable > 0 || paused || finished) return;
  lives -= 1;
  updateLabels();
  playSound("hit");
  shakeTime = 0.2;
  shakeStrength = 6;
  spawnParticles(player.x + player.width / 2, player.y + player.height / 2, 8, "#ff9b9b", 130, 110, 4);
  if (lives <= 0) {
    showMenu("gameover");
    return;
  }
  player.x = player.checkpointX;
  player.y = player.checkpointY;
  player.velocityX = 0;
  player.velocityY = 0;
  player.jumpCount = 0;
  player.grounded = false;
  player.invulnerable = 1.35;
  player.animation = "hit";
  player.animationFrame = 0;
  showToast("Ouch! Back to your checkpoint.");
}

function updateCrates() {
  levelData.boxes.forEach((box) => {
    if (box.broken && levelTime - box.hitAt > 0.28) box.hidden = true;
  });
}

function completeLevel() {
  finished = true;
  score += lives * 50;
  updateLabels();
  confetti = Array.from({ length: 42 }, () => ({
    x: cameraX + Math.random() * sceneWidth,
    y: -Math.random() * sceneHeight * 0.6,
    velocityX: (Math.random() - 0.5) * 90,
    velocityY: 70 + Math.random() * 140,
    frame: Math.floor(Math.random() * 8),
    life: 3
  }));
  playSound("win");
  showMenu("complete");
}

function updateParticles(delta) {
  particles.forEach((particle) => {
    particle.x += particle.velocityX * delta;
    particle.y += particle.velocityY * delta;
    particle.velocityY += 340 * delta;
    particle.life -= delta;
  });
  for (let index = particles.length - 1; index >= 0; index -= 1) {
    if (particles[index].life <= 0) particles.splice(index, 1);
  }
  confetti.forEach((piece) => {
    piece.x += piece.velocityX * delta;
    piece.y += piece.velocityY * delta;
    piece.life -= delta;
  });
  confetti = confetti.filter((piece) => piece.life > 0 && piece.y < sceneHeight + 30);
}

function updateAnimation(delta) {
  let nextAnimation = "idle";
  if (player.invulnerable > 1.1) nextAnimation = "hit";
  else if (!player.grounded) {
    if (player.wallSide) nextAnimation = "wallJump";
    else if (player.jumpCount > 1 && player.velocityY < 130) nextAnimation = "doubleJump";
    else nextAnimation = player.velocityY < 40 ? "jump" : "fall";
  } else if (Math.abs(player.velocityX) > 45) nextAnimation = "run";
  if (player.animation !== nextAnimation) {
    player.animation = nextAnimation;
    player.animationFrame = 0;
    player.animationTimer = 0;
  }
  const image = heroAsset(player.animation);
  const frames = Math.max(1, Math.floor(image.width / 32));
  player.animationTimer += delta * 1000;
  while (player.animationTimer >= frameDuration) {
    player.animationTimer -= frameDuration;
    player.animationFrame = (player.animationFrame + 1) % frames;
  }
}

function drawBackground(now) {
  const biome = currentBiome();
  const background = assets[biome.background];
  context.fillStyle = biome.tint;
  context.fillRect(0, 0, sceneWidth, sceneHeight);
  if (background) {
    const pattern = context.createPattern(background, "repeat");
    if (pattern) {
      context.save();
      context.globalAlpha = 0.16;
      context.translate(-cameraX * 0.14, 0);
      context.fillStyle = pattern;
      context.fillRect(cameraX * 0.14, 0, sceneWidth + 64, sceneHeight);
      context.restore();
    }
  }
  drawHills(biome);
  context.save();
  context.globalAlpha = 0.22;
  context.fillStyle = "#ffffff";
  for (let index = 0; index < 6; index += 1) {
    const drift = now * 0.006 + cameraX * 0.12;
    const x = ((index * 203 - drift) % (sceneWidth + 100) + sceneWidth + 100) % (sceneWidth + 100) - 50;
    const y = 55 + (index % 3) * 47;
    context.fillRect(x, y, 42, 4);
    context.fillRect(x + 8, y - 5, 25, 4);
  }
  context.restore();
}

function drawHills(biome) {
  const [backColor, frontColor] = biome.hills;
  for (let layer = 0; layer < 2; layer += 1) {
    const spacing = layer === 0 ? 310 : 255;
    const offset = cameraX * (layer === 0 ? 0.16 : 0.28);
    const baseY = layer === 0 ? 430 : 452;
    context.beginPath();
    context.moveTo(0, sceneHeight);
    context.lineTo(0, baseY);
    for (let x = -spacing; x <= sceneWidth + spacing; x += spacing) {
      const center = x - (offset % spacing) + spacing / 2;
      context.quadraticCurveTo(center, baseY - 75, center + spacing / 2, baseY);
    }
    context.lineTo(sceneWidth, sceneHeight);
    context.closePath();
    context.globalAlpha = layer === 0 ? 0.23 : 0.34;
    context.fillStyle = layer === 0 ? backColor : frontColor;
    context.fill();
  }
  context.globalAlpha = 1;
}

function drawTerrainPlatform(platform) {
  const terrain = assets.terrain;
  const [tileX, tileY] = currentBiome().terrain;
  const screenX = Math.round(platform.x - cameraX);
  if (screenX + platform.width < -tileSize || screenX > sceneWidth + tileSize) return;
  const depth = Math.max(12, Math.min(platform.depth, sceneHeight - platform.y));
  for (let x = 0; x < platform.width; x += tileSize) {
    const width = Math.min(tileSize, platform.width - x);
    context.drawImage(terrain, tileX, tileY, tileSize, 16, screenX + x, platform.y, width, 16);
    for (let y = 16; y < depth; y += 16) {
      const height = Math.min(16, depth - y);
      context.drawImage(terrain, tileX, tileY + 16, tileSize, 16, screenX + x, platform.y + y, width, height);
    }
  }
}

function drawPlatforms(now) {
  levelData.platforms.forEach(drawTerrainPlatform);
  levelData.movingPlatforms.filter((platform) => !platform.hidden).forEach((platform) => {
    const x = Math.round(platform.x - cameraX);
    if (x + platform.width < -50 || x > sceneWidth + 50) return;
    const sheet = platform.kind === "falling" ? assets.fallingOn : (currentLevel % 2 ? assets.platformBrown : assets.platformGray);
    const frameHeight = platform.kind === "falling" ? 10 : 8;
    const frame = Math.floor(now / frameDuration);
    frameImage(context, sheet, 32, frameHeight, frame, x, platform.y, platform.width, 16, false);
    for (let chainX = x + 12; chainX < x + platform.width; chainX += 32) {
      context.drawImage(assets.platformChain, chainX, platform.y - 24, 8, 24);
    }
  });
}

function drawCollectibles(now) {
  levelData.fruits.forEach((fruit, index) => {
    if (collected.has(index)) return;
    const x = Math.round(fruit.x - cameraX);
    if (x < -40 || x > sceneWidth + 40) return;
    const image = assets[`fruit_${fruit.type.toLowerCase()}`];
    const bob = Math.sin(now / 300 + fruit.phase) * 4;
    const pulse = 1 + Math.sin(now / 230 + fruit.phase) * 0.045;
    frameImage(context, image, 32, 32, Math.floor(now / frameDuration), x + 16 - 16 * pulse, fruit.y + bob + 16 - 16 * pulse, 32 * pulse, 32 * pulse, false);
  });
}

function drawHazards(now) {
  const frame = Math.floor(now / frameDuration);
  for (const hazard of levelData.hazards) {
    const x = Math.round(hazard.x - cameraX);
    if (x < -90 || x > sceneWidth + 90) continue;
    if (hazard.type === "spikes") {
      for (let part = -1; part <= 1; part += 1) {
        context.drawImage(assets.spikes, x + part * 16 - 8, hazard.surfaceY - 16, 16, 16);
      }
    } else if (hazard.type === "fire") {
      frameImage(context, assets.fireOn, 16, 32, frame, x - 16, hazard.surfaceY - 32, 32, 32, false);
    } else if (hazard.type === "saw") {
      const rect = hazardRect(hazard, now);
      if (assets.sawChain) context.drawImage(assets.sawChain, x - 3, hazard.surfaceY - 78, 6, 32);
      frameImage(context, assets.sawOn, 38, 38, frame, rect.x - cameraX, rect.y, 38, 38, false);
    } else if (hazard.type === "ball") {
      const rect = hazardRect(hazard, now);
      const centerX = rect.x + rect.width / 2 - cameraX;
      const centerY = rect.y + rect.height / 2;
      context.save();
      context.strokeStyle = "#515260";
      context.lineWidth = 3;
      context.beginPath();
      context.moveTo(x, hazard.surfaceY - 2);
      context.lineTo(centerX, centerY);
      context.stroke();
      context.restore();
      context.drawImage(assets.spikedBall, rect.x - cameraX, rect.y, 28, 28);
    } else if (hazard.type === "arrow") {
      frameImage(context, assets.arrowIdle, 18, 18, frame, x - 9, hazard.surfaceY - 28, 24, 24, false);
    } else if (hazard.type === "rock") {
      const blink = Math.floor(now / 1200 + hazard.phase) % 7 === 0;
      frameImage(context, blink ? assets.rockBlink : assets.rockIdle, 42, 42, frame, x - 21, hazard.surfaceY - 42, 42, 42, false);
    } else if (hazard.type === "spikeHead") {
      const blink = Math.floor(now / 1400 + hazard.phase) % 8 === 0;
      frameImage(context, blink ? assets.spikeHeadBlink : assets.spikeHeadIdle, 54, 52, frame, x - 27, hazard.surfaceY - 52, 54, 52, false);
    }
  }

  projectiles.forEach((projectile) => {
    frameImage(context, projectile.hit ? assets.arrowHit : assets.arrowIdle, 18, 18, frame, projectile.x - cameraX, projectile.y, 22, 22, projectile.direction > 0);
  });
}

function drawMechanisms(now) {
  levelData.springs.forEach((spring) => {
    const jumping = spring.activeUntil > levelTime;
    frameImage(context, jumping ? assets.trampolineJump : assets.trampolineIdle, 28, 28, Math.floor(now / frameDuration), spring.x - cameraX, spring.y, 28, 28, false);
  });

  levelData.fans.forEach((fan) => {
    const x = fan.x - cameraX;
    context.save();
    context.globalAlpha = 0.1 + (Math.sin(now / 130 + fan.phase) + 1) * 0.08;
    context.fillStyle = "#e9fbff";
    context.beginPath();
    context.moveTo(x + 12, fan.y);
    context.lineTo(x - 15, fan.y - 145);
    context.lineTo(x + 60, fan.y - 145);
    context.lineTo(x + 36, fan.y);
    context.fill();
    context.restore();
    frameImage(context, assets.fanOn, 24, 8, Math.floor(now / frameDuration), x, fan.y, 48, 16, false);
  });
}

function drawBoxes() {
  levelData.boxes.forEach((box) => {
    if (box.hidden) return;
    const idle = assets[`box${box.variant}Idle`];
    const hit = assets[`box${box.variant}Hit`];
    const broken = assets[`box${box.variant}Break`];
    if (box.broken) {
      frameImage(context, broken, 28, 24, Math.floor((levelTime - box.hitAt) * 16), box.x - cameraX, box.y, 34, 30, false);
    } else if (box.hitAt >= 0 && levelTime - box.hitAt < 0.18) {
      frameImage(context, hit, 28, 24, Math.floor((levelTime - box.hitAt) * 18), box.x - cameraX, box.y, 34, 30, false);
    } else {
      frameImage(context, idle, 28, 24, 0, box.x - cameraX, box.y, 34, 30, false);
    }
  });
}

function drawCheckpoints(now) {
  frameImage(context, assets.startMoving, 64, 64, Math.floor(now / frameDuration), 24 - cameraX, floorY - 64, 64, 64, false);
  levelData.checkpoints.forEach((checkpoint) => {
    const image = checkpoint.active ? assets.checkpointOut : assets.checkpointEmpty;
    frameImage(context, image, 64, 64, Math.floor(now / frameDuration), checkpoint.x - cameraX, checkpoint.y, 64, 64, false);
  });
}

function drawFinish(now) {
  const image = finished ? assets.finishPressed : assets.finish;
  frameImage(context, image, 64, 64, Math.floor(now / frameDuration), levelData.finishX - cameraX, floorY - 64, 64, 64, false);
}

function drawLivesAndBorder() {
  const stone = assets.terrain;
  context.save();
  context.globalAlpha = 0.95;
  for (let x = 0; x < sceneWidth; x += 16) {
    context.drawImage(stone, 0, 0, 16, 16, x, 0, 16, 16);
    context.drawImage(stone, 0, 0, 16, 16, x, sceneHeight - 16, 16, 16);
  }
  for (let y = 16; y < sceneHeight - 16; y += 16) {
    context.drawImage(stone, 0, 0, 16, 16, 0, y, 16, 16);
    context.drawImage(stone, 0, 0, 16, 16, sceneWidth - 16, y, 16, 16);
  }
  context.restore();
}

function drawParticles() {
  particles.forEach((particle) => {
    context.save();
    context.globalAlpha = Math.max(0, particle.life / particle.maxLife);
    if (particle.useConfetti) {
      frameImage(context, assets.confetti, 16, 16, particle.frame, particle.x - cameraX, particle.y, particle.size * 2, particle.size * 2, false);
    } else {
      context.fillStyle = particle.color;
      context.fillRect(Math.round(particle.x - cameraX), Math.round(particle.y), particle.size, particle.size);
    }
    context.restore();
  });
  confetti.forEach((piece) => frameImage(context, assets.confetti, 16, 16, piece.frame, piece.x - cameraX, piece.y, 26, 26, false));
}

function drawPlayer(now) {
  if (player.invulnerable > 0 && Math.floor(now / 90) % 2 === 0) return;
  if (player.grounded) {
    context.save();
    context.globalAlpha = 0.22;
    context.drawImage(assets.shadow, player.x - cameraX - 4, player.y + player.height - 5, 36, 12);
    context.restore();
  }
  const image = heroAsset(player.animation);
  const frame = player.grounded && player.animation === "idle" ? Math.floor(now / frameDuration) : player.animationFrame;
  frameImage(context, image, 32, 32, frame, Math.round(player.x - cameraX - 10), Math.round(player.y - 7), 48, 48, player.facing < 0);
  if (player.invulnerable > 0.9) {
    frameImage(context, assets.appearing, 96, 96, Math.floor(now / frameDuration), player.x - cameraX - 28, player.y - 30, 84, 84, false);
  }
}

function drawAvatarPreview(now) {
  if (!assets[`hero${heroIndex}_idle`]) return;
  previewContext.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
  const idle = assets[`hero${heroIndex}_idle`];
  const frame = Math.floor(now / 145) % Math.max(1, Math.floor(idle.width / 32));
  frameImage(previewContext, idle, 32, 32, frame, 16, 15, 64, 64, false);
}

function render(now) {
  context.save();
  if (shakeTime > 0) {
    const amount = shakeStrength * (shakeTime / 0.2);
    context.translate((Math.random() - 0.5) * amount, (Math.random() - 0.5) * amount);
  }
  drawBackground(now);
  drawPlatforms(now);
  drawMechanisms(now);
  drawCollectibles(now);
  drawCheckpoints(now);
  drawHazards(now);
  drawBoxes();
  drawFinish(now);
  drawParticles();
  drawPlayer(now);
  drawLivesAndBorder();
  context.restore();
  drawAvatarPreview(now);
}

function gameLoop(now) {
  if (!active) return;
  const delta = Math.min((now - lastTime) / 1000, 0.033);
  lastTime = now;
  if (paused || finished) updateParticles(delta);
  else update(delta);
  render(now);
  requestAnimationFrame(gameLoop);
}

function startGame() {
  loadAssetManifest()
    .then(() => {
      gameMessage.hidden = true;
      renderLevelGrid();
      updateLabels();
      document.getElementById("heroName").textContent = characters[heroIndex].name;
      document.getElementById("heroPosition").textContent = `HERO ${heroIndex + 1} / ${characters.length}`;
      showMenu("start");
      active = true;
      lastTime = performance.now();
      render(lastTime);
      requestAnimationFrame(gameLoop);
    })
    .catch((error) => {
      gameMessage.textContent = `${error.message}. Check that the assests folder is beside this page.`;
      gameMessage.classList.add("error");
      console.error(error);
    });
}

function restartLevel() {
  startLevel(currentLevel, true);
  showToast("Level restarted");
}

function togglePause() {
  if (!started || finished) return;
  if (paused) hideMenu();
  else showMenu("paused");
}

document.getElementById("previousScene").addEventListener("click", () => changeLevel(-1));
document.getElementById("nextScene").addEventListener("click", () => changeLevel(1));
document.getElementById("previousHero").addEventListener("click", () => chooseHero(-1));
document.getElementById("nextHero").addEventListener("click", () => chooseHero(1));
document.getElementById("restartGame").addEventListener("click", restartLevel);
document.getElementById("openLevels").addEventListener("click", () => showMenu("levels"));
pauseButton.addEventListener("click", togglePause);

document.querySelectorAll(".difficulty-option").forEach((button) => {
  button.addEventListener("click", () => setDifficulty(button.dataset.difficulty));
});

menuPrimary.addEventListener("click", () => {
  if (menuMode === "start") {
    score = 0;
    startLevel(currentLevel, true);
  } else if (menuMode === "levels") {
    showMenu(started ? "paused" : "start");
  } else if (menuMode === "complete") {
    startLevel(currentLevel === levelCount ? 1 : currentLevel + 1, true);
  } else if (menuMode === "gameover") {
    score = 0;
    startLevel(currentLevel, true);
  } else {
    hideMenu();
  }
});

menuSecondary.addEventListener("click", () => {
  if (menuMode === "start") showMenu("levels");
  else if (menuMode === "paused" || menuMode === "complete") restartLevel();
  else if (menuMode === "gameover") showMenu("levels");
});

menuTertiary.addEventListener("click", () => {
  if (menuMode === "gameover") {
    started = false;
    pauseButton.disabled = true;
    showMenu("start");
  } else {
    showMenu("levels");
  }
});

guideOpen.addEventListener("click", () => showMenu("guide"));
guideClose.addEventListener("click", () => showMenu(started ? "paused" : "start"));
guideToggle.addEventListener("click", () => {
  showingEnemyGuide = !showingEnemyGuide;
  guideImage.src = showingEnemyGuide ? "assests/20%20Enemies.png" : "assests/Hello.png";
  guideImage.alt = showingEnemyGuide ? "The asset pack's illustrated enemy collection" : "Pixel Adventure illustrated thank-you scene";
  guideToggle.textContent = showingEnemyGuide ? "Show thank-you card" : "Show enemy collection";
});

document.getElementById("toggleAudio").addEventListener("click", (event) => {
  soundEnabled = !soundEnabled;
  const button = event.currentTarget;
  button.setAttribute("aria-label", soundEnabled ? "Mute sounds" : "Enable sounds");
  button.title = soundEnabled ? "Mute sounds" : "Enable sounds";
  button.classList.toggle("muted", !soundEnabled);
  if (soundEnabled) playSound("start");
});

window.addEventListener("keydown", (event) => {
  const jumpKeys = ["ArrowUp", " ", "w", "W"];
  const gameKeys = ["ArrowLeft", "ArrowRight", ...jumpKeys, "a", "A", "d", "D"];
  if (gameKeys.includes(event.key)) event.preventDefault();
  if (event.key === "Escape" || event.key === "p" || event.key === "P") {
    if (started) {
      event.preventDefault();
      togglePause();
    }
    return;
  }
  if (event.key === "r" || event.key === "R") {
    if (started) {
      event.preventDefault();
      restartLevel();
    }
    return;
  }
  if (!started || paused) return;
  keys.add(event.key);
  if (jumpKeys.includes(event.key) && !event.repeat) player.jumpBuffer = 0.14;
}, { passive: false });

window.addEventListener("keyup", (event) => {
  keys.delete(event.key);
  if (["ArrowUp", " ", "w", "W"].includes(event.key) && player.velocityY < -230) player.velocityY *= 0.48;
});
window.addEventListener("blur", () => keys.clear());

document.querySelectorAll(".mobile-controls button").forEach((button) => {
  const key = button.dataset.key;
  const release = () => {
    button.classList.remove("is-pressed");
    keys.delete(key);
    if (key === "ArrowUp" && player.velocityY < -230) player.velocityY *= 0.48;
  };
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    if (!started || paused) return;
    button.setPointerCapture(event.pointerId);
    button.classList.add("is-pressed");
    keys.add(key);
    if (key === "ArrowUp") player.jumpBuffer = 0.14;
  });
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("lostpointercapture", release);
});

startGame();
