// Connect email click-to-copy: toggle class so CSS smoothly transitions both ways.
export function setupLivingMarks() {
  // Wrapping changes both the path height and the inline anchors' positions.
  const past = document.querySelector("#past");
  const rows = [...past.querySelectorAll(".line")];
  const closing = document.querySelector(".closing");
  const mini = past.querySelector(".mini-cooper");
  const routePath = document.createElementNS("http://www.w3.org/2000/svg", "path");
  let routeLen = 0;

  function positionArt() {
    const centers = rows.map(row => row.offsetTop + row.offsetHeight / 2);
    let route = `M26 ${centers.at(-1)}`;
    for (let i = centers.length - 2; i >= 0; i--) {
      const y = centers[i];
      const h = centers[i + 1] - y;
      const x = i % 2 ? 45 : 9;
      const end = i % 2 ? 28 : 26;
      route += ` C${end} ${y + h * .75} ${x} ${y + h * 39 / 72} ${x} ${y + h / 2} S${end} ${y + h / 4} ${end} ${y}`;
    }
    routePath.setAttribute("d", route);
    routeLen = routePath.getTotalLength();
    for (const anchor of closing.querySelectorAll(".inline-org, .dog-link")) {
      const box = anchor.getBoundingClientRect();
      const center = box.left + box.width / 2;
      const tip = anchor.querySelector(".org-tip");
      const inset = tip ? tip.offsetWidth / 2 + 10 : innerWidth <= 470 ? 120 : 146;
      const target = Math.max(inset, Math.min(center, document.documentElement.clientWidth - inset));
      anchor.style.setProperty("--shift", `${target - center}px`);
    }
  }
  const layout = new ResizeObserver(positionArt);
  layout.observe(past);
  layout.observe(closing);
  layout.observe(document.documentElement);
  document.fonts.ready.then(positionArt);

  // Drive the Mini Cooper with transforms instead of CSS offset-path, which can
  // stall at (0, 0) on iOS Safari.
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  if (mini && !motion.matches) {
    const duration = 10500;
    const hw = 10.5;
    const hh = 6;
    let raf = 0;
    let visible = true;
    let covered = !!document.querySelector(".sheet[open]");
    let start = performance.now();
    let pausedAt = start;
    const tick = (now) => {
      if (motion.matches || !visible || covered) {
        raf = 0;
        return;
      }
      if (routeLen > 0) {
        const t = ((now - start) % duration) / duration;
        const d = t * routeLen;
        const pt = routePath.getPointAtLength(d);
        const p2 = routePath.getPointAtLength(Math.min(routeLen, d + 1.5));
        const p1 = routePath.getPointAtLength(Math.max(0, d - 1.5));
        const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x) * (180 / Math.PI);
        const opacity = t < 0.05 ? t / 0.05 : t > 0.93 ? Math.max(0, (1 - t) / 0.07) : 1;
        mini.style.transform = `translate3d(${(pt.x - hw).toFixed(2)}px, ${(pt.y - hh).toFixed(2)}px, 0) rotate(${angle.toFixed(2)}deg)`;
        mini.style.opacity = opacity.toFixed(3);
      }
      raf = requestAnimationFrame(tick);
    };
    const startLoop = () => {
      if (!raf && visible && !covered && !motion.matches) raf = requestAnimationFrame(tick);
    };
    const sheets = new MutationObserver(() => {
      const next = !!document.querySelector(".sheet[open]");
      if (next === covered) return;
      covered = next;
      if (covered) pausedAt = performance.now();
      else start += performance.now() - pausedAt;
      if (!covered) startLoop();
    });
    for (const sheet of document.querySelectorAll(".sheet"))
      sheets.observe(sheet, { attributeFilter: ["open"] });
    const obs = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) startLoop();
    });
    obs.observe(past);
    motion.addEventListener("change", () => {
      if (motion.matches) mini.style.opacity = "0";
      else startLoop();
    });
    startLoop();
  }

  const emailLink = document.querySelector('#index .contacts a[href^="mailto:"]');
  if (!emailLink) return;
  let timer;

  emailLink.addEventListener("click", async (event) => {
    if (event.button || event.metaKey || event.shiftKey || event.ctrlKey || event.altKey) return;
    event.preventDefault();
    const address = emailLink.href.replace(/^mailto:/i, "");
    try {
      await navigator.clipboard.writeText(address);
    } catch {
      const input = document.createElement("textarea");
      input.value = address;
      input.style.position = "fixed";
      input.style.opacity = "0";
      document.body.append(input);
      input.select();
      try {
        if (!document.execCommand("copy")) throw new Error("Clipboard unavailable");
      } catch {
        location.href = emailLink.href;
        return;
      } finally {
        input.remove();
      }
    }
    clearTimeout(timer);
    emailLink.classList.remove("is-copied");
    void emailLink.offsetWidth;
    emailLink.classList.add("is-copied");
    timer = setTimeout(() => {
      emailLink.classList.remove("is-copied");
    }, 1500);
  });
}
