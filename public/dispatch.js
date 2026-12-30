(() => {
  const q = (s) => document.querySelector(s);
  const all = (s) => [...document.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = matchMedia("(max-width:980px)");
  const nav = q("#nav");
  const toggle = q(".hamburger");
  const header = q("header");
  const productPanel = q("#products");
  const trigger = q(".product-menu button");
  function panel(show) {
    trigger.setAttribute("aria-expanded", String(show));
    productPanel.hidden = !show;
    header.classList.toggle("browsing", show);
  }
  trigger.onclick = () => panel(productPanel.hidden);
  all("[data-preview]").forEach((link) => {
    function showProduct() {
      q(".products-photo span").textContent =
        link.querySelector("b").textContent;
      const photo = q(".products-photo img");
      photo.src = "/media/" + link.dataset.preview + ".webp";
      if (!reduced.matches)
        photo.animate(
          [
            { opacity: 0.45, transform: "scale(1.08)" },
            { opacity: 1, transform: "scale(1)" },
          ],
          { duration: 420, easing: "ease-out" },
        );
    }
    link.onpointerenter = showProduct;
    link.onfocus = showProduct;
  });
  function dismiss(event) {
    if (
      !event.target.closest(".product-menu") ||
      (event.target.closest(".product-menu a") && event.type === "click")
    )
      panel(false);
  }
  document.addEventListener("click", dismiss);
  document.addEventListener("focusin", dismiss);
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape" && !productPanel.hidden) {
        e.preventDefault();
        panel(false);
        trigger.focus();
      }
    },
    true,
  );
  mobile.addEventListener("change", () => panel(false));
  window.addEventListener("pageshow", () => panel(false));
  function dock() {
    header.classList.toggle("docked", scrollY > 40);
  }
  window.addEventListener("scroll", dock, { passive: true });
  dock();

  const service = q("#shipping select[name=service]");
  if (service) {
    const note = q(".product-note");
    const update = () =>
      (note.textContent = service.selectedOptions[0].dataset.note);
    update();
    service.onchange = update;
  }

  const filters = all("[data-filter]");
  function filterRows(value) {
    let matches = 0;
    const needle = q("#lookup").value.trim().toLowerCase();
    filters.forEach((btn) =>
      btn.setAttribute("aria-pressed", String(btn.dataset.filter === value)),
    );
    for (const row of all(".dispatch")) {
      row.hidden =
        !(value === "all" || value === row.dataset.group) ||
        !row.innerText.toLowerCase().includes(needle);
      if (!row.hidden) matches++;
    }
    q("#none").hidden = matches > 0;
  }
  if (filters.length) {
    filters.forEach(
      (btn) => (btn.onclick = () => filterRows(btn.dataset.filter)),
    );
    q("#lookup").oninput = () =>
      filterRows(q("[data-filter][aria-pressed=true]").dataset.filter);
  }

  const hero = q(".hero");
  if (!hero) return;
  const scenes = all(".scene");
  const lines = all(".copy");
  const play = q(".playback");
  const markers = all("[data-slide]");
  const drive = q(".drive");
  // Keep one moving vehicle and a single decoded background, including on replay.
  function enterRoad() {
    for (const a of drive.getAnimations({ subtree: true })) {
      if (a.animationName === "join-route") a.currentTime = paused ? 5200 : 0;
    }
  }
  let index = 0;
  let paused = reduced.matches;
  let inView = false;
  let readingStory = false;
  document.addEventListener("journey-reading", (event) => {
    readingStory = event.detail;
    sync();
  });
  let clock;

  function sync() {
    const running =
      !paused &&
      !readingStory &&
      inView &&
      !document.hidden &&
      !header.classList.contains("browsing") &&
      !nav.classList.contains("open");
    play.setAttribute("aria-label", paused ? "Play story" : "Pause story");
    hero.classList.toggle("held", !running);
    if (running) clock?.play();
    else clock?.pause();
  }
  function display(i) {
    const previous = index;
    index = (i + scenes.length) % scenes.length;
    clock?.cancel();
    hero.dataset.direction = i < previous ? "reverse" : "forward";
    scenes.forEach((scene, n) => {
      scene.classList.toggle("outgoing", previous !== index && n === previous);
      scene.classList.toggle("current", n === index);
    });
    markers.forEach((button, n) => {
      button.setAttribute("aria-pressed", String(n === index));
      button.classList.toggle("passed", n < index);
    });
    lines.forEach((line, n) => (line.hidden = n !== index));
    q("#category").textContent = lines[index].dataset.category;
    q("#counter").textContent = "0" + (index + 1) + " / 04";
    hero.dataset.frame = index;
    if (index === 0) enterRoad();
    const fill = markers[index].firstElementChild;
    clock = fill.animate(
      [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
      { duration: index === 0 ? 7900 : 4800, fill: "both" },
    );
    clock.onfinish = (e) => {
      if (e.target === clock && !paused) display(index + 1);
    };
    sync();
  }
  function pause() {
    paused = true;
    sync();
  }
  function choose(i) {
    paused = true;
    display(i);
  }
  for (const button of all("[data-dir]"))
    button.onclick = () => choose(index + Number(button.dataset.dir));
  markers.forEach((button, n) => (button.onclick = () => choose(n)));
  play.onclick = () => {
    paused = !paused;
    sync();
  };
  hero.addEventListener("focusin", (e) => {
    if (!e.target.closest(".rail")) pause();
  });
  hero.addEventListener("keydown", (e) => {
    if (
      !e.target.closest(".rail") ||
      !["ArrowLeft", "ArrowRight"].includes(e.key)
    )
      return;
    e.preventDefault();
    choose(index + (e.key === "ArrowLeft" ? -1 : 1));
    if (e.target.closest(".chapters"))
      markers[index].focus({ preventScroll: true });
  });
  function swipe(el, move) {
    let start;
    el.addEventListener(
      "touchstart",
      (e) => {
        start =
          e.touches.length === 1 && !e.target.closest("input,a,button")
            ? e.touches[0]
            : null;
      },
      { passive: true },
    );
    el.addEventListener("touchcancel", () => (start = null));
    el.addEventListener(
      "touchend",
      (e) => {
        if (!start) return;
        const dx = e.changedTouches[0].clientX - start.clientX;
        const dy = e.changedTouches[0].clientY - start.clientY;
        start = null;
        if (Math.abs(dx) > Math.max(48, 1.5 * Math.abs(dy)))
          move(dx < 0 ? 1 : -1);
      },
      { passive: true },
    );
  }
  swipe(hero, (dir) => choose(index + dir));
  document.addEventListener("visibilitychange", sync);
  reduced.addEventListener("change", pause);
  const menuState = new MutationObserver(sync);
  for (const el of [header, nav])
    menuState.observe(el, { attributes: true, attributeFilter: ["class"] });
  new IntersectionObserver(
    ([entry]) => {
      inView = entry.isIntersecting && entry.intersectionRatio >= 0.2;
      sync();
    },
    { threshold: [0, 0.2] },
  ).observe(hero);
  display(0);

  const methods = all(".method");
  const figure = q(".method-photo");
  const photos = all("[data-media]");
  let active = methods.findIndex((el) => el.open);
  function selectMethod(n) {
    if (n === active) return;
    const item = methods[n];
    // Preserve the outgoing frame until the incoming photograph has decoded.
    const target = photos[n];
    const displayPhoto = () => {
      if (n !== active) return;
      photos.forEach((img, i) => img.classList.toggle("visible", i === n));
    };
    active = n;
    if (target.complete && target.naturalWidth) displayPhoto();
    else target.decode().then(displayPhoto, () => {});
    q(".service-label strong").textContent = item
      .querySelector("summary")
      .textContent.trim();
    q(".service-label span").textContent = "0" + (n + 1) + " / 05";
    if (!reduced.matches)
      q(".service-label").animate(
        [
          { opacity: 0, transform: "translateY(15px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 380, easing: "ease-out" },
      );
  }
  methods.forEach((item, i) => {
    item.ontoggle = () => {
      if (item.open) selectMethod(i);
    };
  });
  function advance(dir) {
    const n = (active + dir + methods.length) % methods.length;
    methods[n].open = true;
    selectMethod(n);
  }
  all("[data-shift]").forEach(
    (btn) => (btn.onclick = () => advance(Number(btn.dataset.shift))),
  );
  swipe(figure, advance);
  new IntersectionObserver(
    ([entry]) => {
      figure.classList.toggle("watching", entry.isIntersecting);
    },
    { threshold: 0.12 },
  ).observe(figure);
})();
