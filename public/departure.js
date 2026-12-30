if (
  !location.hash &&
  performance.getEntriesByType("navigation")[0]?.type !== "back_forward" &&
  !matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  document.documentElement.classList.add("depart");
  const skip = () => document.documentElement.classList.remove("depart");
  setTimeout(skip, 1150);
  for (const event of ["keydown", "wheel", "pointerdown", "pagehide"])
    addEventListener(event, skip, { once: true, passive: true });
}
