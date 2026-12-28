const root = document.documentElement;
const scene = document.querySelector(".coast");
const toggle = scene.querySelector("button");
const color = document.querySelector('meta[name="theme-color"]');
const stars = scene.querySelector(".stars");
const points = [
  [71, 66], [88, 32], [121, 46], [130, 20], [181, 29], [192, 58],
  [206, 18], [217, 39], [230, 74], [250, 24], [263, 61], [280, 44],
  [294, 14], [314, 65], [318, 32], [349, 17], [385, 22], [407, 52],
  [419, 31], [441, 18], [450, 68], [477, 29], [488, 55], [555, 53],
];
for (const [i, [x, y]] of points.entries()) {
  const star = document.createElementNS(stars.namespaceURI, "path");
  star.setAttribute("d", i % 5 ? "M-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" :
    "M0-4Q.6 0 3 0Q.5 0 0 4Q-.6 0-3 0Q-.6 0 0-4");
  star.setAttribute("transform", `translate(${x} ${y})`);
  star.style.setProperty("--delay", `${.39 + (i * 7 % 13) * .024}s`);
  stars.append(star);
}

function syncTheme() {
  const night = root.classList.contains("night");
  toggle.setAttribute("aria-pressed", String(night));
  color.content = getComputedStyle(root).getPropertyValue("--paper").trim();
}
syncTheme();

const motion = matchMedia("(prefers-reduced-motion: no-preference)");
let hinted = false;
const shoreline = new IntersectionObserver(([entry]) => {
  root.classList.toggle("at-shore", entry.isIntersecting);
  if (hinted || entry.intersectionRatio < .85) return;
  hinted = true;
  if (!motion.matches || !matchMedia("(pointer: coarse)").matches) return;
  const orb = scene.querySelector(root.classList.contains("night") ? ".moon" : ".sun");
  const glint = orb.animate([
    { scale: 1, filter: "brightness(1)" },
    { scale: 1.13, filter: "brightness(1.12)" },
    { scale: 1, filter: "brightness(1)" },
  ], { delay: 320, duration: 1050, easing: "ease-in-out" });
  toggle.addEventListener("click", () => glint.cancel(), { once: true });
}, { threshold: [0, .85] });
shoreline.observe(scene);

const dusk = scene.querySelector(".dusk");
let sunset, transition;
function changeLight() {
  const night = root.classList.toggle("night");
  syncTheme();
  try { localStorage.setItem("coast-theme", night ? "night" : "day"); } catch {}
  sunset?.cancel();
  if (motion.matches) {
    // Start at dusk right as the tide crosses the pier, then fade monotonically
    // into night (or day) so the lighting never bounces back and forth.
    sunset = dusk.animate(
      [
        { opacity: 0.92 },
        { opacity: 0.92, offset: 0.18 },
        { opacity: 0 },
      ],
      { duration: 1200, easing: "cubic-bezier(0.32, 0.05, 0.28, 1)" },
    );
  }
}

toggle.addEventListener("click", () => {
  if (!document.startViewTransition || !motion.matches) {
    changeLight();
    return;
  }
  transition?.skipTransition();
  root.classList.add("changing-light");
  const current = document.startViewTransition(changeLight);
  transition = current;
  const finish = () => {
    if (current !== transition) return;
    transition = null;
    root.classList.remove("changing-light");
  };
  current.finished.then(finish, finish);
});
