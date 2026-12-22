const STORAGE_KEY = "devtrack-applications-v1";

const form = document.getElementById("applicationForm");
const list = document.getElementById("applicationList");
const emptyState = document.getElementById("emptyState");
const openFormBtn = document.getElementById("openFormBtn");
const closeFormBtn = document.getElementById("closeFormBtn");
const cancelBtn = document.getElementById("cancelBtn");
const emptyAddBtn = document.getElementById("emptyAddBtn");
const searchInput = document.getElementById("searchInput");
const filterStatus = document.getElementById("filterStatus");

let applications = loadApplications();

function loadApplications() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveApplications() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
}

function makeId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function openForm(application = null) {
  form.classList.remove("hidden");
  document.getElementById("formTitle").textContent = application ? "Edit application" : "Add an application";
  document.getElementById("editId").value = application?.id || "";
  document.getElementById("company").value = application?.company || "";
  document.getElementById("role").value = application?.role || "";
  document.getElementById("date").value = application?.date || new Date().toISOString().slice(0, 10);
  document.getElementById("status").value = application?.status || "Wishlist";
  document.getElementById("link").value = application?.link || "";
  document.getElementById("notes").value = application?.notes || "";
  document.getElementById("company").focus();
}

function closeForm() {
  form.classList.add("hidden");
  form.reset();
  document.getElementById("editId").value = "";
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&", "<": "<", ">": ">", '"': """, "'": "&#039;"
  })[char]);
}

function render() {
  const query = searchInput.value.trim().toLowerCase();
  const status = filterStatus.value;
  const filtered = applications.filter(app => {
    const matchesText = app.company.toLowerCase().includes(query) || app.role.toLowerCase().includes(query);
    return matchesText && (status === "All" || app.status === status);
  });

  list.innerHTML = filtered.map(app => `
    <article class="application-card">
      <div>
        <div class="company">${escapeHTML(app.company)}</div>
        <div class="role-name">${escapeHTML(app.role)}</div>
        <div class="meta">Applied / saved: ${escapeHTML(app.date)}${app.notes ? " · " + escapeHTML(app.notes) : ""}</div>
        ${app.link ? `<div class="meta"><a href="${escapeHTML(app.link)}" target="_blank" rel="noopener noreferrer">View opportunity ↗</a></div>` : ""}
      </div>
      <div class="card-actions">
        <span class="status" data-status="${escapeHTML(app.status)}">${escapeHTML(app.status)}</span>
        <button class="tiny-btn" data-action="edit" data-id="${escapeHTML(app.id)}">Edit</button>
        <button class="tiny-btn" data-action="delete" data-id="${escapeHTML(app.id)}">Delete</button>
      </div>
    </article>
  `).join("");

  emptyState.style.display = filtered.length ? "none" : "block";
  if (applications.length && !filtered.length) {
    emptyState.querySelector("h3").textContent = "No matching applications";
    emptyState.querySelector("p").textContent = "Try another search term or status filter.";
    emptyAddBtn.style.display = "none";
  } else {
    emptyState.querySelector("h3").textContent = "No applications yet";
    emptyState.querySelector("p").textContent = "Add your first opportunity to start tracking your internship journey.";
    emptyAddBtn.style.display = "";
  }

  document.getElementById("totalCount").textContent = applications.length;
  document.getElementById("appliedCount").textContent = applications.filter(a => a.status === "Applied").length;
  document.getElementById("interviewCount").textContent = applications.filter(a => a.status === "Interview").length;
  document.getElementById("offerCount").textContent = applications.filter(a => a.status === "Offer").length;
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const id = document.getElementById("editId").value;
  const application = {
    id: id || makeId(),
    company: document.getElementById("company").value.trim(),
    role: document.getElementById("role").value.trim(),
    date: document.getElementById("date").value,
    status: document.getElementById("status").value,
    link: document.getElementById("link").value.trim(),
    notes: document.getElementById("notes").value.trim()
  };

  if (!application.company || !application.role || !application.date) return;
  if (id) {
    applications = applications.map(item => item.id === id ? application : item);
  } else {
    applications.unshift(application);
  }
  saveApplications();
  closeForm();
  render();
});

list.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const app = applications.find(item => item.id === button.dataset.id);
  if (!app) return;

  if (button.dataset.action === "edit") {
    openForm(app);
  } else if (button.dataset.action === "delete") {
    if (confirm(`Delete the application for ${app.company}?`)) {
      applications = applications.filter(item => item.id !== app.id);
      saveApplications();
      render();
    }
  }
});

openFormBtn.addEventListener("click", () => openForm());
emptyAddBtn.addEventListener("click", () => openForm());
closeFormBtn.addEventListener("click", closeForm);
cancelBtn.addEventListener("click", closeForm);
searchInput.addEventListener("input", render);
filterStatus.addEventListener("change", render);

render();
