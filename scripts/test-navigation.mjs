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

test("homepage loads cleanly at / without noindex or horizontal overflow", async t => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  t.after(() => context.close());
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", err => errors.push(err.message));

  await page.goto(base + "/");
  await page.evaluate(() => document.fonts.ready);

  assert.equal(await page.locator('meta[name="robots"][content="noindex"]').count(), 0);
  assert.equal(await page.locator('a[href^="/ben"]').count(), 0);
  assert.equal(await page.locator("h1").textContent(), "Benjamin Garcia");

  const order = await page.locator("#past .position strong").allTextContents();
  assert.ok(order.indexOf("Lindy") < order.indexOf("Meta"), "Lindy stays above Meta");

  for (const width of [320, 390, 430, 820, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    assert.equal(overflow, false, `horizontal overflow at ${width}px`);
  }
  assert.deepEqual(errors, []);
});

test("shoreline toggles the saved theme and only suppresses bounce near the bottom", async t => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: "reduce",
  });
  t.after(() => page.close());
  await page.goto(base + "/");
  const toggle = page.getByRole("button", { name: "Dark mode" });
  const bounce = () => getComputedStyle(document.documentElement).overscrollBehaviorY;
  assert.equal(await page.evaluate(bounce), "auto");
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await page.waitForSelector("html.at-shore");
  assert.equal(await page.evaluate(bounce), "none");
  const scene = await page.locator(".coast").boundingBox();
  assert.ok(Math.abs(scene.y + scene.height - page.viewportSize().height) < 1);
  await toggle.tap();
  assert.equal(await toggle.getAttribute("aria-pressed"), "true");
  assert.equal(await page.locator(".coast").evaluate(el => el.getAnimations({ subtree: true }).length), 0);
  await page.reload();
  assert.equal(await toggle.getAttribute("aria-pressed"), "true");
  await toggle.press("Enter");
  assert.equal(await toggle.getAttribute("aria-pressed"), "false");
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForSelector("html.at-shore", { state: "detached" });
  assert.equal(await page.evaluate(bounce), "auto");
});

test("phone sheets slide both ways and respect reduced motion", async t => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  t.after(() => page.close());
  await page.goto(base + "/");
  await page.evaluate(() => {
    window.slides = [];
    document.addEventListener("animationend", event => {
      if (event.target.matches(".sheet") && event.animationName.startsWith("slide-"))
        window.slides.push([event.animationName, event.elapsedTime]);
    });
  });
  for (const selector of ["#lindy", "#hack"]) {
    await page.tap(selector);
    const sheet = page.locator(".sheet[open]");
    await sheet.waitFor();
    await sheet.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)));
    assert.equal(await sheet.evaluate(el => el.getBoundingClientRect().top), 0);
    await sheet.locator(".sheet-bar > button").tap();
    await sheet.waitFor({ state: "detached" });
    assert.deepEqual(await page.evaluate(() => window.slides.splice(0)), [
      ["slide-in", 0.5], ["slide-out", 0.5],
    ]);
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.tap("#lindy");
  assert.equal(await page.locator("#article[open]").evaluate(el => el.getAnimations().length), 0);
  await page.keyboard.press("Escape");
  await page.locator("#article[open]").waitFor({ state: "detached" });
  assert.deepEqual(await page.evaluate(() => window.slides), []);
});

test("a touch pull stays attached through pointer capture loss until the finger lifts", async t => {
  if (browser.browserType().name() !== "chromium") return t.skip("Uses Chromium touch input");
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  t.after(() => page.close());
  const cdp = await page.context().newCDPSession(page);
  await page.goto(base + "/?experience=meta");
  const sheet = page.locator("#experience[open]");
  await sheet.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)));
  await sheet.evaluate(el => {
    el.scrollTop = 100;
    const header = el.querySelector("header");
    header.addEventListener("pointerdown", event => {
      header.dataset.pointer = event.pointerId;
    });
  });
  const box = await sheet.locator(".visit").boundingBox();
  const touch = (type, dy) => cdp.send("Input.dispatchTouchEvent", {
    type, touchPoints: dy == null ? [] : [{ x: box.x + 10, y: box.y + 12 + dy }],
  });
  await touch("touchStart", 0);
  for (const dy of [3, 9, 28, 55, 90, 42, 190]) {
    await touch("touchMove", dy);
    if (dy < 28) continue; // Chromium filters small moves before its first touchmove.
    await page.waitForFunction(y => Math.abs(document.querySelector("#experience").getBoundingClientRect().top - y) < 2,
      dy, { timeout: 1500 });
    if (dy === 90) {
      await sheet.locator("header").evaluate(header => {
        for (const type of ["lostpointercapture", "pointercancel"]) {
          header.dispatchEvent(new PointerEvent(type, {
            pointerId: Number(header.dataset.pointer), pointerType: "touch", bubbles: true,
          }));
        }
      });
      await page.waitForTimeout(350); // Hold longer than the entire snap-back transition.
      assert.equal((await sheet.boundingBox()).y, dy);
    }
  }
  assert.equal(await sheet.evaluate(el => el.scrollTop), 100);
  await touch("touchEnd");
  await sheet.waitFor({ state: "detached", timeout: 2000 });
  assert.equal(page.url(), base + "/");
  assert.equal(page.context().pages().length, 1);
});

test("phone header drags dismiss scrolled sheets and preserve taps after short pulls", async t => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  t.after(() => page.close());
  await page.goto(base + "/");
  const sheet = page.locator(".sheet[open]");
  const settle = () => sheet.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)));
  async function pull(selector, distance) {
    const box = await sheet.locator(selector).boundingBox();
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y + distance, { steps: 6 });
    assert.ok(Math.abs((await sheet.boundingBox()).y - distance) < 2);
    await page.mouse.up();
  }
  for (const [row, handle] of [["#lindy", ".identity"], ["#meta", ".visit"], ["#hack", ".sheet-bar > button"]]) {
    await page.tap(row);
    await settle();
    await sheet.evaluate(el => { el.scrollTop = 200; });
    await pull(handle, 22);
    await settle();
    assert.equal((await sheet.boundingBox()).y, 0);
    await pull(handle, 200);
    await sheet.waitFor({ state: "detached" });
    assert.equal(page.url(), base + "/");
    assert.equal(page.context().pages().length, 1);
  }
  await page.tap("#meta");
  await settle();
  await pull(".sheet-bar > button", 20);
  await settle();
  await sheet.locator(".sheet-bar > button").tap();
  await sheet.waitFor({ state: "detached" });
});

test("article sheets open, close with Escape, and keep pointer vs keyboard focus clean", async t => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  t.after(() => context.close());
  const page = await context.newPage();
  await page.goto(base + "/");

  for (const id of ["annie", "lindy", "research", "logit", "policyc"]) {
    await page.click(`#${id}`);
    await page.waitForSelector("#article[open] .writing p");
    assert.equal(new URL(page.url()).searchParams.get("work"), id);
    await page.keyboard.press("Escape");
    await page.waitForSelector("#article[open]", { state: "detached" });
    assert.equal(new URL(page.url()).pathname, "/");
  }

  // Pointer open -> Escape -> Shift/Meta does not paint a ring; Tab does.
  await page.click("#research");
  await page.waitForSelector("#article[open]");
  await page.keyboard.press("Escape");
  await page.waitForSelector("#article[open]", { state: "detached" });
  await page.keyboard.press("Shift");
  assert.equal(await page.locator("#research").evaluate(el => getComputedStyle(el).outlineStyle), "none");
  await page.keyboard.press("Tab");
  assert.equal(await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle), "solid");
});

test("experience and club sheets load directly, including photos and interactive demos", async t => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  t.after(() => context.close());
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", err => errors.push(err.message));
  await page.route("https://player.vimeo.com/**", route => route.abort());

  for (const id of ["research", "lindy", "meta", "bonterra", "todd", "tensorstax", "hack", "explore", "blueprint"]) {
    await page.goto(`${base}/?experience=${id}`);
    await page.waitForSelector("#experience[open] .sheet-content p");
    assert.equal(await page.locator("#experience .sheet-company .souvenir").count(), 1);
    if (id === "explore") {
      assert.equal(await page.locator("#experience .sheet-photo img").count(), 7);
    }
    if (id === "hack") {
      assert.equal(await page.locator("#experience .sheet-photo img").count(), 1);
    }
    if (id === "blueprint") {
      const posterOk = await page.locator(".sheet-embed-frame img").evaluate(async img => {
        await img.decode();
        return img.naturalWidth > 0;
      });
      assert.equal(posterOk, true);
    }
    await page.keyboard.press("Escape");
    await page.waitForSelector("#experience[open]", { state: "detached" });
  }
  assert.deepEqual(errors, []);
});

test("PolicyC custom dropdown and original-figure lightbox work on desktop and mobile", async t => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  t.after(() => context.close());
  const page = await context.newPage();
  await page.goto(`${base}/?work=policyc`);
  await page.waitForSelector(".pc-picker > button");

  const picker = page.locator(".pc-picker > button").first();
  await picker.click();
  await page.waitForSelector(".pc-menu:popover-open");
  await page.locator(".pc-menu:popover-open button").nth(4).click();
  assert.equal((await picker.innerText()).trim(), "Latency");

  await page.getByLabel("Expand original figure").first().click();
  await page.waitForSelector("dialog.lightbox[open]");
  await page.keyboard.press("Escape");
  await page.waitForSelector("dialog.lightbox[open]", { state: "detached" });
});

test("standalone blog routes remain accessible", async t => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  t.after(() => context.close());
  const page = await context.newPage();
  for (const route of ["/blog/annie", "/blog/logit", "/blog/policyc"]) {
    const res = await page.goto(base + route);
    assert.equal(res.status(), 200, route);
    assert.ok((await page.locator("h1").textContent()).trim().length > 0);
  }
});
