const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const toggle = $(".hamburger");
const navigation = $("nav");
const mobile = matchMedia("(max-width:980px)");
function menu(show) {
  navigation.classList.toggle("open", show);
  toggle.setAttribute("aria-expanded", String(show));
}
function adapt() {
  menu(false);
  if (mobile.matches) toggle.after(navigation);
  else $(".version-controls").before(navigation);
}
adapt();
mobile.addEventListener("change", adapt);
toggle.onclick = () => menu(!navigation.classList.contains("open"));
document.addEventListener("click", (e) => {
  if (!toggle.contains(e.target) && !e.target.closest(".product-menu button"))
    menu(false);
});
document.addEventListener("focusin", (e) => {
  if (!toggle.contains(e.target) && !navigation.contains(e.target)) menu(false);
});
document.addEventListener("keydown", (e) => {
  if (
    !e.defaultPrevented &&
    e.key === "Escape" &&
    navigation.classList.contains("open")
  ) {
    menu(false);
    toggle.focus();
  }
});
window.addEventListener("pageshow", () => {
  document.body.classList.remove("turn");
  menu(false);
});
async function request(action, values = {}) {
  const body = new URLSearchParams({
    ...values,
    action,
    csrf: $("meta[name=csrf]").content,
  });
  const r = await fetch(location.pathname, {
    method: "POST",
    body,
    signal: AbortSignal.timeout(9000),
  });
  const result = await r.json();
  if (!r.ok) throw new Error(result.message);
  return result;
}
function warn(e) {
  $("#notice").textContent = e.message;
  setTimeout(() => ($("#notice").textContent = ""), 5000);
}
let switching = false;
for (const button of $$("[data-version]"))
  button.onclick = async () => {
    const version = button.dataset.version;
    if (switching || document.documentElement.classList.contains(version))
      return;
    switching = true;
    try {
      const ship = $("#shipping");
      if (ship)
        sessionStorage.setItem(
          "rv-draft",
          JSON.stringify(Object.fromEntries(new FormData(ship))),
        );
      await request("switch", { version });
      document.documentElement.className = version;
      if (!reduced.matches) {
        document.body.classList.add("turn");
        await new Promise((resolve) => setTimeout(resolve, 520));
      }
      location.reload();
    } catch (err) {
      switching = false;
      warn(err);
    }
  };
for (const btn of $$("[data-role],[data-ref]"))
  btn.onclick = async () => {
    btn.disabled = true;
    try {
      await request(btn.dataset.role ? "staff" : "advance", btn.dataset);
      location.reload();
    } catch (err) {
      btn.disabled = false;
      warn(err);
    }
  };

const map = $(".sheet .route-map");
if (map) {
  const route = $(".draw", map);
  const van = $(".van", map);
  const length = route.getTotalLength();
  let progress = 0,
    frame = 0;
  function travel(target) {
    cancelAnimationFrame(frame);
    const start = performance.now(),
      from = progress;
    function tick(now) {
      const ratio = reduced.matches ? 1 : Math.min(1, (now - start) / 1050);
      progress = from + (target - from) * (1 - (1 - ratio) ** 3);
      route.style.setProperty("--finish", 100 - progress * 100);
      const p = route.getPointAtLength(progress * length);
      van.setAttribute("cx", p.x);
      van.setAttribute("cy", p.y);
      van.style.visibility = "visible";
      if (ratio < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }
  travel(1 - Number(route.style.getPropertyValue("--finish")) / 100);
}

const ship = $("#shipping");
if (ship) {
  const pickup = $("#confirm"),
    hint = $("#problem"),
    summary = $("#summary");
  const initial = summary.textContent;
  const parcel = $("#parcel");
  function resizeParcel() {
    const weight = Math.min(
      30,
      Math.max(0.1, Number(ship.elements.weight.value) || 0.1),
    );
    $("#box-art").style.transform =
      "scale(" + (0.44 + 0.56 * Math.cbrt(weight / 30)) + ")";
  }
  const fields = () => Object.fromEntries(new FormData(ship));
  const query = new URLSearchParams(location.search);
  if (query.has("from")) {
    const from = ship.elements.origin;
    if ([...from.options].some((opt) => opt.value === query.get("from")))
      from.value = query.get("from");
    if (from.value === ship.elements.destination.value)
      ship.elements.destination.value = "Karachi";
  }
  const destination = ship.elements.destination;
  if (query.has("to") && query.get("to") !== ship.elements.origin.value &&
      [...destination.options].some(opt => opt.value === query.get("to"))) {
    destination.value = query.get("to");
  }
  try {
    const draft = JSON.parse(sessionStorage.getItem("rv-draft"));
    if (draft) {
      for (const key of Object.keys(fields()))
        ship.elements[key].value = draft[key];
      sessionStorage.removeItem("rv-draft");
    }
  } catch {}
  resizeParcel();
  ship.oninput = () => {
    pickup.hidden = true;
    parcel.hidden = false;
    resizeParcel();
    summary.textContent = initial;
    hint.textContent = "";
  };
  ship.onsubmit = async (e) => {
    e.preventDefault();
    const values = fields();
    const btn = $("button", ship);
    btn.disabled = true;
    try {
      const estimate = await request("estimate", values);
      if (JSON.stringify(values) !== JSON.stringify(fields())) return;
      const money = document.createElement("strong");
      money.textContent = "PKR " + estimate.amount.toLocaleString("en");
      summary.replaceChildren(
        money,
        values.origin +
          " to " +
          values.destination +
          " · " +
          estimate.days +
          " working day" +
          (estimate.days === 1 ? "" : "s"),
      );
      hint.textContent = "";
      pickup.hidden = false;
      parcel.hidden = true;
      $("select", pickup).focus();
    } catch (e) {
      hint.textContent = e.message;
      pickup.hidden = true;
    } finally {
      btn.disabled = false;
    }
  };
  pickup.onsubmit = async (e) => {
    e.preventDefault();
    const btn = $("button", pickup);
    btn.disabled = true;
    try {
      const result = await request("book", {
        ...fields(),
        ...Object.fromEntries(new FormData(pickup)),
      });
      location.replace("/track?id=" + encodeURIComponent(result.ref));
    } catch (e) {
      hint.textContent = e.message;
      btn.disabled = false;
    }
  };
}
if ($("#filter"))
  $("#filter").oninput = (e) => {
    const query = e.target.value.trim().toLowerCase();
    const branches = $$(".branch");
    for (const branch of branches) {
      branch.hidden = !$("summary", branch)
        .textContent.toLowerCase()
        .includes(query);
      branch.open = !branch.hidden && !!query;
    }
    $("#no-result").hidden = branches.some((b) => !b.hidden);
  };
