import { entries, player } from "./preview.js?v=4";
import { setupReader } from "./preview-reader.js?v=16";
import { policyFigures } from "./ben-policyc.js?v=3";
import { setupExperience } from "./ben-experience.js?v=26";
import { setupLivingMarks } from "./ben-living-marks.js?v=15";
import { lindyStory } from "./ben-lindy.js?v=3";

const $ = (selector) => document.querySelector(selector);

// The static index owns the labels and illustrations. Reuse them in the reader.
const related = {
  annie: "lindy",
  lindy: "policyc",
  research: "annie",
  logit: "research",
  policyc: "logit",
};
const work = entries
  .filter((entry) => entry.id in related)
  .map((entry) => {
    const row = document.getElementById(entry.id);
    const icon = row.querySelector(".icon").outerHTML;
    const label = row.querySelector(".text").outerHTML;
    return {
      ...entry,
      identity: `${icon}${label}`,
      fullIdentity: true,
      headline: row.querySelector("strong").textContent,
      related: related[entry.id],
    };
  });
const find = (id) => work.find((entry) => entry.id === id);
find("policyc").enhance = policyFigures;
const lindy = find("lindy");
lindy.video = null;
lindy.date = null;
lindy.story = lindyStory;
const research = find("research");
research.name = "AgentAgora";
research.sources =
  '<a href="https://arxiv.org/abs/2612.39896">Read the paper ↗</a><a href="https://hypothesis-studio.vercel.app/">Hypothesis Studio ↗</a><a href="https://hci.ucla.edu/">UCLA HCI ↗</a>';
research.story = [
  { heading: "Overview" },
  'I met Professor Anthony Chen during office hours at UCLA. I wanted to show him <a href="https://github.com/bgar324/gitproof-2" target="_blank" rel="noopener">GitProof</a>, a project I built to turn someone\'s GitHub activity into a portfolio. The demo broke.',
  'Anthony still put me in touch with Youngseung "Noah" Jeon, a PhD student in the lab. Before I met Noah, Anthony told me to make sure the demo worked.',
  "I got into computer science through web development. One of my favorite parts of working with clients was figuring out how someone else did their job. By the time I transferred to UCLA, I knew I wanted to study human-computer interaction. I'd had few opportunities to try research at community college.",
  "GitProof was one of my first projects using a language model. I picked Google's Gemini because it was free. When I showed Noah the project, he pointed out some overlap with what the lab was working on.",
  "I joined UCLA's Human-Computer Interaction Lab to work on AgentAgora, a tool that helps researchers develop hypotheses with a panel of AI agents. Each agent starts with a point of view drawn from published papers. The researcher can inspect the evidence behind it and see how the agent revises its position after a discussion.",
  { heading: "I started with the baseline" },
  "My first assignment was to build the interface for the system we'd compare AgentAgora against. Noah set the research direction. I was responsible for most of the baseline implementation, and later I worked on literature search.",
  "I hadn't expected so much back and forth. We'd meet, go through the baseline and the experimental version, and I'd go back and change the interface. One decision we kept coming back to was how much of the panel a researcher needed to see at once.",
  "We called each agent's point of view a Perspective. You could pick the papers behind a Perspective and edit its role. I wanted researchers to understand what they could change before they started talking to the agents.",
  "We tried a graph with the research question and every Perspective visible at once. It made sense to compare the whole panel while choosing who to include. Once the discussion started, there were five to ten nodes to keep track of and usually only two or three agents in the exchange.",
  "We moved the graph to a separate tab. That gave the conversation more room. You could still pull up the rest of the panel when you wanted to bring someone else in.",
  {
    image: "agentagora-baseline.webp",
    width: 1920,
    height: 1121,
    alt: "Hypothesis Studio with a research draft on the left, group chat in the center and a list of Perspectives on the right.",
    caption: "The group chat I worked on for Study I. You could message an agent directly or choose how many turns the panel should take. Figure 10c in our paper.",
  },
  "The baseline still had to be a useful research tool. Participants could add agents mid-discussion, summarize the conversation and keep separate versions of their draft. They could do all of that without seeing how each agent's position changed. That was one of the differences we wanted to study.",
  { heading: "How AgentAgora builds a panel" },
  "You start by writing down the problem, what you think will happen and how you plan to test it. We use that brief to decide which papers to look for.",
  "AgentAgora starts with four searches on Semantic Scholar. We track which papers each search returns so we can tell when different queries keep finding the same papers. If the results overlap too much or contain fewer than 60 distinct papers, AgentAgora uses terms from those papers to try up to two more searches.",
  "We use SPECTER2 to measure similarity between papers and UMAP to reduce the number of dimensions before clustering them with HDBSCAN. For each cluster, AgentAgora selects a paper near the center, then ranks nearby papers to pick up to five more.",
  "Each group of papers gives an agent a starting position. We call that position, its reasoning, and the evidence behind it a Perspective. Researchers choose which Perspectives to include by browsing a map of the paper clusters.",
  {
    image: "agentagora-map.webp",
    width: 1383,
    height: 872,
    alt: "AgentAgora shows a research brief beside a map of papers. An open Perspective card explains its position and proposed method.",
    caption: "In this example, AgentAgora grouped 674 papers into seven candidate Perspectives. The researcher chooses which ones join the panel. Figure 2 in our paper.",
  },
  'Even the names on the map took some work. In a test I wrote for a prototype, a mock model returned three labels: "Writing support," "Writing support effects," and "Writing support evidence." I couldn\'t tell which group to open based on those names.',
  "I changed the prompt so the model saw all the clusters at once and had to explain what distinguished each one. I also wrote a fallback for names that shared too many words. It favored terms that appeared often in one cluster and rarely in the others.",
  "I added highlights to the abstract so you could check how an agent used a paper. If an agent suggested a method, you could open the paper and read the sentence it cited for that method.",
  { heading: "Inside a discussion" },
  "Each agent proposes a question to investigate. The researcher picks one to open a discussion thread. They can ask a specific agent for evidence or let the panel take a few turns.",
  "We built the workspace in React and Next.js. A Python service built with FastAPI coordinates the discussion. For each turn, it sends the model the selected Perspective, relevant parts of the conversation and the evidence available to that agent. It checks citations and quotes against the source material. If everyone passes, the discussion can end early.",
  "At the end of a thread, AgentAgora drafts a working hypothesis and records where the agents still disagree. Each agent can keep its position, revise it or change how it frames the problem. The researcher can look back at the previous version and see which parts of the discussion prompted the change.",
  "An agent can update its own position automatically. Changing the researcher's draft requires their approval. We use LangGraph to pause for that decision and PostgreSQL to save the state of the discussion. The researcher can accept a proposed edit, change it or leave the draft alone.",
  { heading: "Scheduling around an API limit" },
  "Semantic Scholar's free tier gave us trouble right up through the user studies. We tried batching requests, limiting how many searches ran at once and retrying failed requests. We looked into Exa briefly, but we ran out of time to evaluate it.",
  "In one prototype, I could cut a search down to a single request. We were asking Semantic Scholar for snippets and then making a second request for the paper records. Since that prototype only used abstracts as evidence, I switched to requesting the records directly. We had to skip papers without abstracts.",
  "We still had to plan around the rate limit. We spaced out study sessions so participants were less likely to run searches at the same time. Most searches went quickly that way. We also told participants up front that the literature search could take a while.",
  { heading: "My first user studies" },
  "Kat Limqueco had been in the lab longer than I had. I sat in on her first session to see how she ran it before I led one myself.",
  "I had a handbook and a script. Once I got going, following the script was the easy part. I was worried something would break in the middle of a session. This time, the whole team was counting on the data we collected.",
  "I ran ten sessions. By the end, the closing questions were my favorite part. After all those meetings about what researchers would want to see on the screen, I finally got to ask them.",
  "My impression from those conversations was that most people preferred AgentAgora to the baseline I'd worked on. I remember one researcher being surprised by how far out of left field some of the agents' ideas were. A criticism I heard more often was that the agents played it safe.",
  "That came up when researchers wanted to plan an experiment. The agents would suggest a hypothesis, but the researcher often had to ask them to work through how to test it and whether the experiment was feasible.",
  { heading: "Plausibility and testability" },
  "I also helped evaluate the hypotheses. In the first study, ten participants tried both AgentAgora and the group chat I built. In the second, eight participants used the same workflow twice. One panel had fixed expertise profiles. The other could revise its Perspectives as the discussion progressed.",
  "We compared each participant's first and final drafts in both conditions. We chose a language model based on how closely its scores matched expert ratings, then used it to rate the drafts on five measures.",
  "Plausibility was the only measure where AgentAgora had a larger gain in both studies. On a seven-point scale, the average gain was 0.70 points higher than in group chat and 0.57 points higher than with fixed profiles.",
  "Plausibility measures how well a hypothesis fits established science. Testability was a separate score. We found no statistically significant difference in testability gains between conditions in either study.",
  "I thought about those interviews when I read that result. If I were evaluating the next version, I'd want to know how often a researcher has to ask for a concrete experiment before an agent proposes one.",
  'I co-authored <a href="https://arxiv.org/abs/2612.39896">AgentAgora</a> with Noah, Kat, April Yi Wang and Anthony. CHI 2027 accepted the paper. Coming out of community college, I was hoping to get a chance to try research. Having my name on that paper is one of the highlights of my time at UCLA.',
  { heading: "One person working with twenty agents" },
  "I've seen engineers spin up ten or twenty agents to work on different parts of a project. Sometimes they talk to one agent that acts as a chief of staff. It breaks up the work, delegates tasks and brings the results back.",
  "Our studies compared different ways of working with multiple agents. We didn't test whether ten agents outperform one. What interests me now is how much of that coordination a person should have to do themselves.",
  "I think agents will become the interface many people use to work with complex systems. An engineer can already delegate work across a codebase. I'd like someone who works in healthcare or finance to be able to build a tool for their own team without having to become a software engineer first.",
  "I keep coming back to the graph we moved into a tab. The researcher needed to see the whole panel when choosing who to work with. A few minutes later, they needed room to read a conversation. That's the part of HCI I enjoy most: figuring out what someone needs in front of them at the moment they're trying to make a decision.",
];
const pageTitle = document.title;
function makeMark(svg) {
  const span = document.createElement("span");
  span.className = "icon mark";
  span.setAttribute("aria-hidden", "true");
  span.innerHTML = svg;
  return span;
}
function renderLinks(html) {
  const list = document.createElement("div");
  list.className = "contacts";
  list.innerHTML = html;
  if (!list.querySelector("a")) return "";
  for (const link of list.querySelectorAll("a")) {
    const { hostname, pathname } = new URL(link.href);
    let title = hostname.replace(/^www\./, "");
    let label = link.textContent.replace("↗", "").trim();
    let icon;
    if (hostname === "github.com") {
      title = pathname.slice(1);
      icon = makeMark(
        '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"/></svg>',
      );
    } else if (hostname === "arxiv.org" || pathname.endsWith(".pdf")) {
      title = hostname === "arxiv.org" ? `arXiv:${pathname.split("/").pop()}` : pathname.slice(1);
      icon = makeMark(
        '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
      );
    } else if (hostname === "trylogit.me") {
      icon = makeMark('<img src="/static/portfolio/logit-icon.png" width="24" height="24" alt="">');
    } else if (hostname === "www.lindy.ai") {
      icon = $(".brand.lindy");
    } else if (hostname === "hci.ucla.edu") {
      icon = $(".brand.hci");
    } else if (hostname === "hypothesis-studio.vercel.app") {
      title = "Hypothesis Studio";
      label = "Open demo";
      icon = makeMark('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m10 8 6 4-6 4Z"/></svg>');
    } else {
      icon = $("#research .icon");
    }
    link.className = "line";
    link.innerHTML = `<span class="position"><strong></strong><span></span></span>`;
    link.querySelector("strong").textContent = title;
    link.querySelector(".position span").textContent = label;
    link.prepend(icon.cloneNode(true));
    link.append($("#index .contact-ext").cloneNode(true));
  }
  return `<section class="project-links"><div class="section-title"><h2>Links</h2></div>${list.outerHTML}</section>`;
}
setupReader(work, player, "/", renderLinks);
setupExperience(entries, pageTitle, replayIcon);
setupLivingMarks();

// Escape restores focus to the opener. Keep its tab position without painting
// a keyboard outline on a row that was opened with a pointer.
const index = $("#index");
index.addEventListener("click", event => {
  if (event.target.closest('a[aria-haspopup="dialog"]') && event.detail > 0) {
    index.classList.add("pointer-opened");
  }
}, true);
const navKeys = new Set(["Tab", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End", "Enter", " "]);
document.addEventListener("keydown", (event) => {
  if (navKeys.has(event.key) && !document.querySelector("dialog[open]")) {
    index.classList.remove("pointer-opened");
  }
}, true);

const reader = $("#article");
function replayIcon(icon) {
  if (!icon || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  icon.classList.remove("play");
  void icon.offsetWidth;
  icon.classList.add("play");
  clearTimeout(icon._replayTimer);
  icon._replayTimer = setTimeout(() => icon.classList.remove("play"), 1900);
}
reader.addEventListener("click", (event) => {
  const icon = event.target.closest(".identity .icon");
  if (icon) replayIcon(icon);
});
reader.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== " ") return;
  const icon = event.target.closest(".identity .icon");
  if (!icon) return;
  event.preventDefault();
  replayIcon(icon);
});
