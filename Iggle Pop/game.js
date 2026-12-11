(() => {
  const COLS = 21;
  const ROWS = 15;
  const TILE = 40;
  const PLAYER_MOVE_DURATION = 135;
  const START = { x: 11, y: 7 };
  const HEROES = {
    clover: { name: "Clover", emoji: "🍀", image: "assets/hero/clover.png" },
    ember: { name: "Ember", emoji: "🔥", image: "assets/hero/ember.png" },
    sunny: { name: "Sunny", emoji: "☀️", image: "assets/hero/sunny.png" },
    violet: { name: "Violet", emoji: "💜", image: "assets/hero/violet.png" }
  };
  const WORLDS = {
    grass: { floor: "assets/grasstexture.png", wall: "assets/platform/grassRock.png", floorColor: "#a9d77c", wallColor: "#38794e" },
    ice: { floor: "assets/iceTile.png", wall: "assets/platform/iceRock.png", floorColor: "#c5eaff", wallColor: "#426d98" },
    volcano: { floor: "assets/volcanoTile.png", wall: "assets/platform/lavaRock.png", floorColor: "#99533c", wallColor: "#442b29" }
  };
  const SPIRIT_STARTS = [
    { name: "Pip", color: "#f18d68", start: { x: 1, y: 1 }, shrine: { x: 15, y: 13 }, shrineImage: "sunbeam" },
    { name: "Mallow", color: "#a77be8", start: { x: 19, y: 1 }, shrine: { x: 5, y: 13 }, shrineImage: "sapphire" },
    { name: "Poppy", color: "#ed6c88", start: { x: 1, y: 13 }, shrine: { x: 15, y: 1 }, shrineImage: "ruby" },
    { name: "Fern", color: "#54a9d0", start: { x: 19, y: 13 }, shrine: { x: 5, y: 1 }, shrineImage: "emerald" }
  ];
  const DIRECTIONS = [
    { x: 0, y: -1 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }
  ];
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const terrainCanvas = document.createElement("canvas");
  terrainCanvas.width = canvas.width;
  terrainCanvas.height = canvas.height;
  const terrainCtx = terrainCanvas.getContext("2d");
  const overlay = document.getElementById("gameOverlay");
  const hero = HEROES[localStorage.getItem("iggleHero")] || HEROES.clover;
  const world = WORLDS[localStorage.getItem("iggleWorld")] || WORLDS.grass;
  const difficulty = localStorage.getItem("iggleDifficulty");
  const botInterval = difficulty === "easy" ? 700 : difficulty === "hard" ? 340 : 500;
  let maze, player, spirits, bot, trail, lives, score, running;
  let keys = new Set();
  let moveTimer = 0;
  let botTimer = 0;
  let previousFrame = 0;
  let playerMotion = {
    from: { ...START },
    to: { ...START },
    elapsed: PLAYER_MOVE_DURATION,
    facingX: 1
  };
  let audioContext;
  const assets = {
    floor: loadImage(world.floor),
    wall: loadImage(world.wall),
    hero: loadImage(hero.image),
    shrines: {
      emerald: loadImage("assets/base/emerald_grove.png"),
      ruby: loadImage("assets/base/ruby_hearth.png"),
      sapphire: loadImage("assets/base/sapphire_pool.png"),
      sunbeam: loadImage("assets/base/sunbeam_altar.png")
    }
  };

  document.getElementById("heroLabel").textContent = hero.name;
  document.getElementById("playAgain").addEventListener("click", reset);

  function loadImage(src) {
    const image = new Image();
    image.addEventListener("load", () => {
      if (maze) renderTerrain();
      draw();
    });
    image.addEventListener("error", () => console.error(`Unable to load game asset: ${src}`));
    image.src = src;
    return image;
  }

  function imageReady(image) {
    return image.complete && image.naturalWidth > 0;
  }

  function renderTerrain() {
    if (!maze) return;
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const px = x * TILE;
        const py = y * TILE;
        const isWall = maze[y][x] === 1;
        const image = isWall ? assets.wall : assets.floor;
        terrainCtx.fillStyle = isWall ? world.wallColor : world.floorColor;
        terrainCtx.fillRect(px, py, TILE, TILE);
        if (imageReady(image)) terrainCtx.drawImage(image, px, py, TILE, TILE);
      }
    }
  }

  function buildMaze() {
    maze = Array.from({ length: ROWS }, () => Array(COLS).fill(1));
    const stack = [{ x: 1, y: 1 }];
    maze[1][1] = 0;

    while (stack.length) {
      const current = stack[stack.length - 1];
      const choices = DIRECTIONS
        .map(direction => ({ x: current.x + direction.x * 2, y: current.y + direction.y * 2, direction }))
        .filter(next => next.x > 0 && next.x < COLS - 1 && next.y > 0 && next.y < ROWS - 1 && maze[next.y][next.x] === 1);
      if (!choices.length) {
        stack.pop();
        continue;
      }
      const next = choices[Math.floor(Math.random() * choices.length)];
      maze[current.y + next.direction.y][current.x + next.direction.x] = 0;
      maze[next.y][next.x] = 0;
      stack.push({ x: next.x, y: next.y });
    }
  }

  function reset() {
    buildMaze();
    renderTerrain();
    player = { ...START };
    playerMotion = {
      from: { ...player },
      to: { ...player },
      elapsed: PLAYER_MOVE_DURATION,
      facingX: 1
    };
    spirits = SPIRIT_STARTS.map(spirit => ({
      ...spirit,
      x: spirit.start.x,
      y: spirit.start.y,
      collected: false,
      delivered: false,
      delay: 0
    }));
    bot = { x: 9, y: 7, targetIndex: 0 };
    if (maze[bot.y][bot.x] !== 0) {
      const farthest = findFarthestTile(START);
      bot.x = farthest.x;
      bot.y = farthest.y;
    }
    bot.waypoints = [
      { x: 19, y: 1 }, { x: 19, y: 13 }, { x: 1, y: 13 }, { x: 1, y: 1 }
    ];
    trail = [{ ...player }];
    lives = 3;
    score = 0;
    running = true;
    moveTimer = 0;
    botTimer = 0;
    previousFrame = 0;
    keys.clear();
    overlay.hidden = true;
    updateHud();
    cancelAnimationFrame(reset.animationFrame);
    reset.animationFrame = requestAnimationFrame(frame);
  }

  function findPath(from, to) {
    const queue = [{ ...from }];
    const parents = new Map([[`${from.x},${from.y}`, null]]);
    while (queue.length) {
      const current = queue.shift();
      if (current.x === to.x && current.y === to.y) break;
      for (const direction of DIRECTIONS) {
        const next = { x: current.x + direction.x, y: current.y + direction.y };
        const key = `${next.x},${next.y}`;
        if (next.x < 0 || next.x >= COLS || next.y < 0 || next.y >= ROWS ||
            maze[next.y][next.x] !== 0 || parents.has(key)) continue;
        parents.set(key, `${current.x},${current.y}`);
        queue.push(next);
      }
    }
    const targetKey = `${to.x},${to.y}`;
    if (!parents.has(targetKey)) return [];
    const path = [];
    let key = targetKey;
    while (key) {
      const [x, y] = key.split(",").map(Number);
      path.unshift({ x, y });
      key = parents.get(key);
    }
    return path;
  }

  function findFarthestTile(from) {
    const queue = [{ ...from }];
    const seen = new Set([`${from.x},${from.y}`]);
    let farthest = from;
    while (queue.length) {
      const current = queue.shift();
      farthest = current;
      for (const direction of DIRECTIONS) {
        const next = { x: current.x + direction.x, y: current.y + direction.y };
        const key = `${next.x},${next.y}`;
        if (next.x < 0 || next.x >= COLS || next.y < 0 || next.y >= ROWS ||
            maze[next.y][next.x] !== 0 || seen.has(key)) continue;
        seen.add(key);
        queue.push(next);
      }
    }
    return farthest;
  }

  function move() {
    let direction;
    if (keys.has("arrowup") || keys.has("w")) direction = DIRECTIONS[0];
    else if (keys.has("arrowright") || keys.has("d")) direction = DIRECTIONS[1];
    else if (keys.has("arrowdown") || keys.has("s")) direction = DIRECTIONS[2];
    else if (keys.has("arrowleft") || keys.has("a")) direction = DIRECTIONS[3];
    if (!direction) return;

    const next = { x: player.x + direction.x, y: player.y + direction.y };
    if (next.x < 0 || next.x >= COLS || next.y < 0 || next.y >= ROWS || maze[next.y][next.x] !== 0) return;
    const previousPosition = { ...player };
    player = next;
    playerMotion = {
      from: previousPosition,
      to: { ...next },
      elapsed: 0,
      facingX: direction.x === 0 ? playerMotion.facingX : direction.x
    };
    trail.push({ ...player });
    if (trail.length > 100) trail.shift();

    for (const spirit of spirits) {
      if (!spirit.collected && !spirit.delivered && player.x === spirit.x && player.y === spirit.y) {
        spirit.collected = true;
        spirit.delay = 2 + spirits.filter(item => item.collected || item.delivered).length * 2;
        score += 25;
        playTone(680, 0.1);
      }
    }
    followTile();
    checkCollision();
    updateHud();
  }

  function followTile() {
    for (const spirit of spirits) {
      if (!spirit.collected || spirit.delivered) continue;
      const trailIndex = Math.max(0, trail.length - 1 - spirit.delay);
      const target = trail[trailIndex];
      const path = findPath({ x: spirit.x, y: spirit.y }, target);
      if (path.length > 1) {
        spirit.x = path[1].x;
        spirit.y = path[1].y;
      }
      if (spirit.x === spirit.shrine.x && spirit.y === spirit.shrine.y) {
        spirit.delivered = true;
        spirit.collected = false;
        score += 100;
        playTone(880, 0.16);
      }
    }
    if (spirits.every(spirit => spirit.delivered)) finish(true);
  }

  function moveBot() {
    const target = bot.waypoints[bot.targetIndex];
    if (bot.x === target.x && bot.y === target.y) {
      bot.targetIndex = (bot.targetIndex + 1) % bot.waypoints.length;
    }
    const nextTarget = bot.waypoints[bot.targetIndex];
    const path = findPath(bot, nextTarget);
    if (path.length > 1) {
      bot.x = path[1].x;
      bot.y = path[1].y;
    }
    checkCollision();
  }

  function checkCollision() {
    if (player.x === bot.x && player.y === bot.y) hit();
  }

  function hit() {
    if (!running) return;
    lives -= 1;
    score = Math.max(0, score - 20);
    playTone(180, 0.22);
    if (lives <= 0) {
      updateHud();
      finish(false);
      return;
    }
    player = { ...START };
    playerMotion = {
      from: { ...player },
      to: { ...player },
      elapsed: PLAYER_MOVE_DURATION,
      facingX: playerMotion.facingX
    };
    trail = [{ ...player }];
    for (const spirit of spirits) {
      if (spirit.delivered) continue;
      spirit.x = spirit.start.x;
      spirit.y = spirit.start.y;
      spirit.collected = false;
    }
    updateHud();
  }

  function finish(won) {
    if (!running) return;
    running = false;
    document.getElementById("resultTitle").textContent = won ? "The spirits are home!" : "Game over";
    document.getElementById("resultText").textContent = won
      ? `You brought every spirit to its shrine and scored ${score} points.`
      : `The Bramble Bot caught Mossy. Final score: ${score}.`;
    overlay.hidden = false;
  }

  function updateHud() {
    document.getElementById("score").textContent = score;
    document.getElementById("lives").textContent = lives;
    const delivered = spirits.filter(spirit => spirit.delivered).length;
    document.getElementById("spiritCount").textContent = `${delivered}/${spirits.length}`;
  }

  function playTone(frequency, duration) {
    if (localStorage.getItem("iggleSound") !== "on") return;
    const AudioContextType = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextType) return;
    audioContext = audioContext || new AudioContextType();
    if (audioContext.state === "suspended") audioContext.resume();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.06, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
  }

  function draw() {
    if (!maze) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(terrainCanvas, 0, 0);
    for (const spirit of spirits) {
      drawShrine(spirit);
      if (!spirit.delivered) drawSpirit(spirit);
    }
    drawEmoji(bot, "🤖", 30);
    drawHero(performance.now());
  }

  function drawHero(now) {
    const progress = Math.min(playerMotion.elapsed / PLAYER_MOVE_DURATION, 1);
    const moving = progress < 1;
    const x = playerMotion.from.x + (playerMotion.to.x - playerMotion.from.x) * progress;
    const y = playerMotion.from.y + (playerMotion.to.y - playerMotion.from.y) * progress;
    const step = moving ? Math.sin(progress * Math.PI * 2) : 0;
    const bob = moving ? step * 1.5 : Math.sin(now / 350) * 0.7;
    const squash = moving ? step * 0.025 : 0;
    const centerX = x * TILE + TILE / 2;
    const centerY = y * TILE + TILE / 2;

    ctx.fillStyle = "rgba(23, 54, 75, 0.2)";
    ctx.beginPath();
    ctx.ellipse(centerX, centerY + 15, 11 - Math.abs(bob), 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(centerX, centerY - bob);
    ctx.scale((playerMotion.facingX < 0 ? -1 : 1) * (1 + squash), 1 - squash);
    if (imageReady(assets.hero)) {
      ctx.drawImage(assets.hero, -19, -19, TILE - 2, TILE - 2);
    } else {
      ctx.font = '32px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(hero.emoji, 0, 1);
    }
    ctx.restore();
  }

  function drawShrine(spirit) {
    const x = spirit.shrine.x * TILE;
    const y = spirit.shrine.y * TILE;
    const image = assets.shrines[spirit.shrineImage];
    if (imageReady(image)) {
      ctx.drawImage(image, x - 2, y - 2, TILE + 4, TILE + 4);
      return;
    }
    ctx.fillStyle = spirit.color;
    ctx.beginPath();
    ctx.arc(x + TILE / 2, y + TILE / 2, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.font = "16px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("★", x + TILE / 2, y + TILE / 2 + 1);
  }

  function drawSpirit(spirit) {
    const x = spirit.x * TILE + TILE / 2;
    const y = spirit.y * TILE + TILE / 2;
    ctx.fillStyle = spirit.color;
    ctx.beginPath();
    ctx.arc(x, y, 13, Math.PI, 0);
    ctx.lineTo(x + 13, y + 11);
    ctx.lineTo(x + 6, y + 7);
    ctx.lineTo(x, y + 12);
    ctx.lineTo(x - 6, y + 7);
    ctx.lineTo(x - 13, y + 11);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(x - 4, y - 1, 3, 0, Math.PI * 2);
    ctx.arc(x + 4, y - 1, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#17364b";
    ctx.beginPath();
    ctx.arc(x - 4, y - 1, 1.3, 0, Math.PI * 2);
    ctx.arc(x + 4, y - 1, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawEmoji(position, emoji, size) {
    ctx.font = `${size}px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(emoji, position.x * TILE + TILE / 2, position.y * TILE + TILE / 2 + 1);
  }

  function frame(now) {
    if (!running) return;
    const elapsed = Math.min((now - (previousFrame || now)) / 1000, 0.05);
    previousFrame = now;
    playerMotion.elapsed = Math.min(playerMotion.elapsed + elapsed * 1000, PLAYER_MOVE_DURATION);
    moveTimer += elapsed * 1000;
    botTimer += elapsed * 1000;
    if (moveTimer >= PLAYER_MOVE_DURATION) {
      move();
      moveTimer = 0;
    }
    if (running && botTimer >= botInterval) {
      moveBot();
      botTimer = 0;
    }
    draw();
    if (running) reset.animationFrame = requestAnimationFrame(frame);
  }

  window.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) event.preventDefault();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d"].includes(key)) keys.add(key);
  });
  window.addEventListener("keyup", event => keys.delete(event.key.toLowerCase()));
  window.addEventListener("blur", () => keys.clear());

  reset();
})();
