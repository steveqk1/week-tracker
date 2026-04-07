const STORAGE_KEY = "week-tracker-v1";
const WEEK_COUNT = 10;

/** @typedef {{ done: boolean, notes: string }} WeekState */

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.weeks)) {
      return defaultState();
    }
    const weeks = [];
    for (let i = 0; i < WEEK_COUNT; i++) {
      const w = parsed.weeks[i];
      weeks.push({
        done: Boolean(w && w.done),
        notes: typeof w?.notes === "string" ? w.notes : "",
      });
    }
    return { weeks };
  } catch {
    return defaultState();
  }
}

function defaultState() {
  return {
    weeks: Array.from({ length: WEEK_COUNT }, () => ({ done: false, notes: "" })),
  };
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function updateProgress(state) {
  const doneCount = state.weeks.filter((w) => w.done).length;
  const pct = (doneCount / WEEK_COUNT) * 100;
  const fraction = document.getElementById("progressFraction");
  const fill = document.getElementById("progressFill");
  const bar = document.getElementById("progressBar");
  if (fraction) fraction.textContent = `${doneCount} / ${WEEK_COUNT}`;
  if (fill) fill.style.width = `${pct}%`;
  if (bar) {
    bar.setAttribute("aria-valuenow", String(doneCount));
    bar.setAttribute("aria-valuetext", `${doneCount} of ${WEEK_COUNT} weeks complete`);
  }
}

function render(state) {
  const list = document.getElementById("weekList");
  if (!list) return;

  list.innerHTML = "";
  state.weeks.forEach((week, index) => {
    const n = index + 1;
    const card = document.createElement("article");
    card.className = `week-card${week.done ? " done" : ""}`;
    card.dataset.week = String(n);

    const row = document.createElement("div");
    row.className = "week-row";

    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.className = "week-check";
    cb.checked = week.done;
    cb.id = `week-${n}-done`;
    cb.setAttribute("aria-labelledby", `week-${n}-title`);

    const titleWrap = document.createElement("div");
    titleWrap.className = "week-title-wrap";
    const title = document.createElement("h2");
    title.className = "week-title";
    title.id = `week-${n}-title`;
    title.textContent = `Week ${n}`;
    titleWrap.appendChild(title);

    row.appendChild(cb);
    row.appendChild(titleWrap);
    card.appendChild(row);

    const notesLabel = document.createElement("label");
    notesLabel.className = "notes-label";
    notesLabel.htmlFor = `week-${n}-notes`;
    notesLabel.textContent = "Notes";

    const ta = document.createElement("textarea");
    ta.className = "notes-input";
    ta.id = `week-${n}-notes`;
    ta.placeholder = "Goals, wins, blockers…";
    ta.value = week.notes;
    ta.rows = 3;

    cb.addEventListener("change", () => {
      state.weeks[index].done = cb.checked;
      card.classList.toggle("done", cb.checked);
      saveState(state);
      updateProgress(state);
    });

    let notesTimer;
    ta.addEventListener("input", () => {
      state.weeks[index].notes = ta.value;
      clearTimeout(notesTimer);
      notesTimer = setTimeout(() => saveState(state), 300);
    });

    card.appendChild(notesLabel);
    card.appendChild(ta);
    list.appendChild(card);
  });

  updateProgress(state);
}

function init() {
  const state = loadState();
  render(state);

  document.getElementById("resetBtn")?.addEventListener("click", () => {
    if (!confirm("Clear all checkboxes and notes for weeks 1–10?")) return;
    const fresh = defaultState();
    saveState(fresh);
    render(fresh);
  });
}

init();
