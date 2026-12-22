import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import { after, before, test } from "node:test";
import { chromium, firefox, webkit } from "playwright";

let server;
let browser;
let base;

before(async () => {
  server = spawn("python3", ["scripts/serve.py", "--port", "0"], {
    cwd: fileURLToPath(new URL("../", import.meta.url)),
    stdio: ["ignore", "pipe", "ignore"],
  });
  base = await new Promise((resolve, reject) => {
    const lines = createInterface({ input: server.stdout });
    const timeout = setTimeout(() => reject(new Error("Preview did not start")), 10000);
    server.once("error", reject);
    server.once("exit", code => reject(new Error(`Preview exited: ${code}`)));
    lines.on("line", line => {
      const match = line.match(/http:\/\/127\.0\.0\.1:\d+/);
      if (match) {
        clearTimeout(timeout);
        lines.close();
        resolve(match[0]);
      }
    });
  });
  const engine = process.env.BROWSER || "chromium";
  browser = await ({ chromium, firefox, webkit })[engine].launch({
    headless: true,
    ...(engine === "chromium" && process.env.CHROME_BIN
      ? { executablePath: process.env.CHROME_BIN } : {}),
  });
});

after(async () => {
  await browser?.close();
  server?.kill();
});

const settle = (page, path, heading) => page.waitForFunction(({ path, heading }) =>
  location.pathname === path && document.querySelector("h1")?.textContent.includes(heading) &&
  !document.documentElement.classList.contains("is-changing"), { path, heading });

async function homepage(t) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  t.after(() => context.close());
  const page = await context.newPage();
  await page.goto(base + "/");
  await page.waitForFunction(() => history.state?.source === "swup");
  return page;
}

test("the old page stays painted during a slow fetch and the document survives the swap", async t => {
  const page = await homepage(t);
  await page.evaluate(() => {
    window.marker = "original-document";
    window.previousMain = document.querySelector("main");
  });
  let release;
  let requested;
  const gate = new Promise(resolve => { release = resolve; });
  const arrival = new Promise(resolve => { requested = resolve; });
  await page.route(base + "/blog/logit", async route => {
    requested();
    await gate;
    await route.continue();
  });
  await page.locator('a[href="/blog/logit"]').click();
  await arrival;
  try {
    assert.deepEqual(await page.evaluate(() => ({
      connected: window.previousMain.isConnected,
      same: document.querySelector("main") === window.previousMain,
      opacity: getComputedStyle(window.previousMain).opacity,
    })), { connected: true, same: true, opacity: "1" });
  } finally {
    release();
  }
  await settle(page, "/blog/logit", "Building Logit");
  assert.equal(await page.evaluate(() => window.marker), "original-document");
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"),
    "https://www.bentgarcia.com/blog/logit");
  assert.equal(await page.evaluate(() => document.activeElement.tagName), "BODY");
  await page.locator('a[href="/"]').click();
  await settle(page, "/", "I build software");
  assert.equal(await page.locator('meta[property="article:published_time"]').count(), 0);
});

test("the shared stylesheet stays loaded on the Projects round trip", async t => {
  const page = await homepage(t);
  const css = await page.locator('link[href="/styles.css"]').evaluateHandle(link => link.sheet);
  for (const [path, heading] of [["/projects", "All Projects"], ["/", "I build software"]]) {
    await page.locator(`a[href="${path}"]`).click();
    await settle(page, path, heading);
    assert.ok(await css.evaluate(sheet => [...document.styleSheets].includes(sheet)));
  }
});

test("every page uses the homepage intro keyframes and timing", async t => {
  const page = await homepage(t);
  const intro = () => page.evaluate(() => {
    const title = document.querySelector('.article-header, h1');
    const first = document.querySelector('.intro > :first-child, .projects-header > :first-child, .article-nav, .not-found > :first-child');
    return [first, title].map(element => {
      const animation = element.getAnimations().find(a => a.animationName === 'fade-in-up');
      return { timing: animation.effect.getTiming(), frames: animation.effect.getKeyframes() };
    });
  });
  const home = await intro();
  for (const path of ['/projects', '/blog/annie', '/blog/logit', '/blog/policyc', '/404']) {
    await page.goto(base + path, { waitUntil: 'domcontentloaded' });
    assert.deepEqual(await intro(), home, path);
  }
});

test("Projects stays styled until home previews resume", async t => {
  const page = await homepage(t);
  const preview = page.locator(".project-grid video").first();
  await page.locator('.section-link[href="/projects"]').waitFor({ state: 'visible' });
  await page.locator('.project-grid').evaluate(grid => grid.scrollIntoView({ block: 'center' }));
  const playable = await preview.evaluate(video => video.canPlayType('video/mp4; codecs="avc1.42E01E"'));
  if (playable) await page.waitForFunction(() => document.querySelector('.project-grid video').currentTime > 0.25);
  const original = await preview.elementHandle();
  await page.evaluate(() => {
    window.archiveFrames = [];
    const sample = () => {
      const filters = document.querySelector('.project-filters');
      if (filters) {
        archiveFrames.push(getComputedStyle(filters).display === 'flex' &&
          filters.querySelector('input').offsetWidth === 1 &&
          getComputedStyle(document.querySelector('.projects-list')).display === 'grid');
      }
      requestAnimationFrame(sample);
    };
    sample();
  });
  // Trigger the link without Playwright scrolling it away from the previews.
  await page.locator('a[href="/projects"]').evaluate(link => link.click());
  await settle(page, "/projects", "All Projects");
  const pausedAt = await original.evaluate(video => video.currentTime);
  await page.locator('a[href="/"]').click();
  await settle(page, "/", "I build software");
  const frames = await page.evaluate(() => archiveFrames);
  assert.ok(frames.length && frames.every(Boolean));
  if (playable) {
    assert.ok(await original.evaluate(video => video.isConnected && video.readyState >= 2));
    await page.waitForFunction(time => document.querySelector('.project-grid video').currentTime > time, pausedAt);
  }
});

test("failed Back reloads the selected page without losing Forward or leaving manual restoration", async t => {
  const page = await homepage(t);
  await page.locator('a[href="/projects"]').click();
  await settle(page, "/projects", "All Projects");
  const historyLength = await page.evaluate(() => history.length);
  let failedRequests = 0;
  await page.route(base + "/", route => {
    if (route.request().isNavigationRequest()) return route.continue();
    failedRequests++;
    return route.fulfill({ status: 503, contentType: "text/html", body: "Unavailable" });
  });
  await page.route("**/static/navigation-vendor.js*", route => route.abort());
  await page.goBack();
  await settle(page, "/", "I build software");
  await page.waitForLoadState("load");
  assert.equal(failedRequests, 1);
  assert.equal(await page.evaluate(() => history.length), historyLength);
  assert.equal(await page.evaluate(() => history.scrollRestoration), "auto");
  await page.goForward();
  await settle(page, "/projects", "All Projects");
});

test("repeated history entries restore their own scroll positions", async t => {
  const page = await homepage(t);
  await page.locator('a[href="/blog/logit"]').scrollIntoViewIfNeeded();
  const firstHome = await page.evaluate(() => scrollY);
  await page.locator('a[href="/blog/logit"]').click();
  await settle(page, "/blog/logit", "Building Logit");
  await page.evaluate(() => scrollTo({ top: 800, behavior: "instant" }));
  await page.evaluate(() => document.querySelector('a[href="/"]').click());
  await settle(page, "/", "I build software");
  assert.equal(await page.evaluate(() => scrollY), firstHome);
  await page.evaluate(() => scrollTo({ top: 1600, behavior: "instant" }));
  const secondHome = await page.evaluate(() => scrollY);
  assert.notEqual(secondHome, firstHome, "History entries must exercise distinct scroll positions");
  await page.evaluate(() => document.querySelector('a[href="/projects"]').click());
  await settle(page, "/projects", "All Projects");
  await page.goBack();
  await settle(page, "/", "I build software");
  assert.equal(await page.evaluate(() => scrollY), secondHome);
  await page.goBack();
  await settle(page, "/blog/logit", "Building Logit");
  assert.equal(await page.evaluate(() => scrollY), 800);
  await page.goBack();
  await settle(page, "/", "I build software");
  assert.equal(await page.evaluate(() => scrollY), firstHome);
});

test("a late response cannot replace a more recent destination", async t => {
  const page = await homepage(t);
  let release;
  let requested;
  const gate = new Promise(resolve => { release = resolve; });
  const arrival = new Promise(resolve => { requested = resolve; });
  // Video range requests can keep the page busy; wait for this response, not network idle.
  const lateResponse = page.waitForResponse(response => response.url() === base + "/blog/logit");
  await page.route(base + "/blog/logit", async route => {
    requested();
    await gate;
    await route.continue();
  });
  await page.locator('a[href="/blog/logit"]').click();
  await arrival;
  try {
    await page.locator('a[href="/blog/annie"]').click();
    await settle(page, "/blog/annie", "Building Annie");
  } finally {
    release();
  }
  await (await lateResponse).finished();
  await page.evaluate(async () => {
    for (let i = 0; i < 12; i++) await new Promise(requestAnimationFrame);
  });
  assert.equal(new URL(page.url()).pathname, "/blog/annie");
  assert.match(await page.locator("h1").textContent(), /Building Annie/);
});

test("same-page fragments keep their document and relinquish enhancement", async t => {
  const page = await homepage(t);
  await page.evaluate(() => {
    window.fragmentMarker = "original-document";
    location.hash = "experience-heading";
  });
  await page.waitForFunction(() => history.scrollRestoration === "auto");
  assert.equal(await page.evaluate(() => window.fragmentMarker), "original-document");
  assert.equal(await page.evaluate(() => location.hash), "#experience-heading");
  assert.ok(Math.abs(await page.locator("#experience-heading")
    .evaluate(element => element.getBoundingClientRect().top)) < 2);
  await page.locator('a[href="/blog/logit"]').click();
  await page.waitForURL(base + "/blog/logit");
  await settle(page, "/blog/logit", "Building Logit");
  assert.equal(await page.evaluate(() => window.fragmentMarker), undefined);
});

test("finished entrances release filters and transforms while scrolling", async t => {
  const page = await homepage(t);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(async () => {
    scrollTo(0, 300);
    await Promise.all(document.getAnimations().map(animation => animation.finished));
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
  });
  const retainedLayers = await page.locator(".intro > *, .portfolio-grid > li").evaluateAll(elements =>
    elements.filter(element => {
      const style = getComputedStyle(element);
      return style.filter !== "none" || style.transform !== "none";
    }).map(element => element.textContent.trim().slice(0, 80)));
  assert.deepEqual(retainedLayers, []);
  await page.evaluate(() => scrollTo(0, 900));
  assert.equal(await page.locator("#campus .portfolio-grid > li").nth(2).evaluate(element =>
    getComputedStyle(element).opacity), "1");
});

test("the archive filters and visible projects enter together in reading order", async t => {
  const page = await homepage(t);
  await page.locator('a[href="/projects"]').click();
  await settle(page, "/projects", "All Projects");
  const frames = await page.evaluate(async () => {
    const rows = [...document.querySelectorAll(".projects-row")]
      .filter(element => getComputedStyle(element).display !== "none");
    const filters = document.querySelector(".project-filters");
    const frames = [];
    for (let i = 0; i < 80; i++) {
      frames.push({
        filters: Number(getComputedStyle(filters).opacity),
        rows: rows.map(element => Number(getComputedStyle(element).opacity)),
      });
      await new Promise(requestAnimationFrame);
    }
    return frames;
  });
  assert.ok(frames.some(frame => frame.filters > 0 && frame.filters < 1),
    "The filter row must enter rather than appear immediately");
  assert.equal(frames[0].rows.length, 6, "Campus projects are the default visible entries");
  assert.ok(frames[0].rows.every((_, index) =>
    frames.some(frame => frame.rows[index] > 0 && frame.rows[index] < 1)),
    "Every visible project must fade in");
  assert.ok(frames.some(frame =>
    frame.rows[0] > frame.rows[1] && frame.rows[1] > frame.rows[2]),
    "Visible projects must enter in reading order, not all at once");
  assert.ok(frames.at(-1).rows.every(opacity => opacity === 1));
  for (const filter of ["personal", "all", "campus"]) {
    await page.locator(`label[for="filter-${filter}"]`).click();
    const replayed = await page.evaluate(async () => {
      for (let i = 0; i < 12; i++) {
        const rows = [...document.querySelectorAll(".projects-row")]
          .filter(element => getComputedStyle(element).display !== "none");
        if (rows.some(element => getComputedStyle(element).opacity !== "1")) return true;
        await new Promise(requestAnimationFrame);
      }
      return false;
    });
    assert.equal(replayed, false, "Filtering must not replay the page entrance");
  }
});

test("refresh and explicit archive visits replay entrances while return history does not", async t => {
  const page = await homepage(t);
  const headingFrames = () => page.locator("h1").evaluate(async element => {
    const frames = [];
    for (let i = 0; i < 12; i++) {
      frames.push(Number(getComputedStyle(element).opacity));
      await new Promise(requestAnimationFrame);
    }
    return frames;
  });
  await page.locator('a[href="/projects"]').click();
  await settle(page, "/projects", "All Projects");
  await page.locator('a[href="/"]').click();
  await settle(page, "/", "I build software");
  assert.ok((await headingFrames()).every(opacity => opacity === 1));
  await page.reload({ waitUntil: "domcontentloaded" });
  assert.ok((await headingFrames()).some(opacity => opacity > 0 && opacity < 1));
  await page.locator('a[href="/projects"]').click();
  await settle(page, "/projects", "All Projects");
  assert.ok((await headingFrames()).some(opacity => opacity > 0 && opacity < 1));
  await page.goBack();
  await settle(page, "/", "I build software");
  assert.ok((await headingFrames()).every(opacity => opacity === 1));
});
