// Connect email click-to-copy: toggle class so CSS smoothly transitions both ways.
export function setupLivingMarks() {
  // Wrapping changes both the path height and the inline anchors' positions.
  const past = document.querySelector("#past");
  const rows = [...past.querySelectorAll(".line")];
  const closing = document.querySelector(".closing");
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
    past.style.setProperty("--route", `path("${route}")`);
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
