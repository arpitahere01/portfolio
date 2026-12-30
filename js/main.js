// AJAX = asking the server for data with JavaScript, then changing part of
// the page, without reloading the whole page.
//
//   1. openPage()      GET   pages/about.html, ...  using fetch()
//   2. loadSkills()    GET   data/skills.json       using XMLHttpRequest
//   3. loadProjects()  GET   data/projects.json     using fetch()
//   4. loadRepos()     GET   GitHub's public API    using fetch()
//   5. sendQuestion()  POST  FormSubmit             using fetch()

const MY_EMAIL = "rimalarpita19@gmail.com";
const GITHUB_USER = "arpitahere01";
const PAGES = ["about", "education", "experience", "skills", "projects", "contact"];

let currentPage = "";       // the page that is open now
let shownProjects = [];     // the projects left after filtering
let projectNumber = 0;      // which of them is open in the pop-up box


// ---------- Helpers ----------

const get = id => document.getElementById(id);

// "about" becomes "About"
const titleOf = page => page[0].toUpperCase() + page.slice(1);

// Makes an element with text inside. textContent is safe: anything that
// arrives from a server is shown as text and never run as HTML.
function make(tag, text, className) {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  if (className) element.className = className;
  return element;
}

// Makes a list of bullet points.
function makeList(points) {
  const list = make("ul");
  points.forEach(point => list.append(make("li", point)));
  return list;
}

// In a group of buttons, marks only the clicked one as pressed.
function press(group, clicked) {
  group.querySelectorAll("button").forEach(button => {
    button.setAttribute("aria-pressed", String(button === clicked));
  });
}

// Adds one row to the "AJAX requests" box.
function logRequest(label, url, method, status, startTime) {
  const row = make("tr");
  const what = make("td", label);
  what.append(make("small", url));
  const worked = status >= 200 && status < 300;
  row.append(
    what,
    make("td", method),
    make("td", status ? String(status) : "No reply", worked ? "ok" : "bad"),
    make("td", Math.round(performance.now() - startTime) + " ms")
  );
  get("ajax-log").prepend(row);
  get("log-count").textContent = get("ajax-log").children.length;
}

// Runs fetch(), logs it, and gives back the reply.
async function request(label, url, options = {}) {
  const startTime = performance.now();
  const method = options.method || "GET";
  let response;
  try {
    response = await fetch(url, options);
  } catch (error) {
    logRequest(label, url, method, 0, startTime);   // no internet, or blocked
    throw error;
  }
  logRequest(label, url, method, response.status, startTime);
  if (!response.ok) throw new Error("Server answered " + response.status);
  return response;
}


// ---------- 1. Pages: each menu link loads one file ----------

async function openPage() {
  // The part of the address after # says which page to open.
  const wanted = location.hash.slice(1);
  const page = PAGES.includes(wanted) ? wanted : "about";
  const firstPage = currentPage === "";
  currentPage = page;

  document.querySelectorAll("#menu a").forEach(link => {
    if (link.hash === "#" + page) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });

  let html;
  try {
    const response = await request(titleOf(page) + " page", "pages/" + page + ".html", { cache: "no-cache" });
    html = await response.text();
  } catch (error) {
    html = "<h1>" + titleOf(page) + "</h1><p>This page could not be loaded. Please check your internet and refresh.</p>";
  }
  if (page !== currentPage) return;     // another link was clicked meanwhile

  const area = get("page");
  area.innerHTML = html;                // safe here: these files are my own
  area.classList.remove("arrive");
  void area.offsetWidth;                // makes the browser replay the animation
  area.classList.add("arrive");

  document.title = page === "about" ? "Arpita Rimal" : titleOf(page) + " | Arpita Rimal";
  const next = PAGES[(PAGES.indexOf(page) + 1) % PAGES.length];
  get("next").href = "#" + next;
  get("next").textContent = "Next: " + titleOf(next);
  get("next").hidden = false;

  scrollTo(0, 0);
  if (!firstPage) {                     // tells screen readers the page changed
    const heading = area.querySelector("h1");
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }

  if (get("skill-list")) loadSkills();
  if (get("project-list")) { loadProjects(); loadRepos(); }
  if (get("ask-form")) get("ask-form").addEventListener("submit", sendQuestion);
}

addEventListener("hashchange", openPage);


// ---------- 2. Skills: XMLHttpRequest, the original way to do AJAX ----------

function loadSkills() {
  const url = "data/skills.json";
  const startTime = performance.now();
  const xhr = new XMLHttpRequest();
  xhr.open("GET", url);
  xhr.setRequestHeader("Cache-Control", "no-cache");

  xhr.onreadystatechange = function () {
    if (xhr.readyState !== 4) return;   // 4 means the reply has fully arrived
    logRequest("Skills", url, "GET", xhr.status, startTime);
    if (!get("skill-list")) return;     // the visitor already left this page
    if (xhr.status !== 200) {
      get("skill-note").textContent = "The skills could not be loaded. Please refresh the page.";
      return;
    }
    showSkills(JSON.parse(xhr.responseText));
  };

  xhr.send();
}

function showSkills(groups) {
  const list = get("skill-list");
  groups.forEach(group => {
    const buttons = make("div", "", "filters");
    group.items.forEach(skill => {
      const button = make("button", skill);
      button.type = "button";
      button.setAttribute("aria-pressed", "false");
      button.addEventListener("click", () => {
        press(list, button);
        showSkillNote(skill, group.note);
      });
      buttons.append(button);
    });
    list.append(make("h2", group.group), buttons);
  });
  list.querySelector("button").click();   // start with the first skill chosen
}

// Asks for the projects and names the ones that used this skill.
async function showSkillNote(skill, note) {
  let text = skill + ": " + note;
  try {
    const response = await request("Projects using " + skill, "data/projects.json", { cache: "no-cache" });
    const projects = await response.json();
    const names = projects.filter(project => project.tools.includes(skill)).map(project => project.title);
    if (names.length) text = skill + ": used in " + names.join(" and ") + ".";
  } catch (error) {
    // Without the project list, the short note is still useful.
  }
  const chosen = document.querySelector("#skill-list [aria-pressed='true']");
  if (chosen && chosen.textContent === skill) get("skill-note").textContent = text;
}


// ---------- 3. Projects: fetch() ----------

async function loadProjects() {
  let projects;
  try {
    const response = await request("Projects", "data/projects.json", { cache: "no-cache" });
    projects = await response.json();
  } catch (error) {
    if (get("project-list")) {
      get("project-list").replaceChildren(make("p", "The projects could not be loaded. Please refresh the page."));
    }
    return;
  }
  if (!get("project-list")) return;       // the visitor already left this page

  showCards(projects);
  get("filters").addEventListener("click", event => {
    const category = event.target.dataset.category;
    if (!category) return;
    press(get("filters"), event.target);
    showCards(projects.filter(project => category === "all" || project.categories.includes(category)));
  });
}

function showCards(projects) {
  shownProjects = projects;
  get("project-list").replaceChildren(...projects.map((project, number) => {
    const card = make("button", "", "card");
    card.type = "button";
    card.append(
      make("strong", project.title),
      make("span", project.kind, "detail"),
      make("span", "View details", "more")
    );
    card.addEventListener("click", () => {
      showProject(number);
      get("project-box").showModal();
    });
    return card;
  }));
}

// Fills the pop-up box with one project.
function showProject(number) {
  projectNumber = number;
  const project = shownProjects[number];
  get("project-title").textContent = project.title;
  get("project-kind").textContent = project.kind;
  get("project-body").replaceChildren(makeList(project.points));
  if (project.tools.length) {
    get("project-body").append(make("p", "Built with " + project.tools.join(", ")));
  }
  if (project.link) {
    const link = make("a", "View project");
    link.href = project.link;
    get("project-body").append(link);
  }
  get("next-project").hidden = shownProjects.length < 2;
}

get("next-project").addEventListener("click", () => {
  showProject((projectNumber + 1) % shownProjects.length);
});


// ---------- 4. GitHub repositories: live data from another server ----------

async function loadRepos() {
  const profile = make("a", "See my GitHub profile");
  profile.href = "https://github.com/" + GITHUB_USER;
  const lastItem = make("li");
  lastItem.append(profile);
  let items = [];

  try {
    const response = await request("GitHub repositories",
      "https://api.github.com/users/" + GITHUB_USER + "/repos?sort=pushed&per_page=20");
    const repos = await response.json();
    items = repos.filter(repo => !repo.fork).slice(0, 3).map(repo => {
      const item = make("li");
      const link = make("a", repo.name);
      link.href = repo.html_url;
      item.append(link);
      if (repo.language) item.append(", " + repo.language);
      return item;
    });
  } catch (error) {
    // GitHub did not answer, so only the profile link is shown.
  }
  if (get("repo-list")) get("repo-list").replaceChildren(...items, lastItem);
}


// ---------- 5. Any queries: send the question to my email ----------

async function sendQuestion(event) {
  event.preventDefault();               // stop the normal submit and page reload
  const form = event.target;
  const button = form.querySelector("#send");
  const message = form.querySelector("#form-message");

  button.disabled = true;
  button.textContent = "Sending…";
  message.textContent = "";

  try {
    const response = await request("Your question", "https://formsubmit.co/ajax/" + MY_EMAIL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(form)))
    });
    const result = await response.json();
    if (String(result.success) !== "true") throw new Error(result.message);
    message.className = "good";
    message.textContent = "Thank you. Your question has been sent to my email.";
    form.reset();
  } catch (error) {
    // The typed question stays in the form, so nothing is lost.
    message.className = "error";
    message.textContent = "Your question was not sent. Please try again, or email me at " + MY_EMAIL + ".";
  }

  button.disabled = false;
  button.textContent = "Send question";
}


// ---------- Pop-up boxes ----------

get("log-button").addEventListener("click", () => get("log-box").showModal());

get("clear-log").addEventListener("click", () => {
  get("ajax-log").replaceChildren();
  get("log-count").textContent = "0";
});

document.querySelectorAll("dialog").forEach(box => {
  box.addEventListener("click", event => {
    // Close on the Close button, or on the dark area around the box.
    if (event.target === box || "close" in event.target.dataset) box.close();
  });
});


// ---------- Start ----------

openPage();
