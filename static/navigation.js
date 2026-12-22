(() => {
  const footerTimeFormat = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  });
  const updateFooterTime = () => {
    const clock = document.querySelector("[data-footer-time]");
    if (!clock) return;
    const now = new Date();
    clock.dateTime = now.toISOString();
    clock.textContent = footerTimeFormat.format(now);
  };
  updateFooterTime();
  setInterval(updateFooterTime, 1000);

  document.addEventListener("animationend", (event) => {
    if (event.animationName === "fade-in-up") {
      event.target.style.animation = "none";
    }
  });
  document.addEventListener("change", (event) => {
    if (!event.target.matches(".project-filters input")) return;
    document.querySelectorAll(".projects-row").forEach((row) => {
      row.style.animation = "none";
    });
  });

  const pagePath = (url) => url.pathname.replace(/\/index\.html$|\/$/, "").replace(/\.html$/, "") || "/";
  const enteredPages = new Set();
  const prepareEntrance = (url = location.href, { returning = false, replay = false } = {}) => {
    const path = pagePath(new URL(url, location.href));
    // Explicit archive visits replay its entrance; history traversal keeps its place.
    replay ||= path === "/projects" && !returning;
    let seen = enteredPages.has(path);
    try {
      const key = `entrance:${path}`;
      seen ||= sessionStorage.getItem(key) === "seen";
      sessionStorage.setItem(key, "seen");
    } catch {
      // In-memory tracking still prevents replays during enhanced navigation.
    }
    document.documentElement.toggleAttribute("data-return-visit", returning || (seen && !replay));
    enteredPages.add(path);
  };
  prepareEntrance(location.href, {
    replay: performance.getEntriesByType("navigation")[0]?.type === "reload",
  });

  if (!("scrollRestoration" in history)) return;
  history.scrollRestoration = "auto";
  const currentUrl = () => `${location.pathname}${location.search}`;
  const useNativeHistory = () => {
    const renderedUrl = currentUrl();
    // A reload can inherit same-document entries created by the enhanced page.
    addEventListener("popstate", () => {
      history.scrollRestoration = "auto";
      if (currentUrl() !== renderedUrl) location.reload();
    });
  };
  // Fragment visits remain ordinary browser navigation, including initial focus/scroll.
  if (location.hash || !window.Swup || !window.SwupHeadPlugin || !window.SwupA11yPlugin) {
    useNativeHistory();
    return;
  }

  const pages = new Set(["/", "/projects", "/blog/annie", "/blog/logit", "/blog/policyc", "/404"]);
  const isPage = (url) => url.origin === location.origin && !url.hash &&
    pages.has(pagePath(url));
  const stateKey = "__scrollRestorationId";
  const positions = new Map();

  const entry = () => {
    const state = history.state && typeof history.state === "object" ? history.state : {};
    let id = state[stateKey];
    if (typeof id !== "string") {
      id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
      history.replaceState({ ...state, [stateKey]: id }, "");
    }
    return { id, url: currentUrl() };
  };

  const readPosition = (key) => {
    if (positions.has(key)) return positions.get(key);
    try {
      const saved = sessionStorage.getItem(key);
      if (saved === null) return null;
      const position = saved.split(",").map(Number);
      return position.length === 2 && position.every(Number.isFinite) ? position : null;
    } catch {
      return null;
    }
  };

  // This identifies the painted page, not the URL of an in-flight request.
  let visible = entry();
  const savePosition = () => {
    const position = [scrollX, scrollY];
    for (const key of [`scroll-position:entry:${visible.id}`, `scroll-position:url:${visible.url}`]) {
      positions.set(key, position);
      try {
        sessionStorage.setItem(key, position.join(","));
      } catch {
        // Same-document history still works when storage is blocked or full.
      }
    }
  };

  const restorePosition = (useEntry) => {
    const destination = entry();
    const position = (useEntry && readPosition(`scroll-position:entry:${destination.id}`)) ||
      readPosition(`scroll-position:url:${destination.url}`) || [0, 0];
    scrollTo({ left: position[0], top: position[1], behavior: "instant" });
    visible = destination;
  };

  const a11y = new SwupA11yPlugin();
  a11y.announcementDelay = 0;
  let swup;
  let nativeHandoff = false;
  const handToBrowser = () => {
    if (nativeHandoff) return;
    nativeHandoff = true;
    // destroy() alone does not cancel a response that is still loading.
    if (swup.visit && !swup.visit.done) swup.visit.abort();
    history.scrollRestoration = "auto";
    location.reload();
  };

  swup = new Swup({
    containers: ["main"],
    animationSelector: false,
    native: false,
    // Swup updates the head before replacing the old page. Keep its scoped CSS painted.
    plugins: [new SwupHeadPlugin({ awaitAssets: true, persistTags: 'link[rel="stylesheet"]' }), a11y],
    ignoreVisit: (url, { el } = {}) => {
      const target = el?.getAttribute("target");
      return !isPage(new URL(el?.href || url, location.href)) ||
        !!el?.closest("[data-no-swup]") || !!el?.hasAttribute("download") ||
        !!(target && target.toLowerCase() !== "_self");
    },
    skipPopStateHandling: (event) => {
      // Native fragment changes can emit popstate before hashchange.
      if (location.hash && currentUrl() === visible.url) return true;
      if (nativeHandoff) {
        history.scrollRestoration = "auto";
        location.reload();
        return true;
      }
      if (!isPage(new URL(location.href)) || event.state?.source !== "swup") {
        handToBrowser();
        return true;
      }
      return false;
    },
    hooks: {
      enable: () => { history.scrollRestoration = "manual"; },
    },
  });

  swup.hooks.before("visit:start", (visit) => {
    savePosition();
    visit.animation.animate = false;
  });
  swup.hooks.on("page:view", () => {
    updateFooterTime();
    document.dispatchEvent(new Event("portfolio:pageview"));
  });
  swup.hooks.before("content:replace", (visit) => {
    savePosition();
    prepareEntrance(visit.to.url, { returning: visit.history.popstate });
  });
  swup.hooks.replace("content:scroll", (visit) => {
    restorePosition(visit.history.popstate);
    return true;
  });
  swup.hooks.replace("fetch:request", async (visit, args, fetchPage) => {
    const response = await fetchPage(visit, args);
    if (!response.ok || !response.headers.get("content-type")?.includes("text/html") ||
        !isPage(new URL(response.url))) {
      throw new Error("Navigation response is not a site HTML page");
    }
    return response;
  });
  swup.hooks.replace("visit:fail", (visit) => {
    if (nativeHandoff || visit !== swup.visit || visit.done) return;
    nativeHandoff = true;
    history.scrollRestoration = "auto";
    const destination = visit.to.url + visit.to.hash;
    visit.abort();
    // History traversal already selected its destination; never go Back again.
    if (visit.history.popstate || currentUrl() === visit.to.url) {
      location.replace(destination);
    } else {
      location.assign(destination);
    }
  });

  restorePosition(true);
  addEventListener("pagehide", savePosition);
  addEventListener("hashchange", () => {
    if (nativeHandoff) return;
    nativeHandoff = true;
    if (swup.visit && !swup.visit.done) swup.visit.abort();
    history.scrollRestoration = "auto";
    removeEventListener("pagehide", savePosition);
    swup.destroy();
    useNativeHistory();
  });
  addEventListener("pageshow", (event) => {
    if (event.persisted && !nativeHandoff) visible = entry();
  });
})();
