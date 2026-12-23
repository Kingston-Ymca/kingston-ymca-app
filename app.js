// Kingston YMCA App — Role-Based PWA Prototype (Phase 1)
const CLASSES = [
  { id: "jr-swim", name: "Learn to Swim — Juniors", time: "Mon–Fri 3:00–4:00 PM · Sat 9:00–2:00 PM", rate: "From J$4,800/mo (M)" },
  { id: "adult-swim", name: "Adult Swimming", time: "Mon–Fri 5:00–7:00 PM · Sat 8:00 AM & 3:00 PM", rate: "J$500 rec / Monthly" },
  { id: "toddler-swim", name: "Toddlers & Parent (9m–3y)", time: "Sat 9:00–9:30 AM", rate: "Learn-to-Swim rates" },
  { id: "masters", name: "Masters Swimming (Members Only)", time: "Mon–Fri 5:00–7:00 AM · Sat 6:00–9:00 AM", rate: "Pool Access Card" },
  { id: "seniors", name: "Seniors Aerobics", time: "Mon 11:00 AM–12:00 PM", rate: "J$1,500 (6-card, M)" },
  { id: "tkd-youth", name: "Tae-Kwon-Do — Youths", time: "Tue & Thu 5:30–6:30 PM · Sat 10:00–11:00 AM", rate: "J$2,500/mo (M)" }
];

const DEFAULT_ROSTER = [
  { id: "s1", name: "Jordayna Thomas", program: "Learn to Swim — Juniors", present: true },
  { id: "s2", name: "Danielia Powell", program: "Learn to Swim — Juniors", present: false },
  { id: "s3", name: "Maverick Holder", program: "Masters Swimming", present: false }
];

const state = JSON.parse(localStorage.getItem("kymca_app_v1") || "null") || {
  user: null,
  enrolledIds: ["jr-swim"],
  roster: DEFAULT_ROSTER,
  notes: [{ time: "Today 8:15 AM", text: "Main pool chlorine & deck check passed." }]
};

const saveState = () => localStorage.setItem("kymca_app_v1", JSON.stringify(state));

function render() {
  const loginView = document.getElementById("login-view");
  const appView = document.getElementById("app-view");
  const rolePill = document.getElementById("role-pill");
  const bottomNav = document.getElementById("bottom-nav");

  if (!state.user) {
    loginView.classList.remove("hidden");
    appView.classList.add("hidden");
    bottomNav.classList.add("hidden");
    rolePill.textContent = "Signed Out";
    return;
  }

  loginView.classList.add("hidden");
  appView.classList.remove("hidden");
  bottomNav.classList.remove("hidden");
  rolePill.textContent = state.user.role === "coach" ? "Coach / Staff" : "Member / Parent";

  const isCoach = state.user.role === "coach";
  document.getElementById("member-panel").classList.toggle("hidden", isCoach);
  document.getElementById("coach-panel").classList.toggle("hidden", !isCoach);

  if (!isCoach) renderMember();
  else renderCoach();
}

function renderMember() {
  document.getElementById("card-member-name").textContent = state.user.name;
  document.getElementById("card-member-tier").textContent = state.user.tier || "Adult Annual (J$7,000/yr)";

  const list = document.getElementById("member-classes");
  list.innerHTML = CLASSES.map((c) => {
    const enrolled = state.enrolledIds.includes(c.id);
    return `
      <div class="card">
        <div class="row-between">
          <div>
            <strong>${c.name}</strong>
            <p class="muted">${c.time} · ${c.rate}</p>
          </div>
          <button class="btn btn-sm ${enrolled ? "btn-checked" : "btn-outline"}" onclick="toggleEnroll('${c.id}')">
            ${enrolled ? "Enrolled ✓" : "Sign Up"}
          </button>
        </div>
      </div>`;
  }).join("");
}

function renderCoach() {
  const rosterEl = document.getElementById("coach-roster");
  rosterEl.innerHTML = state.roster.map((r) => `
    <div class="card row-between">
      <div>
        <strong>${r.name}</strong>
        <p class="muted">${r.program}</p>
      </div>
      <button class="btn btn-sm ${r.present ? "btn-checked" : "btn-outline"}" onclick="toggleAttendance('${r.id}')">
        ${r.present ? "Present ✓" : "Check In"}
      </button>
    </div>
  `).join("");

  const notesEl = document.getElementById("coach-notes");
  notesEl.innerHTML = state.notes.map((n) => `
    <div class="card"><strong>${n.time}</strong><p class="muted">${n.text}</p></div>
  `).join("");
}

window.toggleEnroll = (id) => {
  if (state.enrolledIds.includes(id)) state.enrolledIds = state.enrolledIds.filter((x) => x !== id);
  else state.enrolledIds.push(id);
  saveState();
  renderMember();
};

window.toggleAttendance = (id) => {
  const item = state.roster.find((r) => r.id === id);
  if (item) item.present = !item.present;
  saveState();
  renderCoach();
};

window.switchTab = (tab) => {
  document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
  if (tab === "logout") {
    state.user = null;
    saveState();
    render();
  }
};

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("login-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("login-name").value.trim() || "Shavanie Johnson";
    const role = document.getElementById("login-role").value;
    const tier = document.getElementById("login-tier").value;
    state.user = { name, role, tier };
    saveState();
    render();
  });

  document.getElementById("note-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("note-input");
    const text = input.value.trim();
    if (!text) return;
    state.notes.unshift({ time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), text });
    input.value = "";
    saveState();
    renderCoach();
  });

  render();
});
