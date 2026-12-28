import { drawSkyline } from "./preview-skyline.js";

import { setupReader } from "./preview-reader.js";

export const entries = [
  {
    id: "research",
    name: "UCLA HCI Research",
    role: "Undergraduate Researcher",
    icon: "ucla-hci-icon.svg",
    url: "https://hci.ucla.edu/",
    title: "AgentAgora",
    video: "/static/portfolio/research-preview-v5.mp4",
    poster: "research-poster-v5.jpg",
    story: [
      "At UCLA, I helped build AgentAgora, a workspace where researchers develop hypotheses with a panel of AI agents. Each agent draws on a different group of published studies.",
      "I built the pipeline that finds relevant papers across five research domains and helped run ten study sessions. I co-authored the AgentAgora paper, submitted to CHI 2027.",
    ],
  },
  {
    id: "lindy",
    name: "Lindy",
    role: "Software Engineer Intern",
    icon: "lindy-symbol-white.svg",
    url: "https://www.lindy.ai/",
    title: "Building approval controls for Lindy Teammate",
    date: "Summer 2026",
    video: "/static/portfolio/lindy-preview-v3.mp4",
    poster: "lindy-poster-v3.jpg",
    story: [
      "One of the changes I shipped at Lindy was taking a minute off the time it took to send an email. The interesting part was figuring out why we were waiting in the first place.",
      "I spent my first two weeks on email and meetings. When we started building Teammate, Lindy’s assistant for Slack, I moved over to work on integrations, approvals, and getting existing users onto the new product.",
      { heading: "Removing the countdown" },
      "An assistant asking for permission and an assistant telling you it’s about to do something can look remarkably similar. In the first case, it needs an answer. In the second, it might just be making you wait.",
      "I checked 68 prompts on one email path. Every one was a countdown. None was waiting for approval. We removed the 60-second delay from a path handling about 28,000 sends a week.",
      { heading: "Where the answer mattered" },
      "For actions that did need a decision, I built controls that let teams set their own rules and respond in Slack or on the web. If the system couldn’t establish permission, the action stopped. Those controls handled 5,104 decisions across 674 workspaces.",
      "The distinction I’d carry into another product is simple: before interrupting someone, be able to say what their answer will change.",
    ],
  },
  {
    id: "meta",
    name: "Meta",
    role: "Production Engineer Fellow",
    icon: "meta-symbol.webp",
    url: "https://about.meta.com/",
    story: [
      "During a 12-week fellowship with Meta and Major League Hacking, I deployed a Flask and MySQL app behind Nginx.",
      "Getting the app online was the first step. I added deployment checks, monitored the host and containers with Prometheus and Grafana, and set up alerts for failed containers and unreachable endpoints.",
    ],
  },
  {
    id: "bonterra",
    name: "Bonterra",
    role: "R&D Engineer Intern",
    icon: "bonterra-symbol.png",
    url: "https://www.bonterratech.com/",
    story: [
      "I researched how AI assistants could work with the software nonprofits already use. I prototyped connections using the Model Context Protocol (MCP).",
    ],
  },
  {
    id: "todd",
    name: "Todd Agriscience",
    role: "Software Engineer Intern",
    icon: "todd-wordmark.svg",
    url: "https://www.toddagriscience.com/",
    story: [
      "I built dashboards for ten clients to compare soil conditions, irrigation, weather, and crop yields. Behind those charts were more than twenty agricultural data streams.",
      "As the team grew from one intern to fourteen engineers, I wrote the onboarding guides and helped new developers get familiar with the codebase.",
    ],
  },
  {
    id: "tensorstax",
    name: "TensorStax",
    role: "Software Engineer Intern",
    icon: "tensorstax-symbol.png",
    url: "https://www.snowflake.com/en/blog/tensorstax-acquisition-agentic-ai/",
    link: "About the acquisition",
    story: [
      "I designed interfaces for enterprise teams to manage data and credentials, with a focus on keeping sensitive workflows secure and responsive. Snowflake later acquired TensorStax.",
    ],
  },
  {
    id: "annie",
    section: "projects",
    name: "Annie",
    role: "A personal assistant in iMessage",
    icon: "annie-symbol-white.svg",
    url: "/blog/annie",
    video: "/demos/annie.mp4",
    poster: "annie-poster.jpg",
  },
  {
    id: "logit",
    section: "projects",
    name: "Logit",
    role: "A simple workout journal",
    icon: "logit-symbol-white.svg",
    url: "/blog/logit",
    video: "/demos/logit.mp4",
    poster: "logit-poster.jpg",
  },
  {
    id: "policyc",
    section: "projects",
    name: "PolicyC",
    role: "A compiler for AI policies",
    symbol: "⌘",
    url: "/blog/policyc",
  },
  {
    id: "blueprint",
    section: "clubs",
    name: "LA Blueprint",
    role: "Software Developer",
    icon: "blueprint-symbol.svg",
    url: "https://lablueprint.org/",
    story: ["I build software for nonprofits with a student-run team at UCLA."],
  },
  {
    id: "hack",
    section: "clubs",
    name: "ACM Hack",
    role: "Software Development Team Lead",
    icon: "acm-hack-symbol-white.png",
    url: "https://hack.uclaacm.com/",
    story: [
      "I lead pro bono software projects for local businesses and mentor students contributing to open source.",
    ],
  },
  {
    id: "explore",
    section: "clubs",
    name: "exploretech.la",
    role: "Software Development Team Lead",
    icon: "exploretech-compass-white.svg",
    url: "https://www.exploretech.la/",
    story: [
      "I lead software development for a student group bringing STEM outreach to underserved communities in Los Angeles.",
    ],
  },
];
export function player(item) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  return `<video controls muted playsinline loop ${reduced.matches ? "" : "autoplay"} poster="/static/portfolio/${item.poster}" src="${item.video}"></video>`;
}

if (document.querySelector("#screen")) setupPreview();
function setupPreview() {
  const $ = (selector) => document.querySelector(selector);
  const media = entries.filter((entry) => entry.video);
  const dialog = $("dialog");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const clock = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  });
  function tick() {
    $("time").textContent = clock.format(new Date());
  }
  tick();
  setInterval(tick, 1000);
  drawSkyline($("canvas"));

  const preview = $("#screen video");
  let pinned = null;
  function show(entry) {
    const item = entry?.video ? entry : pinned;
    if (preview.dataset.id === (item?.id || "")) return;
    preview.dataset.id = item?.id || "";
    preview.hidden = !item;
    $("#open span").textContent = item?.title || item?.name || "View work";
    if (!item) {
      preview.pause();
      return;
    }
    preview.poster = "/static/portfolio/" + item.poster;
    preview.src = item.video;
    preview.muted = true;
    if (!reduced.matches) preview.play().catch(() => {});
  }
  function step(direction) {
    const slides = [null, ...media];
    pinned = slides[(slides.indexOf(pinned) + direction + slides.length) % slides.length];
    show(pinned);
  }
  $("#previous").onclick = () => step(-1);
  $("#next").onclick = () => step(1);

  const article = $("article");
  function display(title, content) {
    preview.pause();
    $("#title").textContent = title;
    article.innerHTML = content;
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  function gallery() {
    display("Selected work", '<div id="demo"></div><nav aria-label="Select demo"></nav>');
    const nav = $("article nav");
    function select(item) {
      $("#demo").innerHTML = player(item) + `<a href="${item.url}">${item.title || item.role} ↗</a>`;
      for (const button of nav.children)
        button.setAttribute("aria-current", button.dataset.id === item.id ? "true" : "false");
    }
    for (const item of media) {
      const button = document.createElement("button");
      button.textContent = item.title === "AgentAgora" ? item.title : item.name;
      button.dataset.id = item.id;
      button.onclick = () => select(item);
      nav.append(button);
    }
    select(pinned || media[0]);
  }
  $("#open").onclick = $("#screen").onclick = gallery;
  $("#close").onclick = () => dialog.close();
  dialog.onclick = (e) => {
    if (e.target === dialog) dialog.close();
  };
  dialog.onclose = () => {
    article.replaceChildren();
    if (!preview.hidden && !reduced.matches) preview.play().catch(() => {});
  };
  $("#copy").onclick = async (e) => {
    const button = e.currentTarget;
    try {
      await navigator.clipboard.writeText($('a[href^="mailto"]').textContent);
      button.dataset.note = "Copied";
    } catch {
      button.dataset.note = "Copy unavailable";
    }
    setTimeout(() => delete button.dataset.note, 1600);
  };
  for (const item of entries) {
    const row = document.createElement("a");
    row.id = item.id;
    row.className = "row";
    row.href = `/preview?work=${item.id}`;
    row.innerHTML = `<span class="icon" aria-hidden="true">${item.icon ? `<img alt="" src="/static/portfolio/${item.icon}">` : `<span>${item.symbol}</span>`}</span><span><span class="name">${item.name}</span><span class="role">${item.role}</span></span>`;
    if (item.video && !$("aside").hidden) {
      row.onmouseenter = () => {
        if (matchMedia("(hover:hover)").matches) show(item);
      };
      row.onfocus = () => {
        if (row.matches(":focus-visible")) show(item);
      };
      row.onmouseleave = row.onblur = () => show(pinned);
    }
    $("#" + (item.section || "experience")).append(row);
  }
  setupReader(entries, player);
}
