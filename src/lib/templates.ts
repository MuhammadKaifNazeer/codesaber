import {
  detectLanguage,
  uid,
  type Project,
  type ProjectFile,
  type ProjectTemplateId,
  type ProjectVisibility,
} from "@/lib/types";

export interface ProjectTemplate {
  id: ProjectTemplateId;
  name: string;
  description: string;
  files: Array<{ name: string; content: string }>;
}

const blankHtml = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Hello, CodeSaber</title>
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    <main class="card">
      <span class="badge">Live from CodeSaber</span>
      <h1>Hello, world 👋</h1>
      <p>
        Edit <code>index.html</code>, <code>styles.css</code> or
        <code>script.js</code> and watch this preview update as you type.
      </p>
      <button id="spark">Make it sparkle</button>
    </main>

    <script src="script.js"></script>
  </body>
</html>`;

const blankCss = `:root {
  color-scheme: dark;
  font-family: "Inter", system-ui, -apple-system, sans-serif;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
  background: radial-gradient(circle at 20% 0%, #312e81 0%, #0f172a 45%, #020617 100%);
  color: #e2e8f0;
}

.card {
  width: min(100%, 560px);
  padding: 40px;
  border-radius: 24px;
  border: 1px solid rgba(148, 163, 184, 0.2);
  background: rgba(15, 23, 42, 0.7);
  box-shadow: 0 30px 80px rgba(2, 6, 23, 0.6);
  backdrop-filter: blur(12px);
}

.badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #c7d2fe;
  background: rgba(129, 140, 248, 0.15);
}

h1 {
  margin: 18px 0 10px;
  font-size: clamp(2rem, 6vw, 3rem);
  line-height: 1.05;
  letter-spacing: -0.03em;
}

p {
  margin: 0 0 26px;
  color: #94a3b8;
  line-height: 1.7;
}

code {
  padding: 2px 6px;
  border-radius: 6px;
  font-size: 0.85em;
  color: #c4b5fd;
  background: rgba(139, 92, 246, 0.14);
}

button {
  appearance: none;
  border: 0;
  padding: 12px 20px;
  border-radius: 12px;
  font: inherit;
  font-weight: 600;
  color: #0b1120;
  background: linear-gradient(135deg, #a5b4fc, #818cf8);
  cursor: pointer;
  transition: transform 150ms ease, box-shadow 150ms ease;
}

button:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 30px rgba(129, 140, 248, 0.35);
}

body.sparkle {
  background: radial-gradient(circle at 80% 10%, #7c3aed 0%, #1e1b4b 45%, #020617 100%);
}
`;

const blankJs = `const button = document.querySelector("#spark");

button.addEventListener("click", () => {
  document.body.classList.toggle("sparkle");
  button.textContent = document.body.classList.contains("sparkle")
    ? "Back to calm"
    : "Make it sparkle";
});
`;

const landingHtml = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Lumen — Focus, beautifully</title>
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    <header class="nav">
      <a class="brand" href="#">
        <span class="brand-mark">◐</span>
        Lumen
      </a>
      <nav class="nav-links">
        <a href="#features">Features</a>
        <a href="#pricing">Pricing</a>
        <a class="nav-cta" href="#start">Start free</a>
      </nav>
    </header>

    <main>
      <section class="hero">
        <span class="eyebrow">Deep work, made simple</span>
        <h1>Do your best work<br /><em>in fewer hours.</em></h1>
        <p>
          Lumen blends a focus timer, gentle ambient sound and honest analytics
          into one calm workspace — so you can protect the hours that matter.
        </p>
        <div class="hero-actions">
          <a class="btn primary" href="#start">Start focusing</a>
          <a class="btn ghost" href="#features">See how it works</a>
        </div>
        <div class="hero-stat">
          <div><strong>4.2h</strong><span>avg. deep work / day</span></div>
          <div><strong>2.4×</strong><span>more sessions finished</span></div>
          <div><strong>18k+</strong><span>happy makers</span></div>
        </div>
      </section>

      <section class="features" id="features">
        <article class="feature reveal">
          <div class="icon">◎</div>
          <h3>Focus sessions</h3>
          <p>Flexible timers that adapt to how you actually work, not the other way around.</p>
        </article>
        <article class="feature reveal">
          <div class="icon">♫</div>
          <h3>Ambient sound</h3>
          <p>Rain, cafés and analog hiss — mixed live to mask the noisy world outside.</p>
        </article>
        <article class="feature reveal">
          <div class="icon">▲</div>
          <h3>Honest insights</h3>
          <p>See where your attention really goes, without streak guilt or gamified noise.</p>
        </article>
      </section>

      <section class="quote reveal">
        <p>“Lumen is the first productivity tool that feels like it respects my attention.”</p>
        <span>Amara Chen · Design lead at Northwind</span>
      </section>
    </main>

    <footer id="start">
      <div>
        <h2>Reclaim your focus today.</h2>
        <p>Free for 14 days. No credit card, no noise.</p>
      </div>
      <a class="btn primary" href="#">Get Lumen free</a>
    </footer>

    <script src="script.js"></script>
  </body>
</html>`;

const landingCss = `@import url("https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,400&family=Inter:wght@400;500;600;700&display=swap");

:root {
  color-scheme: dark;
  --bg: #08090c;
  --card: #101218;
  --line: rgba(255, 255, 255, 0.09);
  --text: #f4f1ea;
  --muted: #9a978f;
  --accent: #d6ff6b;
}

* { box-sizing: border-box; }

html { scroll-behavior: smooth; }

body {
  margin: 0;
  font-family: "Inter", system-ui, sans-serif;
  background: var(--bg);
  color: var(--text);
  -webkit-font-smoothing: antialiased;
}

.nav {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 20px clamp(20px, 6vw, 80px);
  background: rgba(8, 9, 12, 0.72);
  backdrop-filter: blur(14px);
  border-bottom: 1px solid var(--line);
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--text);
  text-decoration: none;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.brand-mark { color: var(--accent); font-size: 22px; }

.nav-links {
  display: flex;
  align-items: center;
  gap: clamp(14px, 3vw, 34px);
}

.nav-links a {
  color: var(--muted);
  text-decoration: none;
  font-size: 14px;
  transition: color 150ms ease;
}

.nav-links a:hover { color: var(--text); }

.nav-cta {
  padding: 9px 16px;
  border-radius: 999px;
  color: #0b0c0e !important;
  background: var(--accent);
  font-weight: 600;
}

.hero {
  padding: clamp(60px, 11vw, 130px) clamp(20px, 6vw, 80px) 60px;
  max-width: 1000px;
  margin: 0 auto;
  text-align: center;
}

.eyebrow {
  display: inline-block;
  padding: 6px 12px;
  border: 1px solid var(--line);
  border-radius: 999px;
  color: var(--muted);
  font-size: 12px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.hero h1 {
  margin: 26px 0 22px;
  font-family: "Fraunces", Georgia, serif;
  font-size: clamp(3rem, 10vw, 6.4rem);
  font-weight: 400;
  line-height: 0.98;
  letter-spacing: -0.045em;
}

.hero h1 em {
  color: var(--accent);
  font-style: italic;
}

.hero > p {
  max-width: 560px;
  margin: 0 auto 34px;
  color: var(--muted);
  line-height: 1.75;
  font-size: 16px;
}

.hero-actions {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 60px;
}

.btn {
  display: inline-flex;
  align-items: center;
  padding: 13px 24px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  transition: transform 160ms ease, background 160ms ease;
}

.btn:hover { transform: translateY(-2px); }

.btn.primary { color: #0b0c0e; background: var(--accent); }
.btn.ghost { color: var(--text); border: 1px solid var(--line); background: transparent; }

.hero-stat {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1px;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 18px;
  background: var(--line);
  text-align: left;
}

.hero-stat div {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 22px;
  background: var(--card);
}

.hero-stat strong {
  font-family: "Fraunces", serif;
  font-size: 30px;
  font-weight: 400;
}

.hero-stat span { color: var(--muted); font-size: 12px; }

.features {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 18px;
  max-width: 1100px;
  margin: 0 auto;
  padding: 30px clamp(20px, 6vw, 80px) 90px;
}

.feature {
  padding: 30px;
  border: 1px solid var(--line);
  border-radius: 20px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.03), transparent);
}

.feature .icon {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  margin-bottom: 22px;
  border-radius: 12px;
  color: var(--accent);
  background: rgba(214, 255, 107, 0.1);
  font-size: 18px;
}

.feature h3 {
  margin: 0 0 8px;
  font-size: 17px;
  font-weight: 600;
}

.feature p { margin: 0; color: var(--muted); font-size: 14px; line-height: 1.7; }

.quote {
  max-width: 760px;
  margin: 0 auto;
  padding: 0 24px 100px;
  text-align: center;
}

.quote p {
  font-family: "Fraunces", serif;
  font-size: clamp(1.4rem, 3.4vw, 2.1rem);
  line-height: 1.35;
  letter-spacing: -0.02em;
}

.quote span { color: var(--muted); font-size: 13px; }

footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 24px;
  padding: 40px clamp(20px, 6vw, 80px);
  border-top: 1px solid var(--line);
  background: var(--card);
}

footer h2 {
  margin: 0 0 6px;
  font-family: "Fraunces", serif;
  font-weight: 400;
  font-size: clamp(1.4rem, 3vw, 2rem);
}

footer p { margin: 0; color: var(--muted); font-size: 13px; }

.reveal {
  opacity: 0;
  transform: translateY(18px);
  transition: opacity 700ms ease, transform 700ms ease;
}

.reveal.in { opacity: 1; transform: translateY(0); }

@media (max-width: 620px) {
  .hero-stat { grid-template-columns: 1fr; }
  .nav-links a:not(.nav-cta) { display: none; }
}
`;

const landingJs = `const revealables = document.querySelectorAll(".reveal");

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.18 }
);

revealables.forEach((element, index) => {
  element.style.transitionDelay = String(index * 80) + "ms";
  observer.observe(element);
});

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = document.querySelector(link.getAttribute("href"));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});
`;

const todoHtml = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Today — a tiny task app</title>
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    <main class="app">
      <header>
        <p class="date" id="date"></p>
        <h1>Today</h1>
        <p class="subtitle">A tiny TypeScript task list. Add, finish, repeat.</p>
      </header>

      <form class="composer" id="composer">
        <input
          id="task-input"
          type="text"
          placeholder="What needs doing?"
          autocomplete="off"
          maxlength="120"
        />
        <button type="submit">Add</button>
      </form>

      <ul class="tasks" id="tasks"></ul>

      <footer>
        <span id="count">0 tasks</span>
        <button class="clear" id="clear">Clear done</button>
      </footer>
    </main>

    <script src="app.ts"></script>
  </body>
</html>`;

const todoCss = `:root {
  color-scheme: light;
  font-family: "Inter", system-ui, -apple-system, sans-serif;
}

* { box-sizing: border-box; }

body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 28px;
  background: #f4f4f0;
  color: #17181a;
}

.app {
  width: min(100%, 520px);
  overflow: hidden;
  border: 1px solid #e5e4de;
  border-radius: 22px;
  background: #fffefa;
  box-shadow: 0 24px 60px rgba(23, 24, 26, 0.08);
}

header { padding: 32px 32px 24px; }

.date {
  margin: 0 0 10px;
  color: #8a8a82;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

h1 {
  margin: 0 0 6px;
  font-size: 42px;
  font-weight: 600;
  letter-spacing: -0.045em;
}

.subtitle { margin: 0; color: #8a8a82; font-size: 14px; }

.composer {
  display: flex;
  gap: 8px;
  padding: 0 32px 24px;
}

.composer input {
  flex: 1;
  min-width: 0;
  padding: 12px 14px;
  border: 1px solid #e5e4de;
  border-radius: 10px;
  outline: none;
  background: #fff;
  font: inherit;
  font-size: 14px;
  transition: border-color 150ms ease, box-shadow 150ms ease;
}

.composer input:focus {
  border-color: #7c6cf6;
  box-shadow: 0 0 0 4px rgba(124, 108, 246, 0.12);
}

.composer button {
  padding: 12px 18px;
  border: 0;
  border-radius: 10px;
  background: #17181a;
  color: #fff;
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.tasks {
  margin: 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid #eeede8;
}

.task {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 15px 32px;
  border-bottom: 1px solid #eeede8;
  animation: slide-in 240ms ease both;
}

@keyframes slide-in {
  from { opacity: 0; transform: translateY(-4px); }
}

.task input {
  width: 18px;
  height: 18px;
  accent-color: #7c6cf6;
  cursor: pointer;
}

.task label {
  flex: 1;
  font-size: 14px;
  cursor: pointer;
  transition: color 150ms ease;
}

.task.done label {
  color: #b4b3ab;
  text-decoration: line-through;
}

.task .remove {
  border: 0;
  background: transparent;
  color: #c8c7bf;
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
  opacity: 0;
  transition: opacity 150ms ease, color 150ms ease;
}

.task:hover .remove { opacity: 1; }
.task .remove:hover { color: #e05d5d; }

.empty {
  padding: 40px 32px;
  color: #b4b3ab;
  text-align: center;
  font-size: 14px;
}

footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 32px;
  color: #8a8a82;
  font-size: 12px;
}

.clear {
  border: 0;
  background: transparent;
  color: #8a8a82;
  font: inherit;
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.clear:hover { color: #17181a; }
`;

const todoTs = `interface Task {
  id: string;
  title: string;
  done: boolean;
}

const tasks: Task[] = [
  { id: crypto.randomUUID(), title: "Sketch the landing page", done: false },
  { id: crypto.randomUUID(), title: "Ship the first version", done: true },
];

const list = document.querySelector<HTMLUListElement>("#tasks")!;
const form = document.querySelector<HTMLFormElement>("#composer")!;
const input = document.querySelector<HTMLInputElement>("#task-input")!;
const count = document.querySelector<HTMLSpanElement>("#count")!;
const dateLabel = document.querySelector<HTMLParagraphElement>("#date")!;
const clearButton = document.querySelector<HTMLButtonElement>("#clear")!;

dateLabel.textContent = new Date().toLocaleDateString(undefined, {
  weekday: "long",
  month: "long",
  day: "numeric",
});

function render(): void {
  list.innerHTML = "";

  if (tasks.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = "Nothing here. Enjoy the quiet.";
    list.append(empty);
  }

  for (const task of tasks) {
    const item = document.createElement("li");
    item.className = task.done ? "task done" : "task";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.addEventListener("change", () => {
      task.done = checkbox.checked;
      render();
    });

    const label = document.createElement("label");
    label.textContent = task.title;

    const remove = document.createElement("button");
    remove.className = "remove";
    remove.type = "button";
    remove.textContent = "×";
    remove.setAttribute("aria-label", "Remove task");
    remove.addEventListener("click", () => {
      const index = tasks.findIndex((entry) => entry.id === task.id);
      if (index >= 0) tasks.splice(index, 1);
      render();
    });

    item.append(checkbox, label, remove);
    list.append(item);
  }

  const remaining = tasks.filter((task) => !task.done).length;
  count.textContent = remaining === 1 ? "1 task left" : remaining + " tasks left";
}

form.addEventListener("submit", (event: SubmitEvent) => {
  event.preventDefault();
  const title = input.value.trim();
  if (!title) return;

  tasks.push({ id: crypto.randomUUID(), title, done: false });
  input.value = "";
  input.focus();
  render();
});

clearButton.addEventListener("click", () => {
  for (let index = tasks.length - 1; index >= 0; index -= 1) {
    if (tasks[index].done) tasks.splice(index, 1);
  }
  render();
});

render();
`;

export const PROJECT_TEMPLATES: ProjectTemplate[] = [
  {
    id: "blank",
    name: "Starter",
    description: "A minimal hello-world with HTML, CSS and JavaScript.",
    files: [
      { name: "index.html", content: blankHtml },
      { name: "styles.css", content: blankCss },
      { name: "script.js", content: blankJs },
    ],
  },
  {
    id: "landing",
    name: "Landing page",
    description: "A polished product landing page with scroll animations.",
    files: [
      { name: "index.html", content: landingHtml },
      { name: "styles.css", content: landingCss },
      { name: "script.js", content: landingJs },
    ],
  },
  {
    id: "todo",
    name: "TypeScript app",
    description: "A tiny task app written in TypeScript, compiled in the browser.",
    files: [
      { name: "index.html", content: todoHtml },
      { name: "styles.css", content: todoCss },
      { name: "app.ts", content: todoTs },
    ],
  },
];

export function filesFromTemplate(
  templateId: ProjectTemplateId,
): ProjectFile[] {
  const template =
    PROJECT_TEMPLATES.find((entry) => entry.id === templateId) ??
    PROJECT_TEMPLATES[0];

  return template.files.map((file) => ({
    id: uid(),
    name: file.name,
    language: detectLanguage(file.name),
    content: file.content,
  }));
}

export function createProject(
  name: string,
  templateId: ProjectTemplateId = "blank",
  visibility: ProjectVisibility = "private",
): Project {
  const now = Date.now();
  const files = filesFromTemplate(templateId);
  const entry =
    files.find((file) => file.name.toLowerCase() === "index.html") ??
    files.find((file) => file.language === "html") ??
    null;

  return {
    id: uid(),
    name: name.trim() || "Untitled project",
    description:
      PROJECT_TEMPLATES.find((template) => template.id === templateId)
        ?.description ?? "",
    files,
    entryFileId: entry?.id ?? null,
    visibility,
    publishedSlug: null,
    publishedName: null,
    publishedAt: null,
    forkedFromId: null,
    createdAt: now,
    updatedAt: now,
  };
}
