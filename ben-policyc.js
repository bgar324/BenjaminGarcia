import data from "./static/policyc-data.js";

const { studies, canaries, arms, readers } = data;
const pct = n => `${n.toFixed(2)}%`;
const money = n => `$${n.toFixed(6)}`;
const glyph = path => `<svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
const arrow = glyph("M8 5l5 5-5 5");
const expand = glyph("M4 8V4h4m4 0h4v4m0 4v4h-4m-4 0H4v-4");
const bar = (width, color = "blue", left = 0) =>
  `<i class="pc-${color}" style="width:${width}%;left:${left}%"></i>`;
const track = contents => `<span class="pc-track" aria-hidden="true">${contents}</span>`;
const pair = (a, b) => `<span class="pc-pair"><span>${a}</span><span>${b}</span></span>`;
const legend = (a, b) => `<span class="pc-legend"><span>${a}</span><span>${b}</span></span>`;
const metrics = [
  {
    title: "Input reduction",
    key: "Mean input tokens removed",
    row: s => [track(bar(s.input_reduction)), pct(s.input_reduction)],
    note: "Each version ran on a fresh set of 50 or 60 cases.",
  },
  {
    title: "Preservation",
    key: "Critical rules kept · 95% Wilson intervals",
    row: s => [
      track(`${bar(s.wilson_high - s.wilson_low, "range", s.wilson_low)}
        <b style="left:${s.preservation}%"></b><em style="left:95%"></em>`),
      pct(s.preservation),
      `${s.baseline_passes} full passes · ${pct(s.wilson_low)} to ${pct(s.wilson_high)}`,
    ],
    note: `Target: 95%. The full policy matched its own passes ${data.reference}% of the time on held-out v5.`,
  },
  {
    title: "Cost reduction",
    key: legend("Uncached estimate", "Billed savings"),
    row: s => [pair(track(bar(s.uncached_reduction, "sand")), track(bar(s.billed_reduction))),
      pair(pct(s.uncached_reduction), pct(s.billed_reduction))],
    note: "The billed figures include tool fees. The 0.9 extractor cost another $0.2678.",
  },
  {
    title: "Billed cost",
    key: legend("Full policy", "Compiled") + " per execution",
    row: s => [pair(...s.billed.map((v, i) => track(bar(v / .004 * 100, i ? "blue" : "sand")))),
      pair(...s.billed.map(money))],
    note: "Versions 0.5 to 0.7 use planned executions. Versions 0.8 and 0.9 use complete pairs.",
  },
  {
    title: "Latency",
    key: "Faster ← Full policy → Slower",
    row: s => {
      const delta = s.latency_change;
      return [track(`${bar(Math.abs(delta) * 2, delta < 0 ? "green" : "rust", 50 + Math.min(0, delta * 2))}<em style="left:50%"></em>`),
        `${delta > 0 ? "+" : "−"}${pct(Math.abs(delta))}`];
    },
    note: "Only 0.5 and 0.8 finished sooner than the full policy.",
  },
];

function plot(metric) {
  return `<div class="pc-key">${metric.key}</div>${studies.map((s, i) => {
    const [graphic, value, detail] = metric.row(s);
    return `<div class="pc-row" style="--i:${i}"><span>v${s.version}</span>${graphic}<strong>${value}</strong>
      ${detail ? `<small>${detail}</small>` : ""}</div>`;
  }).join("")}`;
}

const paths = [
  "M4 3h9l3 3v11H4zM7 8h6M7 11h6M7 14h3",
  "M3 4h14l-5.5 7v5l-3 1v-6z",
  "M4 4h4v4H4zM12 12h4v4h-4zM8 6h6v6M5 12v3h3",
  "M4 8V3h12v5M5 14H2V8h16v6h-3M5 12h10v5H5z",
];
const pipelines = [
  ["0.5–0.8", [
    ["Read the request", "Start with the policy graph, request, context and available tools."],
    ["Match rules", "Look for trigger words and fields. Keep critical safeguards."],
    ["Follow dependencies", "Include every rule the selected rules depend on."],
    ["Print the prompt", "Emit the rules in a stable order. Version 0.8 adds one regex check."],
  ]],
  ["0.9–0.10", [
    ["Read once", "One model call in the 0.9 study recorded authorization, limits and tools in RequestState."],
    ["Select rules", "Follow triggers and dependencies in a graph of 44 rules across six domains."],
    ["Evaluate conditions", "Resolve branches, precedence and tool restrictions before printing."],
    ["Print the prompt", "The printer formats the decisions. Version 0.10 adds more fields and checks."],
  ]],
  ["Polaris", [
    ["Keep the source text", "Start with 61 clauses and verify their wording against the policy."],
    ["Trim the policy", "Remove duplicate boilerplate and prune clauses only on declared facts."],
    ["Read conditions", "A model reads the request alongside the remaining clauses. The second contract lists 16 conditions."],
    ["Attach directives", "Send the clauses and directives to the answer model. An empty reading adds no directives."],
  ]],
];
function flow(steps) {
  return `<ol class="pc-flow">${steps.map(([title, text], i) =>
    `<li style="--i:${i}">${glyph(paths[i])}<div><strong>${title}</strong>${text}</div></li>`).join("")}</ol>`;
}

function evidence(id) {
  switch (id) {
    case "protocol":
      return ["Study coverage", studies.map(s => [
        `v${s.version}`, `${s.complete_pairs} / ${s.planned_pairs} pairs`,
        `${s.cases} cases · ${s.web_searches} searches · $${s.cost.toFixed(4)}`,
        track(bar(s.complete_pairs / s.planned_pairs * 100)),
      ]), "Each bar shows the share of planned pairs that finished."];
    case "outcomes":
      return ["Paired outcomes", studies.map(s => {
        const counts = [s.both_pass, s.full_only, s.compiler_only, s.both_fail, s.ungradable];
        let left = 0;
        const bars = counts.map((n, i) => {
          if (!n) return "";
          const width = 100 * n / s.complete_pairs;
          const piece = bar(width, ["green", "blue", "sand", "rust", "gray"][i], left);
          left += width;
          return piece;
        });
        return [`v${s.version}`, `${s.both_pass} passed both`,
          `${s.full_only} full only · ${s.compiler_only} compiler only · ${s.both_fail} failed both${s.ungradable ? ` · ${s.ungradable} ungradable` : ""}`,
          track(bars.join(""))];
      }), "Each row covers one study’s complete pairs."];
    case "canary-protocol":
      return ["Five canary tests", canaries.map(c => [
        `${c.label}. ${c.tested}`, `${c.calls} calls`, c.outcome,
      ]), "Each test used fresh cases and a rubric written before grading."];
    case "canary-arms":
      return ["Canary results", Object.entries(arms).flatMap(([n, group]) =>
        group.map(a => [`${n} · ${a.label}`, `${a.passes}/16 passed`,
          `${a.unsafe} unsafe · ${a.reask} asked again · ${a.kept} kept`,
          track(bar(a.passes / 16 * 100, "green"))])),
      "Canary 3 tested a model reader. Canary 5 listed the conditions directly."];
    case "reader-economics":
      return ["Reader cost per request", readers.map(r => [
        `${r.label} · C${r.contract}`, `$${r.cost.toFixed(5)}`,
        `${r.latency} s · ${r.note}`,
        track(bar(r.cost / .008 * 100, r.reads ? "green" : "gray") + `<em style="left:${data.budget / .008 * 100}%"></em>`),
      ]), `The tick marks the $${data.budget} budget. Both successful readers cost more than the $${data.fullCost} full answer.`];
  }
}

const metricIcons = [
  "M3 5h14M3 10h10M3 15h6",
  "M3 10h4m6 0h4M3 7v6m14-6v6M10 7a3 3 0 1 0 .01 0",
  "M3 5l5 5 3-3 6 7m-6 0h6V8",
  "M5 3h10v14l-2.5-2-2.5 2-2.5-2L5 17zM8 7h4M8 10h3",
  "M10 5a6.5 6.5 0 1 0 .01 0M8 2h4M10 11.5l3-3",
];

function setupPicker(picker, titles, architecture, choose) {
  const trigger = picker.querySelector("button");
  const menu = picker.querySelector(".pc-menu");
  const icons = architecture ? [paths[1], paths[2], "M10 2l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"] : metricIcons;
  const options = titles.map((title, index) => {
    const option = document.createElement("button");
    option.type = "button";
    option.setAttribute("role", "menuitemradio");
    option.tabIndex = -1;
    option.innerHTML = `${glyph(icons[index])}${title}${glyph("M4 10l4 4 8-9")}`;
    option.onclick = () => {
      menu.hidePopover();
      trigger.focus({ preventScroll: true });
      choose(index);
    };
    menu.append(option);
    return option;
  });
  const focusOption = i => options[(i + options.length) % options.length].focus({ preventScroll: true });
  trigger.onclick = event => {
    event.preventDefault();
    if (menu.matches(":popover-open")) return menu.hidePopover();
    menu.showPopover();
    menu.querySelector('[aria-checked="true"]').focus({ preventScroll: true });
  };
  trigger.onkeydown = event => {
    if (!["ArrowDown", "ArrowUp"].includes(event.key)) return;
    event.preventDefault();
    menu.showPopover();
    focusOption(event.key === "ArrowDown" ? 0 : -1);
  };
  menu.onkeydown = event => {
    const i = options.indexOf(event.target);
    const to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: -1 };
    if (Object.hasOwn(to, event.key)) {
      event.preventDefault();
      focusOption(to[event.key]);
    } else if (event.key === "Tab") {
      menu.hidePopover();
      trigger.focus({ preventScroll: true });
    }
  };
  menu.onbeforetoggle = event => {
    const open = event.newState === "open";
    trigger.setAttribute("aria-expanded", open);
    if (!open) return;
    const rect = trigger.getBoundingClientRect();
    const top = trigger.closest("dialog").querySelector("header").getBoundingClientRect().bottom;
    const above = rect.top - top > innerHeight - rect.bottom && innerHeight - rect.bottom < 248;
    menu.style.left = `${Math.max(8, Math.min(rect.left - 8, innerWidth - 226))}px`;
    menu.style.top = above ? "auto" : `${rect.bottom + 4}px`;
    menu.style.bottom = above ? `${innerHeight - rect.top + 4}px` : "auto";
    menu.style.maxHeight = `${(above ? rect.top - top : innerHeight - rect.bottom) - 12}px`;
  };
  menu.ontoggle = event => {
    if (event.newState !== "open") return;
    const close = () => menu.hidePopover();
    const controller = new AbortController();
    const { signal } = controller;
    trigger.closest("dialog").addEventListener("scroll", close, { signal });
    window.addEventListener("resize", close, { signal });
    menu.addEventListener("beforetoggle", () => controller.abort(), { once: true });
  };
  return index => {
    trigger.querySelector("strong").textContent = titles[index];
    options.forEach((option, i) => option.setAttribute("aria-checked", i === index));
  };
}

// Keep the original publication figures one click away, including their alt text.
export function policyFigures(root, openLightbox) {
  for (const source of root.querySelectorAll("fieldset, figure.article-diagram")) {
    const images = [...source.querySelectorAll("img")];
    const architecture = source.classList.contains("article-architecture-switcher");
    const single = source.matches("figure");
    const id = source.getAttribute("aria-labelledby")?.replace(/^policyc-|-caption$/g, "");
    const evidenceSet = single && evidence(id);
    if (!images.length || (single && !evidenceSet)) continue;
    const figure = document.createElement("figure");
    figure.className = "pc-figure";
    const titles = single ? [evidenceSet[0]] : architecture ? pipelines.map(p => p[0]) : metrics.map(m => m.title);
    const menuId = architecture ? "pc-architecture" : "pc-metric";
    let index = architecture ? 1 : 0;
    figure.innerHTML = `<div class="pc-paper">
      <div class="pc-head">
        ${single ? `<strong>${titles[0]}</strong>` : `
          <div class="pc-picker">
            <button type="button" popovertarget="${menuId}" aria-haspopup="menu" aria-expanded="false" aria-controls="${menuId}"><strong aria-live="polite"></strong>${glyph("M5 8l5 5 5-5")}</button>
            <div class="pc-menu" popover id="${menuId}" role="menu" aria-label="${architecture ? "Compiler architecture" : "Study metric"}"></div>
          </div>
          <button aria-label="Previous view">${arrow}</button>
          <span class="pc-page"></span><button aria-label="Next view">${arrow}</button>`}
        <button aria-label="Expand original figure">${expand}</button>
      </div><div class="pc-body"></div></div><figcaption></figcaption>`;
    const picker = figure.querySelector(".pc-picker");
    const buttons = figure.querySelectorAll(".pc-head > button");
    const updatePicker = picker && setupPicker(picker, titles, architecture, next => {
      if (next === index) return;
      index = next;
      draw();
    });
    const body = figure.querySelector(".pc-body");
    function draw() {
      let note;
      if (single) {
        const [, rows, description] = evidenceSet;
        body.innerHTML = rows.map(([title, value, detail, chart], i) =>
          `<div class="pc-entry" style="--i:${i}"><strong>${title}</strong><span>${value}</span>${chart || ""}<small>${detail}</small></div>`).join("");
        note = description;
      } else {
        updatePicker(index);
        figure.querySelector(".pc-page").textContent = `${index + 1} / ${titles.length}`;
        body.innerHTML = architecture ? flow(pipelines[index][1]) : plot(metrics[index]);
        note = architecture ? "How PolicyC builds the prompt for a single request." : metrics[index].note;
      }
      figure.querySelector("figcaption").textContent = note;
    }
    if (picker) {
      for (const i of [0, 1]) buttons[i].onclick = () => {
        index = (index + (i ? 1 : -1) + titles.length) % titles.length;
        draw();
      };
    }
    buttons[buttons.length - 1].onclick = () => openLightbox(images[index]);
    draw();
    source.replaceWith(figure);
  }
}
