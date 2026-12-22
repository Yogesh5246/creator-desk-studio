const $ = (id) => document.getElementById(id);
const STORAGE_KEY = "creatordesk-ideas-v1";
let currentTitles = [];

function getIdeas() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); }
  catch { return []; }
}
function setIdeas(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  updateCount();
}
function updateCount() { $("saved-count").textContent = getIdeas().length; }

document.querySelectorAll(".tab").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".tab,.panel").forEach((el) => el.classList.remove("active"));
    button.classList.add("active");
    $(button.dataset.tab).classList.add("active");
    if (button.dataset.tab === "library") renderLibrary();
  });
});

function titleTemplates(topic, keyword, format) {
  const subject = topic.trim();
  const key = keyword.trim() || subject;
  const templates = {
    tutorial: [`How to Use ${subject} — Beginner's Guide`, `I Tried ${subject}: Here's How to Get Started`, `Learn ${key} Step by Step (No Experience Needed)`, `The Simple Way to Understand ${subject}`],
    list: [`7 ${subject} You Should Know About`, `Best ${subject}: My Top Picks`, `I Found These ${subject} — Here Are the Standouts`, `${subject}: Tools Worth Trying in 2026`],
    review: [`${subject} Review: Is It Worth Your Time?`, `I Tested ${subject} — The Honest Verdict`, `The Good, the Bad and the Useful: ${subject}`, `Before You Try ${subject}, Watch This`],
    explainer: [`${subject} Explained in Simple Words`, `What Is ${subject}? A Clear Beginner's Guide`, `How ${subject} Actually Works`, `Everything Beginners Should Know About ${subject}`],
    short: [`Stop Scrolling: Try ${subject}`, `One ${key} Tip You Should Know`, `Did You Know This About ${subject}?`, `Quick Guide: ${subject}`]
  };
  return templates[format] || templates.tutorial;
}

$("generate-titles").addEventListener("click", () => {
  const topic = $("topic").value.trim();
  if (!topic) { $("topic").focus(); $("topic").setCustomValidity("Enter a video topic first."); $("topic").reportValidity(); $("topic").setCustomValidity(""); return; }
  currentTitles = titleTemplates(topic, $("keyword").value, $("format").value);
  const container = $("title-results");
  container.classList.remove("empty-state");
  container.innerHTML = "";
  currentTitles.forEach((title) => {
    const row = document.createElement("div");
    row.className = "title-option";
    const text = document.createElement("span");
    text.textContent = title;
    const choose = document.createElement("button");
    choose.textContent = "Use title";
    choose.addEventListener("click", () => {
      $("desc-title").value = title;
      $("desc-title").scrollIntoView({behavior:"smooth", block:"center"});
    });
    row.append(text, choose);
    container.append(row);
  });
});

$("generate-tags").addEventListener("click", () => {
  const raw = [$("topic").value, $("keyword").value, $("extra-keywords").value].join(",");
  const tags = [...new Set(raw.split(/[,#\n]+/).map(x => x.trim().replace(/^#/, "")).filter(Boolean))].slice(0, 18);
  const container = $("tag-results");
  container.innerHTML = "";
  tags.forEach((tag) => {
    const chip = document.createElement("span");
    chip.className = "tag";
    chip.textContent = "#" + tag.toLowerCase().replace(/\s+/g, "");
    container.append(chip);
  });
});

$("save-idea").addEventListener("click", () => {
  const topic = $("topic").value.trim();
  if (!topic) { $("topic").focus(); return; }
  const ideas = getIdeas();
  ideas.unshift({id: Date.now(), topic, keyword: $("keyword").value.trim(), format: $("format").value, titles: currentTitles});
  setIdeas(ideas.slice(0, 100));
  $("save-status").textContent = "Idea saved in this browser.";
});

$("build-description").addEventListener("click", () => {
  const title = $("desc-title").value.trim();
  const points = $("key-points").value.split("\n").map(x => x.trim()).filter(Boolean);
  const channel = $("channel").value.trim();
  const cta = $("cta").value.trim();
  const lines = [];
  if (title) lines.push(title, "");
  lines.push("In this video, we take a closer look and break the topic down in a practical way.");
  if (points.length) {
    lines.push("", "WHAT YOU'LL LEARN", ...points.map((p, i) => `${i + 1}. ${p}`));
  }
  if (channel) lines.push("", "More from " + channel + ":");
  if (cta) lines.push("", cta);
  lines.push("", "#YouTube #CreatorTips");
  $("description-output").value = lines.join("\n");
});

async function copyText(value, statusId) {
  if (!value.trim()) return;
  try {
    await navigator.clipboard.writeText(value);
    $(statusId).textContent = "Copied.";
  } catch {
    $(statusId).textContent = "Copy not available here — select the text and copy it.";
  }
}
$("copy-description").addEventListener("click", () => copyText($("description-output").value, "copy-status"));

function renderLibrary() {
  const container = $("library-list");
  const ideas = getIdeas();
  container.innerHTML = "";
  if (!ideas.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "No saved ideas yet. Save an idea from the Video planner to see it here.";
    container.append(empty);
  }
  ideas.forEach((idea) => {
    const card = document.createElement("article");
    card.className = "idea-card";
    const info = document.createElement("div");
    const heading = document.createElement("h3");
    heading.textContent = idea.topic;
    const detail = document.createElement("p");
    detail.textContent = `${idea.format} · ${idea.keyword || "No keyword"} · ${(idea.titles || []).length} title ideas`;
    info.append(heading, detail);
    const remove = document.createElement("button");
    remove.textContent = "Delete";
    remove.addEventListener("click", () => {
      setIdeas(getIdeas().filter(item => item.id !== idea.id));
      renderLibrary();
    });
    card.append(info, remove);
    container.append(card);
  });
}
updateCount();
