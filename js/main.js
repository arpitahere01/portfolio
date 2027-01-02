// AJAX = asking the server for data with JavaScript, then changing part of
// the page, without reloading the whole page.
//
//   1. loadSection()   GET   pages/about.html, ...  using fetch()
//   2. loadSkills()    GET   data/skills.json       using XMLHttpRequest
//   3. loadProjects()  GET   data/projects.json     using fetch()
//   4. loadRepos()     GET   GitHub's public API    using fetch()
//   5. sendQuestion()  POST  FormSubmit             using fetch()

const MY_EMAIL = "rimalarpita19@gmail.com";
const GITHUB_USER = "arpitahere01";

const sections = [...document.querySelectorAll("main section[data-title]")];
const loading = {};         // sections that were already requested
let shownProjects = [];     // the projects left after filtering
let projectNumber = 0;      // which of them is open in the pop-up box


// ---------- Helpers ----------

const get = id => document.getElementById(id);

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

// Runs fetch(), logs it, and gives back the reply. If the connection drops
// while loading something, it waits a moment and tries one more time.
async function request(label, url, options = {}, triesLeft = 1) {
  const startTime = performance.now();
  const method = options.method || "GET";
  let response;
  try {
    response = await fetch(url, options);
  } catch (error) {
    logRequest(label, url, method, 0, startTime);   // no internet, or blocked
    if (method !== "GET" || triesLeft === 0) throw error;
    await new Promise(done => setTimeout(done, 800));
    return request(label, url, options, triesLeft - 1);
  }
  logRequest(label, url, method, response.status, startTime);
  if (!response.ok) throw new Error("Server answered " + response.status);
  return response;
}


// ---------- 1. Sections: each one loads as the visitor scrolls near it ----------

// Starts loading a section the first time, and remembers it after that.
function loadSection(section) {
  if (!loading[section.id]) loading[section.id] = fillSection(section);
  return loading[section.id];
}

async function fillSection(section) {
  try {
    const response = await request(section.dataset.title + " section", "pages/" + section.id + ".html", { cache: "no-cache" });
    section.innerHTML = await response.text();    // safe here: these files are my own
  } catch (error) {
    section.replaceChildren(
      make("h2", section.dataset.title),
      make("p", "This section could not be loaded. Please check your internet and refresh."));
  }
  section.classList.remove("waiting");

  if (section.id === "about") setUpTiles();
  if (section.id === "skills" && get("skill-list")) await loadSkills();
  if (section.id === "projects" && get("project-list")) await Promise.all([loadProjects(), loadRepos()]);
  if (get("ask-form") && section.id === "contact") get("ask-form").addEventListener("submit", sendQuestion);
}

// Runs an action when a section enters an area of the screen. The margin makes
// that area bigger (loads early) or smaller (waits until it is well in view).
function watch(margin, action) {
  const observer = new IntersectionObserver(entries => {
    entries.filter(entry => entry.isIntersecting).forEach(entry => action(entry.target));
  }, { rootMargin: margin });
  sections.forEach(section => observer.observe(section));
  observer.observe(get("home"));
}

function startScrolling() {
  // One screen before a section is reached, load it.
  watch("0px 0px 100% 0px", section => { if (section.id !== "home") loadSection(section); });

  // When it comes into view, let it slide up.
  watch("0px 0px -15% 0px", section => section.classList.add("shown"));

  // The section in the middle of the screen is the current one in the menu.
  watch("-50% 0px -50% 0px", section => {
    get("top-name").hidden = section.id === "home";    // the first screen shows my name
    document.querySelectorAll("#menu a").forEach(link => {
      if (link.hash === "#" + section.id) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  });
}

// After a menu click: load everything above the section too, so that nothing
// changes height on the way, and then scroll to it.
async function goToHash() {
  const target = sections.find(section => "#" + section.id === location.hash);
  if (!target) return;
  await Promise.all(sections.slice(0, sections.indexOf(target) + 1).map(loadSection));
  await document.fonts.ready;           // the fonts change heights a little too
  if (location.hash === "#" + target.id) target.scrollIntoView();
}

addEventListener("hashchange", goToHash);

// The four interests: pointing at, tapping or tabbing to one shows its text.
function setUpTiles() {
  if (!get("tiles")) return;            // the section did not load
  get("tiles").querySelectorAll("button").forEach(tile => {
    ["mouseenter", "focus", "click"].forEach(eventName => {
      tile.addEventListener(eventName, () => showInterest(tile));
    });
  });
}

function showInterest(chosen) {
  get("interest-hint").hidden = true;
  get("tiles").querySelectorAll("button").forEach(tile => {
    tile.setAttribute("aria-expanded", String(tile === chosen));
    get(tile.dataset.text).hidden = tile !== chosen;
  });
}


// ---------- 2. Skills: XMLHttpRequest, the original way to do AJAX ----------

function loadSkills() {
  const url = "data/skills.json";
  const startTime = performance.now();

  // The Promise lets goToHash() wait until the skills are on the page.
  return new Promise(done => {
    const xhr = new XMLHttpRequest();
    xhr.open("GET", url);
    xhr.setRequestHeader("Cache-Control", "no-cache");

    xhr.onreadystatechange = function () {
      if (xhr.readyState !== 4) return;   // 4 means the reply has fully arrived
      logRequest("Skills", url, "GET", xhr.status, startTime);
      if (xhr.status === 200) {
        showSkills(JSON.parse(xhr.responseText));
      } else {
        get("skill-note").textContent = "The skills could not be loaded. Please refresh the page.";
      }
      done();
    };

    xhr.send();
  });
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
    list.append(make("h3", group.group), buttons);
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
    get("project-list").replaceChildren(make("p", "The projects could not be loaded. Please refresh the page."));
    return;
  }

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
  get("project-body").replaceChildren(makeList(project.points));
  if (project.tools.length) {
    get("project-body").append(make("p", "Built with " + project.tools.join(", ")));
  }
  if (project.link) {
    const link = make("a", "See it on GitHub");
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
  let items = [];
  try {
    const response = await request("GitHub repositories",
      "https://api.github.com/users/" + GITHUB_USER + "/repos?sort=pushed&per_page=20");
    const repos = await response.json();
    // "project" is Roots and Riddles, which already has its own line in the list.
    items = repos.filter(repo => !repo.fork && repo.name !== "project").slice(0, 3).map(repo => {
      const item = make("li");
      const link = make("a", repo.name);
      link.href = repo.html_url;
      item.append(link);
      if (repo.language) item.append(", " + repo.language);
      return item;
    });
  } catch (error) {
    // GitHub did not answer, so the list shows only its two fixed lines.
  }
  get("repo-loading").replaceWith(...items);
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

get("menu-button").addEventListener("click", () => get("menu-box").showModal());

get("menu").addEventListener("click", event => {
  if (event.target.hash) get("menu-box").close();   // a heading was chosen
});

get("log-button").addEventListener("click", () => {
  get("menu-box").close();
  get("log-box").showModal();
});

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

startScrolling();
goToHash();
