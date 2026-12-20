// ទិន្នន័យមេរៀនសម្រាប់សិក្សា Git, CMD, Team Flow និង GitHub Actions Workflow
const STUDY_LESSONS = [
  {
    id: "init-push",
    category: "git",
    title: "Initialize & First Push",
    summary: "ចាប់ផ្ដើម Git ក្នុង folder, stage files, commit ដំបូង និងភ្ជាប់ទៅ GitHub។",
    command: "git init\ngit add .\ngit commit -m \"Initial commit\"\ngit branch -M main\ngit push -u origin main"
  },
  {
    id: "branching",
    category: "git",
    title: "Create & Switch Branch",
    summary: "បង្កើត branch ថ្មីសម្រាប់ feature ឬ member ដើម្បីកុំឱ្យប៉ះពាល់ main។",
    command: "git switch -c feature/login-ui\ngit branch -a"
  },
  {
    id: "sync-main",
    category: "team",
    title: "Sync Latest Main into Branch",
    summary: "ទាញ code ថ្មីពី main មក update local branch មុនពេលបន្តធ្វើការ។",
    command: "git switch main\ngit pull origin main\ngit switch feature/login-ui\ngit merge main"
  },
  {
    id: "pr-flow",
    category: "team",
    title: "Pull Request & Review Rules",
    summary: "កុំ push ផ្ទាល់ទៅ main។ ប្រើ PR, review code, resolve conflicts រួច merge។",
    command: "git push -u origin feature/login-ui\n# Open PR on GitHub: main <- feature/login-ui"
  },
  {
    id: "actions-yaml",
    category: "workflow",
    title: "Basic Website CI Workflow",
    summary: "រត់ automation លើ runner ពេល push ឬ pull_request ដើម្បីឆែក files។",
    command: "name: Website Testing\non:\n  push:\n    branches: [main]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: test -f index.html"
  },
  {
    id: "cmd-basics",
    category: "git",
    title: "macOS Terminal Navigation",
    summary: "ផ្លាស់ទី folder, មើល path បច្ចុប្បន្ន និងបើក project ក្នុង VS Code។",
    command: "cd ~/Projects/GithubPractice\npwd\nls -la\ncode ."
  }
];

// Key សម្រាប់រក្សា theme ក្នុង browser
const THEME_KEY = "study_hub_theme";

// State សម្រាប់ filter បច្ចុប្បន្ន
let activeCategory = "all";
let searchQuery = "";

const lessonsGrid = document.getElementById("lessonsGrid");
const searchInput = document.getElementById("searchInput");
const categoryTabs = Array.from(document.querySelectorAll("#categoryTabs .tab"));

const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");
const themeText = document.getElementById("themeText");

const terminalOutput = document.getElementById("terminalOutput");
const terminalForm = document.getElementById("terminalForm");
const terminalInput = document.getElementById("terminalInput");
const clearTerminalBtn = document.getElementById("clearTerminalBtn");

// អនុវត្ត Light/Dark theme និងរក្សាទុកក្នុង localStorage
function setTheme(theme) {
  const mode = theme === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", mode);
  localStorage.setItem(THEME_KEY, mode);

  if (mode === "dark") {
    themeIcon.className = "fa-solid fa-sun";
    themeText.textContent = "Light Mode";
  } else {
    themeIcon.className = "fa-solid fa-moon";
    themeText.textContent = "Dark Mode";
  }
}

// Render study cards តាម category និង search keyword
function renderLessons() {
  const filtered = STUDY_LESSONS.filter((lesson) => {
    const matchesCat = activeCategory === "all" || lesson.category === activeCategory;
    const haystack = `${lesson.title} ${lesson.summary} ${lesson.command}`.toLowerCase();
    const matchesSearch = haystack.includes(searchQuery.trim().toLowerCase());
    return matchesCat && matchesSearch;
  });

  if (filtered.length === 0) {
    lessonsGrid.innerHTML = `<div class="card"><p>No study cards match your filter.</p></div>`;
    return;
  }

  lessonsGrid.innerHTML = filtered
    .map(
      (lesson) => `
      <article class="card lesson-card">
        <div class="lesson-top">
          <span class="tag">${lesson.category}</span>
          <button class="btn btn-ghost btn-copy" type="button" data-copy="${encodeURIComponent(lesson.command)}">
            <i class="fa-regular fa-copy" aria-hidden="true"></i>
            <span>Copy</span>
          </button>
        </div>
        <h3>${lesson.title}</h3>
        <p>${lesson.summary}</p>
        <div class="cmd-box">${escapeHtml(lesson.command)}</div>
      </article>
    `
    )
    .join("");
}

// ការពារ XSS / HTML injection ពេលបង្ហាញ code ក្នុង card
function escapeHtml(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

// ចម្លង command ទៅ clipboard ពេលចុច Copy
function initCopyButtons() {
  lessonsGrid.addEventListener("click", async (event) => {
    const btn = event.target.closest(".btn-copy");
    if (!btn) return;

    const codeText = decodeURIComponent(btn.dataset.copy || "");
    await navigator.clipboard.writeText(codeText);

    const label = btn.querySelector("span");
    const prev = label.textContent;
    label.textContent = "Copied";
    setTimeout(() => {
      label.textContent = prev;
    }, 1200);
  });
}

// ពន្យល់ចម្លើយក្នុង Interactive CMD Sandbox
function appendTerminalLine(html, className = "") {
  const p = document.createElement("p");
  p.className = `term-line ${className}`.trim();
  p.innerHTML = html;
  terminalOutput.appendChild(p);
  terminalOutput.scrollTop = terminalOutput.scrollHeight;
}

function evaluateCommand(rawCmd) {
  const cmd = rawCmd.trim();
  appendTerminalLine(`$ ${escapeHtml(cmd)}`);

  if (cmd === "help") {
    appendTerminalLine("Try: git status, git add ., git commit -m \"msg\", git switch -c dev, git push, yaml", "term-ok");
  } else if (cmd === "git status") {
    appendTerminalLine("On branch main. Changes not staged for commit: index.html, style.css, script.js");
  } else if (cmd === "git add ." || cmd.startsWith("git add ")) {
    appendTerminalLine("Staged changes into index (ready for git commit).", "term-ok");
  } else if (cmd.startsWith("git commit")) {
    appendTerminalLine("[main 9f3a1c2] Saved snapshot to local Git history.", "term-ok");
  } else if (cmd.startsWith("git switch -c ") || cmd.startsWith("git checkout -b ")) {
    const branch = cmd.split(" ").pop();
    appendTerminalLine(`Switched to a new branch '${escapeHtml(branch)}'.`, "term-ok");
  } else if (cmd.startsWith("git push")) {
    appendTerminalLine("Pushed branch to origin. Ready to open a Pull Request on GitHub.", "term-ok");
  } else if (cmd === "yaml") {
    appendTerminalLine("Workflow path must be .github/workflows/*.yml with on:, jobs:, runs-on:, and steps:.", "term-ok");
  } else {
    appendTerminalLine(`Simulated note: '${escapeHtml(cmd)}' is not in the mini-quiz set. Type 'help'.`, "term-warn");
  }
}

// ចាប់ events សម្រាប់ filters, theme, និង terminal
function initEvents() {
  setTheme(localStorage.getItem(THEME_KEY) || "light");

  themeToggle.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    setTheme(current === "dark" ? "light" : "dark");
  });

  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderLessons();
  });

  categoryTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      activeCategory = tab.dataset.category;
      categoryTabs.forEach((t) => t.classList.toggle("is-active", t === tab));
      renderLessons();
    });
  });

  terminalForm.addEventListener("submit", (e) => {
    e.preventDefault();
    evaluateCommand(terminalInput.value);
    terminalInput.value = "";
  });

  clearTerminalBtn.addEventListener("click", () => {
    terminalOutput.innerHTML = "";
    appendTerminalLine("Terminal cleared. Type 'help' to see commands.", "term-ok");
  });

  initCopyButtons();
}
]
renderLessons();
initEvents();
appendTerminalLine("Welcome! Practice Git, CMD, and Workflow commands here.", "term-ok");