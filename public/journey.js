// Timeline progress belongs to the browser's scroll position, including history and fast reversals.
const sequence = document.querySelector(".journey");
const stage = sequence.querySelector(".journey-stage");
const frames = sequence.querySelectorAll("[data-frame]");
const stops = sequence.querySelectorAll("[data-stop]");
const captions = sequence.querySelectorAll("article");
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (value, limit = 1) => Math.min(limit, Math.max(0, value));
const route = stage.querySelector(".draw");
const van = stage.querySelector(".van");
const length = route.getTotalLength();
const truck = stage.querySelector(".line span");
const model = stage.querySelector(".carton");
const scanner = stage.querySelector(".beam");
const map = stage.querySelector(".map-shell");
let frame = 0,
  step = 0;

function paint(x) {
  const i = clamp(Math.round(x), 4);
  if (i !== step) {
    stage.dataset.chapter = String(i);
    frames.forEach((photo) =>
      photo.classList.toggle("on", Number(photo.dataset.frame) === i),
    );
    captions.forEach((caption, j) => (caption.hidden = i !== j));
    stops.forEach((stop, j) =>
      stop.setAttribute("aria-pressed", String(i === j)),
    );
    step = i;
  }
  const offset = x - i;
  truck.style.transform = "scaleX(" + clamp(x / 4) + ")";
  if (i === 1) {
    model.style.transform =
      "translate3d(0," +
      -offset * 14 +
      "%,0) rotateX(" +
      (-18 + offset * 11) +
      "deg) rotateY(" +
      (-26 + offset * 72) +
      "deg)";
    scanner.style.top = 100 * clamp(0.49 + offset * 1.75) + "%";
  } else if (i === 3) {
    const fraction = clamp(0.695 + offset * 0.59);
    const point = route.getPointAtLength(length * fraction);
    route.style.setProperty("--finish", 100 - fraction * 100);
    van.style.visibility = "visible";
    van.setAttribute("cx", point.x);
    van.setAttribute("cy", point.y);
    map.style.transform = "scale(" + (1 + offset * 0.12) + ")";
  } else {
    const img = stage.querySelector(".on img");
    if (img) img.style.transform = "scale(" + (1.1 - offset * 0.16) + ")";
  }
}
// Move the seal, the consignment and the handwritten enclosure on a single timeline.
const hero = document.querySelector(".hero");
const seal = document.querySelector(".story-tape div");
const letter = stage.querySelector(".recipe");
const circle = letter.querySelector("path");
const stills = [...frames].sort((a, b) => a.dataset.frame - b.dataset.frame);
let following;
function ramp(t, a, b) {
  const f = clamp((t - a) / (b - a));
  return f * f * (3 - 2 * f);
}
function compose(x) {
  const reading = x > -0.75;
  if (reading !== following) {
    following = reading;
    document.dispatchEvent(
      new CustomEvent("journey-reading", { detail: reading }),
    );
  }
  const entry = ramp(x, -1, 0);
  hero.inert = !calm.matches && x > -0.58;
  hero.style.setProperty("--departing", entry);
  seal.style.translate = -entry * 23 + "% 0";
  const start = ramp(x, -0.54, -0.05);
  const tucked = ramp(x, 0.035, 0.46);
  const open = ramp(x, 3.58, 3.98);
  letter.style.setProperty("--written", start - tucked + open);
  letter.style.transform =
    "translate3d(" +
    ((1 - start) * 25 - open * 5) +
    "%," +
    ((1 - start) * 48 + tucked * 28) +
    "%,0) rotate(" +
    (-16 + start * 9 + tucked * 11 + open * 3) +
    "deg) scale(" +
    (0.79 + start * 0.21 - tucked * 0.47 + open * 0.4) +
    ")";
  circle.style.strokeDashoffset = 1 - ramp(x, 3.77, 4);
  // Progressively uncover each scene from the direction of travel.
  stills.forEach((item, i) => {
    const visible = (x > i - 0.69 && x < i + 0.69) || (i === 0 && x < 0);
    item.style.visibility = visible ? "visible" : "hidden";
    if (!visible) return;
    const exposure = i === 0 ? 1 : ramp(x, i - 0.67, i - 0.33);
    item.style.setProperty("--exposure", exposure);
  });
}
// The camera holds on the last scan until the table fills the frame.
const ending = document.querySelector(".sunday");
const dinner = ending.querySelector(".table-scene");
const delivery = document.querySelector("#delivery");
const network = document.querySelector(".ports");
const panel = document.querySelector(".next-route");
const from = panel.elements.namedItem("from");
const to = panel.elements.namedItem("to");
const reverse = panel.querySelector("button");
const codes = new Map(
  [...network.querySelectorAll("a[data-code]")].map((a) => [
    a.textContent.trim(),
    a.dataset.code,
  ]),
);
const endpoints = network.querySelectorAll(".airmail span");
const air = network.querySelector(".airmail");
const arc = air.querySelector("path");
const beacon = air.querySelector(".beacon");
const gallery = delivery.querySelector(".method-photo");
const harbour = network.querySelector(":scope > img");
let replay;
function routePosition(t) {
  // Quadratic arc, from KHI to LHE. Keep the pin on the same curve as the stroke.
  arc.style.strokeDashoffset = String(1 - t);
  beacon.setAttribute(
    "transform",
    "translate(" + (10 + 310 * t) + "," + (90 - 320 * t * (1 - t)) + ")",
  );
  air.style.setProperty("--arrived", ramp(t, 0.72, 1));
}
function redraw() {
  endpoints[0].textContent = codes.get(from.value);
  endpoints[1].textContent = codes.get(to.value);
  cancelAnimationFrame(replay);
  if (calm.matches) return routePosition(1);
  const start = performance.now();
  function tick(now) {
    const t = calm.matches ? 1 : clamp((now - start) / 820);
    routePosition(ramp(t, 0, 1));
    replay = t < 1 ? requestAnimationFrame(tick) : 0;
  }
  replay = requestAnimationFrame(tick);
}
// Local element positions keep the motion in sync even when the photo
// stacks above the accordion or the route moves below the form.
function camera(viewport, photo, port, routeBox) {
  const still = calm.matches;
  const progress = (r) => clamp((viewport - r.top) / (viewport + r.height));
  const pan = still ? 0.52 : progress(photo);
  const entry = still
    ? 1
    : ramp(
        (viewport - photo.top) / Math.min(photo.height, viewport),
        0.01,
        0.85,
      );
  gallery.style.setProperty("--lens", pan);
  gallery.style.setProperty("--develop", entry);
  gallery.style.setProperty(
    "--zoom",
    still ? 1 : 1.065 + 0.2 * (1 - entry) + 0.135 * ramp(pan, 0.42, 0.95),
  );
  const drift = still ? 0.5 : progress(port);
  const wide = still ? 1 : ramp((viewport - port.top) / viewport, 0.02, 0.92);
  harbour.style.transform = still
    ? "none"
    : "translate3d(0," +
      (drift - 0.5) * 15 +
      "%,0) scale(" +
      (1.07 + (1 - wide) * 0.24) +
      ")";
  network.style.setProperty("--unfold", wide);
  if (!replay)
    routePosition(still ? 1 : ramp(1 - routeBox.top / viewport, 0.025, 0.37));
}
for (const field of [from, to]) {
  const other = field === from ? to : from;
  field.addEventListener("change", () => {
    if (from.value === to.value) other.value = field.dataset.previous;
    redraw();
  });
}
function rememberRoute() {
  from.dataset.previous = from.value;
  to.dataset.previous = to.value;
}
panel.addEventListener("change", rememberRoute);
rememberRoute();
reverse.addEventListener("click", () => {
  [from.value, to.value] = [to.value, from.value];
  rememberRoute();
  redraw();
});
const ingredient = letter.querySelector("em");
const narrow = matchMedia("(max-width: 499px), (max-width: 740px) and (height > 600px)");
let origin;
let previousEnd = -1;
function remeasure() {
  origin = undefined;
  previousEnd = -1;
  schedule();
}
function finishStory(height, top, servicesTop, portTop) {
  const t = calm.matches ? 1 : clamp(1 - top / height);
  if (t !== previousEnd) {
    // Read the marked words once the final recipe is in position. The
    // same coordinates work in reverse and after a jump past the scene.
    if (!calm.matches && t > 0 && t < 1) {
      if (!origin) {
        const note = ingredient.getBoundingClientRect();
        const box = stage.getBoundingClientRect();
        const width = box.width;
        const x = note.left - box.left + note.width / 2;
        const y = note.top - box.top + note.height / 2;
        const targetX = width * (narrow.matches ? 0.54 : 0.7);
        const targetY = height * (narrow.matches ? 0.32 : 0.46);
        const reach = Math.hypot(
          Math.max(targetX, width - targetX),
          Math.max(targetY, dinner.offsetHeight - targetY),
        );
        origin = { x, y, targetX, targetY, reach };
      }
      const { x, y, targetX, targetY, reach } = origin;
      const move = ramp(t, 0.11, 0.51);
      const panX = (x - targetX) * (1 - move);
      const panY = (y - targetY) * (1 - move);
      dinner.style.setProperty("--focus-x", targetX + panX + "px");
      dinner.style.setProperty("--focus-y", targetY + panY + "px");
      dinner.style.setProperty("--pan-x", panX + "px");
      dinner.style.setProperty("--pan-y", panY + "px");
      dinner.style.setProperty(
        "--iris",
        (reach + 2) * ramp(t, 0.015, 0.655) + "px",
      );
    } else {
      dinner.style.setProperty("--iris", t ? "150vmax" : "0px");
      dinner.style.setProperty("--pan-x", "0px");
      dinner.style.setProperty("--pan-y", "0px");
    }
    stage.style.setProperty(
      "--rail-visible",
      calm.matches ? 1 : 1 - ramp(t, 0, 0.18),
    );
    stage.style.setProperty(
      "--note-visible",
      calm.matches ? 1 : 1 - ramp(t, 0.15, 0.26),
    );
    stage.style.setProperty(
      "--story-visible",
      calm.matches ? 1 : 1 - ramp(t, 0.045, 0.24),
    );
    dinner.style.setProperty("--shade", ramp(t, 0.19, 0.5));
    dinner.style.setProperty("--appear", ramp(t, 0.55, 0.81));
    dinner.style.setProperty("--pen", 1 - ramp(t, 0.72, 0.97));
    dinner.style.setProperty("--zoom", 1.22 - 0.22 * ramp(t, 0, 0.94));
    stage.inert = !calm.matches && t > 0.18;
    dinner.inert = !calm.matches && t < 0.58;
    previousEnd = t;
  }
  delivery.style.setProperty(
    "--parcel",
    calm.matches ? 1 : ramp(1 - servicesTop / height, 0.05, 0.71),
  );
  network.style.setProperty(
    "--branch",
    calm.matches ? 1 : ramp(1 - portTop / height, 0.1, 0.72),
  );
}
function render() {
  frame = 0;
  const photo = gallery.getBoundingClientRect();
  const port = network.getBoundingClientRect();
  const routeBox = air.getBoundingClientRect();
  const height = stage.offsetHeight;
  const top = ending.getBoundingClientRect().top;
  const servicesTop = delivery.getBoundingClientRect().top;
  const rect = sequence.getBoundingClientRect();
  camera(innerHeight, photo, port, routeBox);
  if (calm.matches) {
    compose(-1);
    stills.forEach((el) => el.style.removeProperty("visibility"));
    paint(step);
    finishStory(height, top, servicesTop, port.top);
    return;
  }
  const span = rect.height - height;
  if (span <= 0) return;
  const x =
    rect.top > 0 ? -clamp(rect.top / height) : clamp((-rect.top / span) * 4, 4);
  compose(x);
  paint(Math.max(x, 0));
  finishStory(height, top, servicesTop, port.top);
}
function schedule() {
  if (!frame) frame = requestAnimationFrame(render);
}
function choose(index) {
  if (!calm.matches) {
    const rect = sequence.getBoundingClientRect();
    const top =
      scrollY + rect.top + ((rect.height - stage.offsetHeight) * index) / 4;
    window.scrollTo({ top, behavior: "instant" });
  }
  paint(index);
}
stops.forEach((button, i) => {
  button.addEventListener("click", () => choose(i));
  button.addEventListener("keydown", (event) => {
    const target = {
      ArrowLeft: (i + 4) % 5,
      ArrowRight: (i + 1) % 5,
      Home: 0,
      End: 4,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    stops[target].focus({ preventScroll: true });
    choose(target);
  });
});
for (const img of sequence.querySelectorAll('img[src$=".webp"]')) {
  const fallback = () => {
    if (!img.src.endsWith("/cargo.webp")) img.src = "/media/cargo.webp";
  };
  img.addEventListener("error", fallback, { once: true });
  if (img.complete && !img.naturalWidth) fallback();
}
document.fonts.ready.then(remeasure);
calm.addEventListener("change", remeasure);
window.addEventListener("scroll", schedule, { passive: true });
window.addEventListener("resize", remeasure);
window.addEventListener("pageshow", () => {
  rememberRoute();
  endpoints[0].textContent = codes.get(from.value);
  endpoints[1].textContent = codes.get(to.value);
  remeasure();
});
sequence.classList.add("ready");
render();
