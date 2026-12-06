(() => {
  const heroes = [
    { id: "clover", name: "Clover", image: "assets/hero/clover.png" },
    { id: "ember", name: "Ember", image: "assets/hero/ember.png" },
    { id: "sunny", name: "Sunny", image: "assets/hero/sunny.png" },
    { id: "violet", name: "Violet", image: "assets/hero/violet.png" }
  ];
  const get = id => document.getElementById(id);
  const selected = localStorage.getItem("iggleHero");
  let pendingHero = heroes.some(hero => hero.id === selected) ? selected : heroes[0].id;

  function showScreen(id) {
    document.querySelectorAll(".menu-screen").forEach(screen => {
      const active = screen.id === id;
      screen.hidden = !active;
      screen.classList.toggle("active", active);
    });
  }

  function updateHeroPreview() {
    const hero = heroes.find(item => item.id === pendingHero) || heroes[0];
    get("heroPreview").src = hero.image;
    get("heroPreview").alt = hero.name;
    get("heroCaption").textContent = `Your hero: ${hero.name}`;
  }

  function renderHeroes() {
    const grid = get("heroGrid");
    grid.replaceChildren();
    heroes.forEach(hero => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = `hero-card${hero.id === pendingHero ? " selected" : ""}`;
      card.setAttribute("aria-pressed", String(hero.id === pendingHero));
      const image = document.createElement("img");
      image.src = hero.image;
      image.alt = "";
      const name = document.createElement("strong");
      name.textContent = hero.name;
      card.append(image, name);
      card.addEventListener("click", () => {
        pendingHero = hero.id;
        renderHeroes();
      });
      grid.appendChild(card);
    });
  }

  document.querySelectorAll("[data-screen]").forEach(button => {
    button.addEventListener("click", () => showScreen(button.dataset.screen));
  });
  document.querySelector('[data-screen="heroMenu"]').addEventListener("click", () => {
    pendingHero = localStorage.getItem("iggleHero") || heroes[0].id;
    renderHeroes();
  });
  get("confirmHero").addEventListener("click", () => {
    localStorage.setItem("iggleHero", pendingHero);
    updateHeroPreview();
    showScreen("mainMenu");
  });

  const difficulty = get("difficulty");
  const world = get("world");
  const sound = get("sound");
  difficulty.value = localStorage.getItem("iggleDifficulty") || "normal";
  world.value = localStorage.getItem("iggleWorld") || "grass";
  sound.checked = localStorage.getItem("iggleSound") === "on";
  get("saveSettings").addEventListener("click", () => {
    localStorage.setItem("iggleDifficulty", difficulty.value);
    localStorage.setItem("iggleWorld", world.value);
    localStorage.setItem("iggleSound", sound.checked ? "on" : "off");
    showScreen("mainMenu");
  });

  updateHeroPreview();
})();
