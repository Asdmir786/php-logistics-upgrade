(() => {
  const form = document.querySelector("#staff-access");
  const { staffId, pin } = form.elements;
  const error = document.querySelector("#access-error");
  const submit = form.querySelector("[type=submit]");
  const reveal = document.querySelector("#reveal-pin");
  const clock = document.querySelector("#shift-clock");
  const pk = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Karachi",
    timeStyle: "medium",
  });
  const tick = () => (clock.textContent = pk.format(new Date()) + " PKT");
  tick();
  setInterval(tick, 1000);

  document.querySelector("#fill-access").onclick = () => {
    staffId.value = document.querySelector("#access-id").textContent;
    pin.value = document.querySelector("#access-pin").textContent;
    error.textContent = "";
    submit.focus({ preventScroll: true });
  };
  reveal.onclick = () => {
    const show = pin.type === "password";
    pin.type = show ? "text" : "password";
    reveal.textContent = show ? "Hide" : "Show";
  };
  form.oninput = () => (error.textContent = "");
  form.onsubmit = async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    submit.disabled = true;
    try {
      await request("staff", {
        role: "dispatch",
        staffId: staffId.value,
        pin: pin.value,
      });
      location.replace("/desk");
    } catch (err) {
      error.textContent = err.message;
      submit.disabled = false;
      pin.value = "";
      pin.focus();
    }
  };
})();
