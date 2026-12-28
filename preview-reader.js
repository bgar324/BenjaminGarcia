import { openSheet, closeSheet, enableSheetDrag } from "./sheet-motion.js?v=2";

// Reuse the original project essays and diagrams without loading their page shell.
const essays = new Map();
function essay(item) {
  if (!essays.has(item.id)) {
    const request = fetch(item.url)
      .then(async (response) => {
        if (!response.ok) throw new Error("Article unavailable");
        const doc = new DOMParser().parseFromString(await response.text(), "text/html");
        const body = doc.querySelector(".article-body");
        if (!body) throw new Error("No article body");
        const title = doc.querySelector(".article-header h1").textContent;
        const links = doc.querySelector(".article-meta")?.innerHTML || "";
        const charts = doc.querySelector("article > fieldset")?.outerHTML || "";
        const bodyClone = body.cloneNode(true);
        if (charts) {
          // Place the interactive chart switcher after the opening section so the story leads.
          const firstSection = bodyClone.querySelector("section");
          const temp = doc.createElement("div");
          temp.innerHTML = charts;
          const chartEl = temp.firstElementChild;
          if (firstSection && chartEl) firstSection.after(chartEl);
          else if (chartEl) bodyClone.prepend(chartEl);
        }
        return { title, links, html: bodyClone.innerHTML };
      })
      .catch(() => {
        essays.delete(item.id);
        return {
          title: item.name,
          links: "",
          html: `<p>Couldn’t load this essay. <a href="${item.url}">Open the original article ↗</a></p>`,
        };
      });
    essays.set(item.id, request);
  }
  return essays.get(item.id);
}

function story(item) {
  const html = item.story
    .map((part) => {
      if (part.heading) return `<h2>${part.heading}</h2>`;
      if (part.image) {
        const src = `/static/portfolio/${part.image}`;
        return `<figure class="article-dashboard">
          <a href="${src}"><img src="${src}" width="${part.width}" height="${part.height}" loading="lazy" alt="${part.alt}"></a>
          <figcaption>${part.caption}</figcaption>
        </figure>`;
      }
      return `<p>${part}</p>`;
    })
    .join("");
  let links = `<a href="${item.url}" target="_blank" rel="noopener">${item.link || "Visit " + item.name} ↗</a>`;
  if (item.id === "research")
    links += ' <a href="https://hypothesis-studio.vercel.app/">Try AgentAgora ↗</a>';
  return { title: item.title, links, html };
}

export function setupReader(entries, player, home = "/preview", renderLinks) {
  const index = document.querySelector("#index");
  const reader = document.querySelector("#reader");
  const sheet = reader.closest("dialog");
  const scrollTarget = sheet || window;
  const scrollRoot = sheet || document.documentElement;
  const pageTitle = document.title;
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  const current = () =>
    entries.find((item) => item.id === new URLSearchParams(location.search).get("work"));
  const back = `<a class="return" href="${home}"><span aria-hidden="true">←</span> Benjamin Garcia</a>`;
  let active, transition, origin;
  let revision = 0;
  let progressBar, scrollCleanup, lightbox;
  history.scrollRestoration = "manual";

  const openLightbox = (img) => {
    if (!lightbox) {
      lightbox = document.createElement("dialog");
      lightbox.className = "lightbox";
      lightbox.setAttribute("aria-label", "Expanded image");
      lightbox.innerHTML = `<button type="button" aria-label="Close image"><img alt="" /></button>`;
      lightbox.onclick = () => lightbox.close();
      document.body.append(lightbox);
    }
    const bigImg = lightbox.querySelector("img");
    bigImg.src = img.closest("a")?.href || img.currentSrc || img.src;
    bigImg.alt = img.alt || "";
    lightbox.showModal();
  };

  const ensureProgress = () => {
    if (!progressBar) {
      progressBar = document.createElement("div");
      progressBar.className = "read-progress";
      progressBar.setAttribute("aria-hidden", "true");
      (sheet?.querySelector("header") || document.body).prepend(progressBar);
    }
    return progressBar;
  };

  function render(item, content) {
    const row = document.getElementById(item.id);
    const title = item.headline || content.title;
    const next = entries.find((entry) => entry.id === item.related);
    const nextIcon = next ? document.getElementById(next.id)?.querySelector(".icon")?.outerHTML || "" : "";
    const nextLink = next
      ? `<a class="related" href="${home}?work=${next.id}">${nextIcon}<span class="related-text"><span class="related-eyebrow">Read next</span><strong>${next.headline}</strong></span><span class="related-arrow" aria-hidden="true">→</span></a>`
      : "";
    const links = item.sources || content.links;
    const identity = item.identity || row.innerHTML;
    if (sheet) sheet.querySelector(".identity").innerHTML = identity;
    reader.innerHTML = `${sheet ? "" : `${back}
      <div class="identity" tabindex="-1" role="heading" aria-level="1">${identity}</div>`}
      <div class="writing">
        ${title && !item.fullIdentity ? `<h2 class="headline">${title}</h2>` : ""}
        ${item.date ? `<p class="date">${item.date}</p>` : ""}
        ${item.video ? player(item) : ""}
        ${content.html}
        ${renderLinks ? "" : `<div class="sources">${links}</div>`}
      </div>
      ${renderLinks ? renderLinks(links) : ""}
      <div class="end">${nextLink || back}</div>`;

    // Add estimated reading time subtly into the header meta line (prose only).
    const writingEl = reader.querySelector(".writing");
    item.enhance?.(writingEl, openLightbox);
    const proseText = [...writingEl.querySelectorAll("p, h2, blockquote, li")]
      .filter((el) => !el.closest("fieldset, figure"))
      .map((el) => el.textContent)
      .join(" ");
    const words = proseText.trim().split(/\s+/).filter(Boolean).length;
    const mins = Math.max(1, Math.round(words / 220));
    const metaEl = (sheet || reader).querySelector(".identity .meta");
    if (metaEl && words > 60) {
      const readSpan = document.createElement("span");
      readSpan.className = "read-time";
      readSpan.innerHTML = `<span>·</span> ${mins} min read`;
      metaEl.append(readSpan);
    }

    // Wire reading progress bar.
    scrollCleanup?.();
    const bar = ensureProgress();
    bar.style.opacity = "1";
    const onScroll = () => {
      const max = scrollRoot.scrollHeight - scrollRoot.clientHeight;
      const pct = max > 0 ? Math.min(1, Math.max(0, scrollRoot.scrollTop / max)) : 0;
      bar.style.transform = `scaleX(${pct})`;
    };
    scrollTarget.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    // Wait for offscreen figures and hidden chart tabs to become visible.
    const figures = sheet && motion.matches && new IntersectionObserver((entries, observer) => {
      for (const { target, intersectionRatio } of entries) {
        if (intersectionRatio < .15) continue;
        observer.unobserve(target);
        const reveal = () => target.classList.add("in-view");
        if (target.matches("img") && !target.complete) {
          target.addEventListener("load", reveal, { once: true });
        } else reveal();
      }
    }, { root: sheet, threshold: .15 });
    if (figures) {
      for (const node of writingEl.querySelectorAll("figure img, .article-log, .pc-figure")) figures.observe(node);
    }
    scrollCleanup = () => {
      scrollTarget.removeEventListener("scroll", onScroll);
      if (figures) figures.disconnect();
    };
    const video = reader.querySelector("video");
    if (video && matchMedia("(hover: hover)").matches) {
      // Keep the opening frame unobscured until the reader interacts with it.
      video.tabIndex = 0;
      video.controls = false;
      video.onpointerenter = video.onfocus = () => {
        video.controls = true;
      };
      video.onpointerleave = video.onblur = () => {
        if (!video.paused && !video.matches(":focus-within") && !document.fullscreenElement)
          video.controls = false;
      };
      video.onpause = () => {
        video.controls = true;
      };
    }
    for (const group of reader.querySelectorAll("fieldset")) {
      const radios = [...group.querySelectorAll("input")];
      const panels = group.querySelectorAll("figure");
      const sync = () =>
        panels.forEach((panel, i) => {
          panel.hidden = !radios[i].checked;
          radios[i].labels[0]?.classList.toggle("selected", radios[i].checked);
        });
      group.onchange = sync;
      sync();
    }
  }

  async function navigate(item, { push = false, initial = false } = {}) {
    const turn = ++revision;
    if (item && !initial && !push && !origin) origin = document.getElementById(item.id);
    const fromReader = !!active;
    const content = item && (item.story ? story(item) : await essay(item));
    if (turn !== revision) return;
    transition?.skipTransition();
    const row = document.getElementById((item || active)?.id);
    const source = item ? origin : reader.querySelector(".identity");
    const bounds = source?.getBoundingClientRect();
    // Only carry the identity across when both ends of the movement are on screen.
    const shared =
      row &&
      !(item && fromReader) &&
      bounds &&
      bounds.bottom > 0 &&
      bounds.top < innerHeight &&
      origin === row &&
      (item || history.state?.fromRow);
    index.querySelector(".travel")?.classList.remove("travel");
    if (shared) row.classList.add("travel");
    const swap = () => {
      if (turn !== revision) return;
      if (push) {
        const previous = history.state || {};
        const depth = fromReader ? previous.depth : 0;
        const y = fromReader ? scrollRoot.scrollTop : scrollY;
        history.replaceState({ ...previous, y, fromRow: origin === row }, "", location.href);
        history.pushState({ depth: depth == null ? null : depth + 1 }, "", row.href);
      }
      active = item;
      index.hidden = !sheet && !!item;
      if (item || !sheet) reader.hidden = !item;
      document.title = item ? `${item.name} — Benjamin Garcia` : pageTitle;
      if (item) {
        if (sheet) openSheet(sheet);
        render(item, content);
      }
      else {
        scrollCleanup?.();
        scrollCleanup = null;
        if (progressBar) {
          progressBar.style.opacity = "0";
          progressBar.style.transform = "scaleX(0)";
        }
        if (sheet) {
          reader.querySelector("video")?.pause();
          closeSheet(sheet, () => {
            if (!initial && !active) (origin || row)?.focus({ preventScroll: true });
          });
        } else reader.replaceChildren();
      }
      (item ? scrollTarget : window).scrollTo(0, history.state?.y || 0);
      const target = item ? (sheet || reader).querySelector(".identity") : origin || row;
      if (!initial && (item || !sheet)) target?.focus({ preventScroll: true });
    };
    if (sheet || initial || !motion.matches || !document.startViewTransition) {
      swap();
      row?.classList.remove("travel");
      return;
    }
    document.documentElement.dataset.reading = item ? "in" : "out";
    transition = document.startViewTransition(swap);
    await transition.finished;
    if (turn === revision) {
      row?.classList.remove("travel");
      delete document.documentElement.dataset.reading;
    }
  }

  for (const link of index.querySelectorAll(`a[href^="${home}?work="]`)) {
    if (sheet) link.setAttribute("aria-haspopup", "dialog");
    const item = entries.find((entry) => entry.id === new URL(link.href).searchParams.get("work"));
    if (!item.story) {
      const preload = () => essay(item);
      link.addEventListener("pointerenter", preload, { once: true });
      link.addEventListener("focus", preload, { once: true });
    }
    link.onclick = (event) => {
      if (event.button || event.metaKey || event.shiftKey || event.ctrlKey || event.altKey) return;
      event.preventDefault();
      origin = link;
      navigate(item, { push: true });
    };
  }
  reader.onclick = (event) => {
    if (event.button || event.metaKey || event.shiftKey || event.ctrlKey || event.altKey) return;
    const img = event.target.closest(".writing figure img");
    if (img) {
      event.preventDefault();
      openLightbox(img);
      return;
    }
    if (!event.target.closest(".return, .related")) return;
    event.preventDefault();
    if (event.target.closest(".related")) {
      navigate(
        entries.find((entry) => entry.id === active.related),
        { push: true },
      );
    } else dismiss();
  };
  function dismiss() {
    if (sheet?.classList.contains("closing-sheet")) return;
    if (history.state?.depth) {
      history.replaceState({ ...history.state, y: scrollRoot.scrollTop }, "", location.href);
      history.go(-history.state.depth);
    } else {
      history.replaceState({ y: 0 }, "", home);
      origin = index.querySelector("h1");
      origin.tabIndex = -1;
      navigate(null);
    }
  }
  if (sheet) {
    enableSheetDrag(sheet, dismiss);
    sheet.querySelector("button").onclick = dismiss;
    sheet.oncancel = (event) => {
      event.preventDefault();
      dismiss();
    };
    sheet.onclick = (event) => {
      if (event.target === sheet && event.clientY < sheet.getBoundingClientRect().top) dismiss();
    };
  }
  window.addEventListener("popstate", () => {
    const item = current();
    if (item !== active) navigate(item);
    else if (!item && location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  });
  document.addEventListener("keydown", (event) => {
    if (
      !sheet && event.key === "Escape" &&
      active &&
      !lightbox?.open &&
      !document.fullscreenElement &&
      !event.defaultPrevented
    )
      reader.querySelector(".return")?.click();
  });
  if (!current() && history.state?.y) scrollTo(0, history.state.y);
  if (current()) {
    index.hidden = !sheet;
    navigate(current(), { initial: true });
  }
}
