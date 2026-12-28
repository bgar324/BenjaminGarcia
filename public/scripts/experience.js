import { examples } from "./examples.js?v=4";
import { openSheet, closeSheet, enableSheetDrag } from "./sheet-motion.js?v=3";

const researchSlides = "https://docs.google.com/presentation/d/1Mn7j3xzLRfucCns8KI3s4tnWP8iLHARsdyeuJLJgjqY/preview";
const aiMusicSlides = "https://docs.google.com/presentation/d/1uOOyRt68oe2vGLUvRXieuuiPVR2yMrdOMaueVZBgDp8/preview";
const hackAgentSlides = "https://docs.google.com/presentation/d/1TD9-VpdAYSFAXMcTMEiXr_EYB5wS5FxmCYJvJ_LUnK4/preview";
const hackVisionSlides = "https://docs.google.com/presentation/d/1Ctrg0FTJcsSoa5KkRE2TGpu5Xx6nYVpdwzAlTWcTk-g/preview";

const details = {
  blueprint: {
    blocks: [
      {
        text: `I joined LA Blueprint this fall and landed on the software development team for <a href="https://createnow.org/">Create Now</a>, a Los Angeles nonprofit that brings arts education and mentoring to youth from underserved communities.`,
      },
      {
        embed: {
          title: "Create Now header video",
          vimeo: "1014053846",
          poster: "/assets/images/blueprint/createnow-poster.webp",
          caption: "Create Now, the nonprofit our team is building for",
        },
      },
      {
        text: "I am still pretty new here, so I do not have a big launch story to share yet. So far it has been a lot of fun getting to know the team, digging into the project, and figuring out how we can build something genuinely useful for Create Now. Check back soon once we have more to show.",
      },
    ],
  },
  hack: {
    blocks: [
      {
        text: `In ACM Hack, I led workshops ranging from building <a href="${hackAgentSlides}">AI agents</a> in HackSchool to <a href="${hackVisionSlides}">Python computer vision</a> for detecting emotions on your face with OpenCV. Each session broke down ideas like tokens, persistent memory, and image preprocessing into something students could build and test live.`,
      },
      {
        photo: {
          src: "/assets/images/hack/hack-team.webp",
          width: 1600,
          height: 1070,
          alt: "The ACM Hack team standing together on stage holding the acm.hack banner.",
          caption: "The ACM Hack team on stage",
        },
      },
      {
        text: `We also worked toward our inaugural Hack on the Hill, a 12-hour beginner workshop open to all UCLA students, sponsored by <a href="https://www.vanta.com/">Vanta</a> and <a href="https://www.oracle.com/">Oracle</a>.`,
      },
      {
        text: "Now I work on the development team, leading outreach to local businesses in Westwood so our interns can build real projects and walk away with tangible development experience.",
      },
    ],
  },
  explore: {
    blocks: [
      {
        text: "I joined exploretech.la in September 2025, right after transferring into UCLA. I started out on the content team, helping put together workshops for our main event. Our goal is to make technology more accessible to underserved high school communities around Los Angeles by bringing students out to campus, teaching them what we know, mentoring them, and keeping the whole space welcoming.",
      },
      {
        photo: {
          src: "/assets/images/exploretech/group.webp",
          alt: "The exploretech.la organizing team gathered on stage under the projected logo.",
          caption: "The exploretech.la team on stage at our main event",
        },
      },
      {
        text: "Earlier in the year I helped lead Ignite, our three-week mini series, where I taught web development to students. Seeing everything come together on the day of the main event felt completely different once the auditorium filled up.",
      },
      {
        pair: [
          {
            src: "/assets/images/exploretech/content.webp",
            alt: "The exploretech.la content team posing on stage.",
            caption: "The content team",
          },
          {
            src: "/assets/images/exploretech/audience.webp",
            alt: "High school students seated across the auditorium at the main event.",
            caption: "Students in the main auditorium",
          },
        ],
      },
      {
        text: "At the main event, I taught BattleBots using XRP controllers and Python. Once students got the code running and the motors moving, they took the robots down to the floor to drive them around, play soccer, and knock each other out.",
      },
      {
        pair: [
          {
            src: "/assets/images/exploretech/presenting.webp",
            alt: "Benjamin presenting a slide showing how software sends instructions to an XRP robot controller and motors.",
            caption: "Walking through how code moves the XRP motors",
          },
          {
            src: "/assets/images/exploretech/kids-interacting.webp",
            alt: "A high school student sitting on the floor steering an XRP robot with a controller.",
            caption: "Testing the robots on the floor",
          },
        ],
      },
      {
        text: `I also co-taught our <a href="${aiMusicSlides}">AI Music workshop</a> with Matthew Chen using <a href="https://suno.com/">Suno</a>. Students experimented with prompts, made their own variations of songs, and presented what they created at the end for raffle tickets.`,
      },
      {
        pair: [
          {
            src: "/assets/images/exploretech/cool.webp",
            alt: "Benjamin and Matthew smiling on a bench in ASUCLA wearing exploretech.la sweatshirts.",
            caption: "Between sessions with Matthew",
          },
          {
            src: "/assets/images/exploretech/serving-food.webp",
            alt: "Benjamin wearing blue gloves and two teammates smiling behind a table of cupcakes and snacks.",
            caption: "Helping serve snacks and cupcakes during the break",
          },
        ],
      },
      {
        text: "It was a really fun day from start to finish. Since then, I transitioned from a content member to a web development lead, and we are working on the club's website redesign.",
      },
    ],
  },
  research: {
    overview: [
      "At UCLA's HCI Lab, I helped build AgentAgora, a tool researchers use to develop hypotheses with a panel of AI agents. Each agent draws on a different group of published studies. In the demo below, the panel explores how writing the first draft yourself might affect your sense of ownership when you use AI to edit it.",
      "My first job was to build the group chat we used for comparison. Researchers could ask the agents questions and revise a draft alongside the conversation. In AgentAgora, they could also see when an agent changed its mind and which part of the discussion led to the change.",
      `I later compared two ways of finding papers across five research areas. I used the <a href="https://api.semanticscholar.org/api-docs/">Semantic Scholar API</a> to find relevant papers and grouped similar ones to give each agent a starting point. I added highlights so a researcher could open an abstract and read the exact sentence an agent cited.`,
      "I ran ten study sessions. My favorite part was asking people what they still needed from the panel. More than one researcher told me the agents played it safe. Even when the agents came up with a promising hypothesis, researchers often had to press them on how they'd actually test it.",
      `I co-wrote the <a href="https://arxiv.org/abs/2612.39896">AgentAgora paper</a>, which CHI 2027 accepted. I also <a href="${researchSlides}">presented the project to Meta and Major League Hacking</a>.`,
    ],
    demo: { caption: "AgentAgora · AI and authorship" },
    posts: ["research"],
  },
  lindy: {
    overview: [
      "I spent my first two weeks at Lindy working on email and meetings for a personal assistant. Then we started building Teammate, a version of Lindy that everyone in a Slack channel could talk to.",
      "In a shared Slack channel, the person asking Lindy to send an email could be a coworker of the person who connected the Gmail account. We had to keep track of whose address Lindy would send from and who could approve the message.",
      `I brought personal and shared accounts together on the <a href="https://docs.lindy.ai/integrations/overview">Integrations page</a> and built the rules that let admins decide when Lindy had to ask first. People could approve a request in Slack or on the web. If we couldn't verify permission, Lindy stopped. By the end of the summer, the system had recorded 5,104 decisions across 674 workspaces.`,
      `I also led the engineering work to move existing users to Teammate. They had to <a href="https://docs.lindy.ai/teammate/setup">connect Slack</a>, and we had to bring along what Lindy had already learned about them. We let one workspace through, watched it finish, then closed access while we checked the results. By the time I left, 78 workspaces had made the switch.`,
    ],
    demo: { caption: "Lindy Teammate in Slack" },
    posts: ["lindy"],
  },
  meta: {
    demo: { caption: "MLH portfolio · Community timeline", src: "/assets/videos/mlh-portfolio.mp4" },
    visit: "https://fellowship.mlh.com/programs/production-engineering-sre",
    overview: [
      `In the first week of my production engineering fellowship with Meta and Major League Hacking, I built a <a href="https://github.com/bgar324/benjamin-portfolio-site">portfolio site</a>. It had a timeline where visitors could leave a post. That little feature gave me a way to check whether the app actually worked.`,
      `The home page could load just fine even if nobody could save a post. So I wrote a <a href="https://github.com/bgar324/benjamin-portfolio-site/blob/main/curl-test.sh">test that posted a message</a> with a timestamp, fetched the timeline, and looked for that exact message in the response.`,
      `I ran the Flask app and MySQL in Docker on a CentOS server behind Nginx. I set up <a href="https://github.com/bgar324/benjamin-portfolio-site/blob/main/.github/workflows/deploy.yml">GitHub Actions</a> to run the unit tests on every push to main. If a test failed, the new version stayed off the server.`,
      "Once the site was live, I used Prometheus to collect metrics and Grafana to see what was happening on the host and inside each container. I set up alerts for two things I wanted to know about right away: a container going down and an endpoint that stopped responding.",
      `I also gave a <a href="${researchSlides}">talk for Meta and MLH</a> about my research at UCLA. I walked through how a panel of AI agents can help researchers compare papers and turn a disagreement into a question they can test.`,
    ],
  },
  bonterra: {
    demo: { caption: "Fundraiser attendance and giving" },
    overview: [
      "At Bonterra, I built a prototype that let nonprofit staff ask an AI assistant about their fundraising events. They could look up attendance, see how many guests had come back and check how much attendees gave.",
      `The tricky part was getting the assistant to pick the right tool for each question. Counting attendees takes one event's records. Figuring out who came back means comparing those records with earlier events. I used the <a href="https://modelcontextprotocol.io/docs/learn/architecture">Model Context Protocol</a> to connect the assistant to tools and wrote the code that coordinated calls when it needed more than one.`,
      "I compared at least five ways to coordinate those calls. I checked which tools the assistant chose across different nonprofit datasets and timed how long it took to retrieve the data. I presented the results to Bonterra's engineers, analysts, and leadership team.",
      `That research was part of the early work on what became <a href="https://www.bonterratech.com/solutions/bonterra-que">Bonterra Que</a>. Today, a fundraiser can <a href="https://community.bonterratech.com/bonterra-que-basics-144/understanding-que-in-network-for-good-2996">ask Que in Network for Good</a> how giving compares with last year and see a chart built from their own donor records.`,
    ],
  },
  todd: {
    demo: { caption: "Eight weeks of irrigation and soil moisture" },
    overview: [
      "I built Todd Agriscience's first client dashboard. When a crop's yield dropped, growers could look back through the season and compare rainfall and irrigation records with their soil test results.",
      `I worked on both ends of those charts. I built pipelines for more than 20 streams of agricultural data and connected our Next.js dashboard to <a href="https://www.palantir.com/docs/foundry/pipeline-builder/overview">Palantir Foundry</a> and AWS Lambda. Our first ten clients could see soil, irrigation, weather, and yield data together.`,
      "When I started, I was the only engineering intern. As the team grew to 14 engineers, I wrote the setup guides and walked new contributors through the codebase.",
      `The following spring, Todd wrote about <a href="https://toddagriscience.com/index/forest-edge">Forest Edge Farm</a> in Grass Valley. Lauren Valentino was taking over her family's farm and had her dad's handwritten crop ledger going back to 1982. She can now look up past planting dates and yields on her phone while she's out in the field.`,
    ],
  },
  tensorstax: {
    visit: "https://docs.tensorstax.com/",
    overview: [
      `Before the AI agent at TensorStax could help a data engineer, the engineer had to give it access to a database. I built the part of the <a href="https://docs.tensorstax.com/">connection flow</a> where you hand over your credentials.`,
      `For Snowflake, you could pick the databases you wanted the agent to use and test the connection. I connected the form to our Python and Redis backend and integrated <a href="https://docs.tensorstax.com/#security">HashiCorp Vault</a> so we could encrypt the credentials and keep them in an isolated vault. The same workflow supported more than 50 data sources.`,
      "I also worked on the interface people used once they were connected. I used WebSockets to stream updates into the Next.js app and Redux to keep track of the agent's progress while it worked.",
    ],
    // Excerpt from the connection walkthrough in the TensorStax docs (i.imgur.com/pTpKF3S.gif).
    demo: {
      src: "/assets/videos/tensorstax-vault.mp4",
      caption: "Securing a Snowflake connection in TensorStax",
    },
    closing:
      'After my internship, <a href="https://www.snowflake.com/en/blog/tensorstax-acquisition-agentic-ai/">Snowflake acquired TensorStax</a>.',
  },
};

export function setupExperience(entries, pageTitle, replayIcon) {
  const sheet = document.querySelector("#experience");
  const content = sheet.querySelector(".sheet-content");
  const rows = new Map();
  for (const row of document.querySelectorAll('#index a[href^="/?experience="]')) {
    const id = new URL(row.href).searchParams.get("experience");
    rows.set(id, row);
    row.setAttribute("aria-haspopup", "dialog");
    row.onclick = (event) => {
      if (event.button || event.metaKey || event.shiftKey || event.ctrlKey || event.altKey) return;
      event.preventDefault();
      history.replaceState({ ...history.state, y: scrollY }, "", location.href);
      history.pushState({ fromIndex: true, y: scrollY }, "", row.href);
      sync();
    };
  }

  // Warm the Create Now poster and Vimeo player in the background before the sheet opens.
  let warmedEmbed = false;
  function warmEmbed() {
    if (warmedEmbed) return;
    warmedEmbed = true;
    const poster = new Image();
    poster.src = "/assets/images/blueprint/createnow-poster.webp";
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const query = reduced ? "title=0&byline=0&portrait=0" : "autoplay=1&muted=1&loop=1&background=1";
    const prefetch = document.createElement("link");
    prefetch.rel = "prefetch";
    prefetch.as = "document";
    prefetch.href = `https://player.vimeo.com/video/1014053846?${query}`;
    document.head.append(prefetch);
  }
  const bpLink = rows.get("blueprint");
  if (bpLink) {
    bpLink.addEventListener("pointerenter", warmEmbed, { once: true });
    bpLink.addEventListener("focus", warmEmbed, { once: true });
  }
  if (window.requestIdleCallback) requestIdleCallback(warmEmbed, { timeout: 2500 });
  else setTimeout(warmEmbed, 1200);

  function render(id) {
    const entry = entries.find((item) => item.id === id);
    const {
      overview = entry.story,
      blocks,
      posts,
      demo,
      closing,
      visit = entry.url,
    } = details[id] || {};
    sheet.classList.toggle("club-sheet", entry.section === "clubs" && !blocks && !demo);
    const original = rows.get(id).querySelector(".souvenir");
    // Keep the sheet's SVG gradients, clips and <use> references independent.
    const artwork = original.innerHTML.replace(/(id="|href="#|url\(#)/g, "$1sheet-");
    const company = sheet.querySelector(".sheet-company");
    company.innerHTML = `
      <button type="button" class="souvenir" aria-label="Animate ${entry.name} sticker">${artwork}</button>
      <div><h2 id="company-name">${entry.name}</h2><div class="sheet-role">${entry.role}</div></div>`;
    const sticker = company.querySelector(".souvenir");
    sticker.onclick = () => replayIcon(sticker);
    sticker.onpointerenter = (event) => {
      if (event.pointerType === "mouse") replayIcon(sticker);
    };
    sheet.querySelector(".visit").href = visit;
    const autoplay = matchMedia("(prefers-reduced-motion: no-preference)").matches;
    if (blocks) {
      content.innerHTML = `<section class="sheet-copy"><div class="section-title"><h2>Overview</h2></div></section>`;
      const renderPhoto = (photo) =>
        `<figure class="sheet-photo"><button type="button" class="photo-zoom" aria-label="Expand photo: ${photo.caption}"><img src="${photo.src}" width="${photo.width || 1600}" height="${photo.height || 1066}" loading="lazy" decoding="async" alt="${photo.alt}"></button><figcaption>${photo.caption}</figcaption></figure>`;
      for (const block of blocks) {
        if (block.text) {
          const wrap = content.lastElementChild?.classList.contains("sheet-copy")
            ? content.lastElementChild
            : content.appendChild(Object.assign(document.createElement("div"), { className: "sheet-copy" }));
          wrap.insertAdjacentHTML("beforeend", `<p>${block.text}</p>`);
        } else if (block.photo) {
          content.insertAdjacentHTML("beforeend", renderPhoto(block.photo));
        } else if (block.pair) {
          content.insertAdjacentHTML(
            "beforeend",
            `<div class="sheet-photo-pair">${block.pair.map(renderPhoto).join("")}</div>`,
          );
        } else if (block.embed?.vimeo) {
          const query = autoplay
            ? "autoplay=1&muted=1&loop=1&background=1"
            : "title=0&byline=0&portrait=0";
          const fig = document.createElement("figure");
          fig.className = "sheet-embed";
          fig.innerHTML = `<div class="sheet-embed-frame">
            ${block.embed.poster ? `<img src="${block.embed.poster}" width="1280" height="720" alt="" decoding="async" />` : ""}
            <iframe src="https://player.vimeo.com/video/${block.embed.vimeo}?${query}" title="${block.embed.title}" allow="autoplay; fullscreen; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
          </div><figcaption>${block.embed.caption}</figcaption>`;
          const iframe = fig.querySelector("iframe");
          const onMessage = (event) => {
            if (event.origin !== "https://player.vimeo.com" || event.source !== iframe.contentWindow) return;
            let msg;
            try { msg = JSON.parse(event.data); } catch { return; }
            if (msg.event === "ready") {
              if (!autoplay) {
                iframe.classList.add("is-ready");
                window.removeEventListener("message", onMessage);
              } else {
                iframe.contentWindow.postMessage(JSON.stringify({ method: "addEventListener", value: "play" }), "https://player.vimeo.com");
              }
            } else if (msg.event === "play") {
              requestAnimationFrame(() => iframe.classList.add("is-ready"));
              window.removeEventListener("message", onMessage);
            }
          };
          if (embedListener) window.removeEventListener("message", embedListener);
          embedListener = onMessage;
          window.addEventListener("message", onMessage);
          content.append(fig);
        }
      }
      content.onclick = (event) => {
        const btn = event.target.closest(".photo-zoom");
        if (!btn) return;
        const img = btn.querySelector("img");
        let lightbox = document.querySelector("dialog.lightbox");
        if (!lightbox) {
          lightbox = document.createElement("dialog");
          lightbox.className = "lightbox";
          lightbox.setAttribute("aria-label", "Expanded image");
          lightbox.innerHTML = `<button type="button" aria-label="Close image"><img alt="" /></button>`;
          lightbox.onclick = () => lightbox.close();
          document.body.append(lightbox);
        }
        const big = lightbox.querySelector("img");
        big.src = img.currentSrc || img.src;
        big.alt = img.alt;
        lightbox.showModal();
      };
    } else {
      content.onclick = null;
      content.innerHTML = `
      <section class="sheet-copy">
        <div class="section-title"><h2>Overview</h2></div>
        ${overview.map(paragraph => `<p>${paragraph}</p>`).join("")}
      </section>
      ${closing ? `<p class="sheet-copy">${closing}</p>` : ""}`;
    }
    if (demo) {
      const figure = document.createElement("figure");
      if (examples[id]) examples[id](figure);
      else figure.innerHTML = `<video controls muted playsinline ${autoplay ? "autoplay loop" : ""} preload="metadata" ${entry.poster ? `poster="/assets/images/portfolio/${entry.poster}"` : ""} src="${demo.src || entry.video}" aria-label="${demo.caption}"></video>`;
      figure.insertAdjacentHTML("beforeend", `<figcaption>${demo.caption}</figcaption>`);
      const video = figure.querySelector("video");
      if (video && autoplay && matchMedia("(hover: hover)").matches) {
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
      const intro = content.firstElementChild;
      const rest = document.createElement("div");
      rest.className = "sheet-copy";
      rest.append(...intro.querySelectorAll("p + p"));
      intro.after(figure, rest);
    }
    for (const link of content.querySelectorAll('a[href^="https://"]')) {
      link.target = "_blank";
      link.rel = "noopener";
    }
    if (posts?.length) {
      const list = document.createElement("section");
      list.className = "sheet-copy";
      list.innerHTML = '<div class="section-title"><h2>Writing</h2></div>';
      for (const post of posts) {
        const original = document.getElementById(post);
        const row = original.cloneNode(true);
        row.removeAttribute("id");
        row.classList.remove("travel");
        row.onclick = (event) => {
          if (event.button || event.metaKey || event.shiftKey || event.ctrlKey || event.altKey) return;
          event.preventDefault();
          history.replaceState({ ...history.state, sheetY: sheet.scrollTop }, "", location.href);
          hide();
          original.click();
        };
        list.append(row);
      }
      content.append(list);
    }
    document.title = `${entry.name} — Benjamin Garcia`;
    openSheet(sheet);
    company.focus({ preventScroll: true });
    sheet.scrollTop = history.state?.sheetY || 0;
  }

  let embedListener;
  function hide() {
    content.querySelector("video")?.pause();
    const iframe = content.querySelector("iframe");
    if (embedListener) {
      window.removeEventListener("message", embedListener);
      embedListener = null;
    }
    closeSheet(sheet, () => {
      if (iframe) iframe.src = "about:blank";
    });
    document.title = pageTitle;
  }

  function sync() {
    const params = new URLSearchParams(location.search);
    const id = params.get("experience");
    if (rows.has(id)) {
      // Returning from an essay: wait until the reader has restored the index.
      if (!document.getElementById("index").hidden && (!sheet.open || sheet.classList.contains("closing-sheet"))) render(id);
    } else if (sheet.open) hide();
  }

  function dismiss() {
    if (sheet.classList.contains("closing-sheet")) return;
    if (history.state?.fromIndex) history.back();
    else {
      history.replaceState({ y: scrollY }, "", "/");
      hide();
    }
  }
  enableSheetDrag(sheet, dismiss);
  sheet.querySelector(".sheet-bar > button").onclick = dismiss;
  sheet.oncancel = (event) => {
    event.preventDefault();
    dismiss();
  };
  sheet.onclick = (event) => {
    if (event.target === sheet && event.clientY < sheet.getBoundingClientRect().top) dismiss();
  };
  // Preserve links shared when organizations opened in the essay reader.
  const oldId = new URLSearchParams(location.search).get("work");
  if (rows.has(oldId) && !document.getElementById(oldId).matches(".story")) {
    history.replaceState(history.state, "", rows.get(oldId).href);
  }
  new MutationObserver(sync).observe(document.getElementById("index"), { attributeFilter: ["hidden"] });
  window.addEventListener("popstate", sync);
  sync();
}
