(function () {
  "use strict";

  const state = window.AppState;
  const h = window.AppHelpers;
  const UI = window.UI;
  const StorageAPI = window.StorageAPI;

  const ROUTES = ["dashboard", "tasks", "habits", "resources", "settings"];

  function save() {
    StorageAPI.save(state.data);
  }

  function setWeekLogic() {
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    const currentWeekStart = h.getWeekStartSaturday(now);
    const currentWeekStartISO = h.toISODate(currentWeekStart);

    const stored = state.data.settings.weekStartDate;
    if (!stored) {
      state.data.settings.weekStartDate = currentWeekStartISO;
      save();
      return;
    }

    if (stored !== currentWeekStartISO) {
      // أسبوع جديد: صفّر التقدم
      state.data.habits = (state.data.habits || []).map((hb) => {
        return {
          ...hb,
          progress: Array(7).fill(false)
        };
      });
      state.data.settings.weekStartDate = currentWeekStartISO;
      save();
    }
  }

  function loadFromStorage() {
    const loaded = StorageAPI.load();
    if (!loaded) return;

    state.data.tasks = loaded.tasks || [];
    state.data.habits = loaded.habits || [];
    state.data.favorites = loaded.favorites || [];
    state.data.settings = loaded.settings || state.data.settings;
  }

  function normalizeData() {
    // Tasks
    state.data.tasks = (state.data.tasks || []).map((t) => {
      return {
        id: String(t.id || h.uid("task")),
        title: String(t.title || "").trim(),
        description: String(t.description || ""),
        dueDate: String(t.dueDate || ""),
        priority: t.priority === "high" || t.priority === "low" ? t.priority : "medium",
        category: String(t.category || ""),
        completed: !!t.completed
      };
    });

    // Habits
    state.data.habits = (state.data.habits || []).map((hb) => {
      const goal = h.clamp(hb.goal, 1, 7);
      const progress = Array.isArray(hb.progress) ? hb.progress.slice(0, 7) : [];
      while (progress.length < 7) progress.push(false);
      return {
        id: String(hb.id || h.uid("habit")),
        name: String(hb.name || "").trim(),
        goal,
        progress: progress.map(Boolean)
      };
    });

    // Favorites
    state.data.favorites = Array.isArray(state.data.favorites) ? state.data.favorites : [];
    state.data.favorites = state.data.favorites.map(String);

    // Settings
    state.data.settings = state.data.settings || {};
    const theme = state.data.settings.theme === "dark" ? "dark" : "light";
    state.data.settings.theme = theme;
    state.data.settings.weekStartDate = typeof state.data.settings.weekStartDate === "string"
      ? state.data.settings.weekStartDate
      : null;
  }

  function getRouteFromHash() {
    const raw = String(location.hash || "").replace("#", "").trim();
    if (!raw) return "dashboard";
    if (ROUTES.includes(raw)) return raw;
    return "dashboard";
  }

  function goTo(route) {
    const r = ROUTES.includes(route) ? route : "dashboard";
    location.hash = "#" + r;
  }

  function validateTaskPayload(title, dueDate) {
    const errors = {};
    const t = String(title || "").trim();
    if (!t) errors.title = "العنوان إجباري.";
    const d = String(dueDate || "").trim();
    if (!d) errors.dueDate = "تاريخ الاستحقاق إجباري.";
    return errors;
  }

  function addTask(task) {
    state.data.tasks.unshift(task);
    save();
    UI.renderTasks();
    UI.renderDashboard();
  }

  function updateTask(id, patch) {
    const idx = state.data.tasks.findIndex((t) => t.id === id);
    if (idx === -1) return;
    state.data.tasks[idx] = { ...state.data.tasks[idx], ...patch };
    save();
    UI.renderTasks();
    UI.renderDashboard();
  }

  function deleteTask(id) {
    state.data.tasks = state.data.tasks.filter((t) => t.id !== id);
    save();
    UI.renderTasks();
    UI.renderDashboard();
  }

  function startEditTask(id) {
    const task = state.data.tasks.find((t) => t.id === id);
    if (!task) return;
    state.editingTaskId = id;
    UI.setTaskFormMode(true);
    UI.fillTaskForm(task);
    UI.clearTaskFormErrors();
  }

  function stopEditTask() {
    state.editingTaskId = null;
    UI.setTaskFormMode(false);
    UI.clearTaskForm();
  }

  function handleTaskFormSubmit(e) {
    e.preventDefault();

    const title = UI ? document.getElementById("task-title").value : "";
    const dueDate = document.getElementById("task-due").value;

    const errors = validateTaskPayload(title, dueDate);
    if (errors.title || errors.dueDate) {
      UI.setTaskFormErrors(errors);
      return;
    }

    const payload = {
      title: String(title).trim(),
      description: document.getElementById("task-desc").value || "",
      dueDate: String(dueDate).trim(),
      priority: document.getElementById("task-priority").value || "medium",
      category: document.getElementById("task-category").value || "",
      completed: false
    };

    if (state.editingTaskId) {
      updateTask(state.editingTaskId, payload);
      stopEditTask();
      return;
    }

    addTask({ id: h.uid("task"), ...payload });
    UI.clearTaskForm();
  }

  function handleTaskListClick(e) {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;

    const action = btn.dataset.action;
    const id = btn.dataset.id;
    if (!id) return;

    if (action === "toggle") {
      const t = state.data.tasks.find((x) => x.id === id);
      if (!t) return;
      updateTask(id, { completed: !t.completed });
      return;
    }

    if (action === "edit") {
      startEditTask(id);
      return;
    }

    if (action === "delete") {
      const ok = window.confirm("هل تريد حذف المهمة؟");
      if (!ok) return;
      if (state.editingTaskId === id) stopEditTask();
      deleteTask(id);
    }
  }

  function handleTasksControlsChange() {
    state.ui.tasksFilterStatus = document.getElementById("tasks-filter-status").value;
    state.ui.tasksFilterCategory = document.getElementById("tasks-filter-category").value;
    state.ui.tasksSortBy = document.getElementById("tasks-sort").value;
    UI.renderTasks();
  }

  function handleDashQuickSubmit(e) {
    e.preventDefault();

    const title = document.getElementById("dash-title").value;
    const dueDate = document.getElementById("dash-due").value;

    const errors = validateTaskPayload(title, dueDate);
    if (errors.title || errors.dueDate) {
      UI.setDashQuickErrors(errors);
      return;
    }

    const payload = {
      id: h.uid("task"),
      title: String(title).trim(),
      description: "",
      dueDate: String(dueDate).trim(),
      priority: "medium",
      category: "General",
      completed: false
    };

    addTask(payload);
    document.getElementById("dash-quick-form").reset();
    UI.clearDashQuickErrors();
    goTo("tasks");
  }

  function validateHabitPayload(name, goal) {
    const errors = {};
    const n = String(name || "").trim();
    if (!n) errors.name = "اسم العادة إجباري.";
    const g = Number(goal);
    if (!Number.isFinite(g)) errors.goal = "الهدف يجب أن يكون رقمًا.";
    else if (g < 1 || g > 7) errors.goal = "الهدف بين 1 و 7.";
    return errors;
  }

  function addHabit(habit) {
    state.data.habits.unshift(habit);
    save();
    UI.renderHabits();
    UI.renderDashboard();
  }

  function deleteHabit(id) {
    state.data.habits = state.data.habits.filter((hb) => hb.id !== id);
    save();
    UI.renderHabits();
    UI.renderDashboard();
  }

  function toggleHabitDay(habitId, dayIndex) {
    const hb = state.data.habits.find((x) => x.id === habitId);
    if (!hb) return;
    const idx = Number(dayIndex);
    if (!Number.isInteger(idx) || idx < 0 || idx > 6) return;

    hb.progress = Array.isArray(hb.progress) ? hb.progress : Array(7).fill(false);
    hb.progress[idx] = !hb.progress[idx];

    save();
    UI.renderHabits();
    UI.renderDashboard();
  }

  function handleHabitFormSubmit(e) {
    e.preventDefault();

    const name = document.getElementById("habit-name").value;
    const goal = document.getElementById("habit-goal").value;

    const errors = validateHabitPayload(name, goal);
    if (errors.name || errors.goal) {
      UI.setHabitFormErrors(errors);
      return;
    }

    const habit = {
      id: h.uid("habit"),
      name: String(name).trim(),
      goal: h.clamp(goal, 1, 7),
      progress: Array(7).fill(false)
    };

    addHabit(habit);
    document.getElementById("habit-form").reset();
    UI.clearHabitFormErrors();
  }

  function handleHabitsListClick(e) {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;

    const action = btn.dataset.action;
    const id = btn.dataset.id;

    if (action === "toggleDay") {
      const day = btn.dataset.day;
      toggleHabitDay(id, day);
      return;
    }

    if (action === "deleteHabit") {
      const ok = window.confirm("هل تريد حذف العادة؟");
      if (!ok) return;
      deleteHabit(id);
    }
  }

  function setTheme(theme) {
    const t = theme === "dark" ? "dark" : "light";
    state.data.settings.theme = t;
    UI.applyTheme(t);
    save();
  }

  function toggleTheme() {
    const next = state.data.settings.theme === "dark" ? "light" : "dark";
    setTheme(next);
  }

  function resetData() {
    const ok = window.confirm("هل تريد مسح جميع البيانات؟");
    if (!ok) return;

    StorageAPI.clear();

    state.data.tasks = [];
    state.data.habits = [];
    state.data.favorites = [];
    state.data.settings.theme = "light";
    state.data.settings.weekStartDate = null;

    state.editingTaskId = null;
    state.ui.tasksFilterStatus = "all";
    state.ui.tasksFilterCategory = "all";
    state.ui.tasksSortBy = "dueDate";

    state.resources.search = "";
    state.resources.category = "all";

    setWeekLogic();
    UI.applyTheme("light");
    UI.setTaskFormMode(false);
    UI.clearTaskForm();

    UI.renderTasks();
    UI.renderHabits();
    UI.renderDashboard();
    UI.renderResources();

    goTo("dashboard");
  }

  function loadResources() {
    state.resources.status = "loading";
    state.resources.error = "";
    UI.renderResources();

    fetch("./resources.json", { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then((data) => {
        state.data.resources = Array.isArray(data) ? data : [];
        state.resources.status = "ready";
        UI.updateResourcesCategoryOptions();
        UI.renderResources();
      })
      .catch(() => {
        state.resources.status = "error";
        state.resources.error = "لم يتم تحميل resources.json. شغّل المشروع عبر سيرفر محلي.";
        UI.renderResources();
      });
  }

  function handleResourcesControls() {
    state.resources.search = document.getElementById("res-search").value || "";
    state.resources.category = document.getElementById("res-category").value || "all";
    UI.renderResources();
  }

  function handleResourcesListClick(e) {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;

    const action = btn.dataset.action;
    const id = btn.dataset.id;
    if (!id) return;

    if (action === "toggleFav") {
      const fav = state.data.favorites || [];
      const idx = fav.indexOf(id);
      if (idx >= 0) fav.splice(idx, 1);
      else fav.push(id);
      state.data.favorites = fav;
      save();
      UI.renderResources();
    }
  }

  function handleNavClick(e) {
    const a = e.target.closest("a[data-route]");
    if (!a) return;
    e.preventDefault();
    const route = a.dataset.route;
    goTo(route);
  }

  function handleHashChange() {
    const route = getRouteFromHash();
    UI.showSection(route);

    // تحديث بسيط عند التنقل
    if (route === "dashboard") UI.renderDashboard();
    if (route === "tasks") UI.renderTasks();
    if (route === "habits") UI.renderHabits();
    if (route === "resources") UI.renderResources();
  }

  function bindEvents() {
    // Nav
    document.getElementById("main-nav").addEventListener("click", handleNavClick);
    document.querySelector(".brand").addEventListener("click", handleNavClick);

    document.getElementById("hamburgerBtn").addEventListener("click", () => UI.toggleMobileNav());
    window.addEventListener("hashchange", handleHashChange);

    // Dashboard quick add
    document.getElementById("dash-quick-form").addEventListener("submit", handleDashQuickSubmit);
    document.getElementById("dash-quick-form").addEventListener("reset", () => UI.clearDashQuickErrors());

    // Tasks
    document.getElementById("task-form").addEventListener("submit", handleTaskFormSubmit);
    document.getElementById("task-cancel-edit").addEventListener("click", stopEditTask);
    document.getElementById("tasks-list").addEventListener("click", handleTaskListClick);

    document.getElementById("tasks-filter-status").addEventListener("change", handleTasksControlsChange);
    document.getElementById("tasks-filter-category").addEventListener("change", handleTasksControlsChange);
    document.getElementById("tasks-sort").addEventListener("change", handleTasksControlsChange);

    // Habits
    document.getElementById("habit-form").addEventListener("submit", handleHabitFormSubmit);
    document.getElementById("habit-form").addEventListener("reset", () => UI.clearHabitFormErrors());
    document.getElementById("habits-list").addEventListener("click", handleHabitsListClick);

    // Resources
    document.getElementById("res-search").addEventListener("input", handleResourcesControls);
    document.getElementById("res-category").addEventListener("change", handleResourcesControls);
    document.getElementById("res-list").addEventListener("click", handleResourcesListClick);

    // Settings
    document.getElementById("theme-toggle").addEventListener("click", toggleTheme);
    document.getElementById("reset-data").addEventListener("click", resetData);
  }

  function init() {
    UI.init();

    loadFromStorage();
    normalizeData();
    setWeekLogic();

    UI.applyTheme(state.data.settings.theme);

    // Initial renders
    UI.setTaskFormMode(false);
    UI.renderTasks();
    UI.renderHabits();
    UI.renderDashboard();

    // Resources fetch
    loadResources();

    bindEvents();

    // Initial route
    handleHashChange();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
