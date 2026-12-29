const apiBase = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
  ? "http://localhost:5000"
  : "";
const loginView = document.getElementById("login-view");
const dashboardView = document.getElementById("dashboard-view");
const loginForm = document.getElementById("login-form");
const loginStatus = document.getElementById("login-status");
const adminStatus = document.getElementById("admin-status");
let token = sessionStorage.getItem("admin-token");

function setToken(value) {
  token = value;
  if (value) sessionStorage.setItem("admin-token", value);
  else sessionStorage.removeItem("admin-token");
  loginView.hidden = Boolean(value);
  dashboardView.hidden = !value;
}

async function api(path, options = {}) {
  const response = await fetch(`${apiBase}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  });
  if (response.status === 204) return null;
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Request failed.");
  return data;
}

loginForm.addEventListener("submit", async event => {
  event.preventDefault();
  loginStatus.textContent = "Signing in...";
  const payload = Object.fromEntries(new FormData(loginForm).entries());
  try {
    const data = await api("/api/admin/login", { method: "POST", body: JSON.stringify(payload) });
    setToken(data.token);
    await loadAll();
  } catch (error) {
    loginStatus.textContent = error.message;
  }
});

document.getElementById("logout-button").addEventListener("click", () => {
  setToken(null);
  loginForm.reset();
});

document.querySelectorAll(".admin-tabs button").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".admin-tabs button").forEach(item => item.classList.toggle("active", item === button));
    document.querySelectorAll(".admin-panel").forEach(panel => panel.hidden = panel.id !== `tab-${button.dataset.tab}`);
  });
});

function itemCard(item, type) {
  const card = document.createElement("article");
  card.className = "admin-item";
  card.innerHTML = `<h3></h3><p></p><div class="admin-actions">${type === "messages" ? "" : '<button type="button" data-action="edit">Edit</button>'}<button type="button" class="danger" data-action="delete">Delete</button></div>`;
  card.querySelector("h3").textContent = item.title || item.name || item.email;
  card.querySelector("p").textContent = item.summary || item.description || item.message || item.subject || "";
  card.querySelector('[data-action="edit"]')?.addEventListener("click", () => openEditor(type, item));
  card.querySelector('[data-action="delete"]').addEventListener("click", async () => {
    if (!confirm("Delete this item?")) return;
    const path = type === "messages"
      ? `/api/admin/messages/${item._id}`
      : type === "projects"
        ? `/api/projects/${item._id}`
        : `/api/content/${type}/${item._id}`;
    await api(path, { method: "DELETE" });
    await loadAll();
  });
  return card;
}

function openEditor(type, item) {
  const form = document.getElementById(`${type === "achievements" ? "achievement" : type.slice(0, -1)}-form`);
  form.hidden = false;
  [...form.elements].forEach(control => {
    if (!control.name) return;
    if (control.type === "checkbox") control.checked = Boolean(item[control.name]);
    else control.value = item[control.name] ?? "";
  });
  if (type === "projects") {
    form.elements.technologies.value = (item.technologies || []).join(", ");
    form.elements.tags.value = (item.tags || []).join(", ");
    form.elements.problem.value = item.details?.problem || "";
    form.elements.solution.value = item.details?.solution || "";
    form.elements.objectives.value = item.details?.objectives || "";
    form.elements.contribution.value = item.details?.contribution || "";
  }
}

async function loadAll() {
  if (!token) return;
  try {
    const [messages, projects, skills, achievements] = await Promise.all([
      api("/api/admin/messages"),
      api("/api/projects"),
      api("/api/content/skills"),
      api("/api/content/achievements")
    ]);
    renderList("message-list", messages.messages, "messages");
    renderList("project-list", projects.projects, "projects");
    renderList("skill-list", skills.skills, "skills");
    renderList("achievement-list", achievements.achievements, "achievements");
  } catch (error) {
    adminStatus.textContent = error.message;
    if (error.message.includes("authentication")) setToken(null);
  }
}

function renderList(id, items, type) {
  const container = document.getElementById(id);
  container.replaceChildren(...items.map(item => itemCard(item, type)));
}

function bindCrudForm(formId, type, buildPayload) {
  const form = document.getElementById(formId);
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const payload = buildPayload(new FormData(form));
    const id = form.elements._id.value;
    try {
      await api(id ? `/api/content/${type}/${id}` : `/api/content/${type}`, {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(payload)
      });
      form.reset();
      form.hidden = true;
      await loadAll();
    } catch (error) {
      adminStatus.textContent = error.message;
    }
  });
}

bindCrudForm("skill-form", "skills", data => ({
  name: data.get("name"),
  category: data.get("category"),
  description: data.get("description"),
  learning: data.has("learning")
}));
bindCrudForm("achievement-form", "achievements", data => ({
  title: data.get("title"),
  description: data.get("description"),
  category: data.get("category"),
  date: data.get("date")
}));

document.getElementById("project-form").addEventListener("submit", async event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const id = data.get("_id");
  const payload = {
    title: data.get("title"),
    summary: data.get("summary"),
    technologies: data.get("technologies").split(",").map(value => value.trim()).filter(Boolean),
    tags: data.get("tags").split(",").map(value => value.trim()).filter(Boolean),
    details: {
      problem: data.get("problem"),
      solution: data.get("solution"),
      objectives: data.get("objectives"),
      contribution: data.get("contribution")
    }
  };
  try {
    await api(id ? `/api/projects/${id}` : "/api/projects", {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(payload)
    });
    event.currentTarget.reset();
    event.currentTarget.hidden = true;
    await loadAll();
  } catch (error) {
    adminStatus.textContent = error.message;
  }
});

document.getElementById("new-project").addEventListener("click", () => {
  const form = document.getElementById("project-form");
  form.reset();
  form.hidden = false;
});
document.getElementById("new-skill").addEventListener("click", () => {
  const form = document.getElementById("skill-form");
  form.reset();
  form.hidden = false;
});
document.getElementById("new-achievement").addEventListener("click", () => {
  const form = document.getElementById("achievement-form");
  form.reset();
  form.hidden = false;
});

setToken(token);
if (token) loadAll();
