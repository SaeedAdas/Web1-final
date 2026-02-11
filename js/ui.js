(function () {
  "use strict";

  const state = window.AppState;
  const h = window.AppHelpers;

  const dom = {};

  function qs(sel, root) {
    return (root || document).querySelector(sel);
  }

  function qsa(sel, root) {
    return Array.from((root || document).querySelectorAll(sel));
  }

  function escapeHTML(str) {
    return String(str || "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function todayDate() {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }

  function isSameOrBefore(a, b) {
    return a.getTime() <= b.getTime();
  }

  function isSameOrAfter(a, b) {
    return a.getTime() >= b.getTime();
  }

  function parseDue(iso) {
    const d = h.parseISODate(iso);
    if (!d) return null;
    return d;
  }

  function getPriorityBadgeClass(priority) {
    if (priority === "high") return "badge badge--high";
    if (priority === "medium") return "badge badge--medium";
    return "badge badge--low";
  }

  function getPriorityLabel(priority) {
    if (priority === "high") return "عالية";
    if (priority === "medium") return "متوسطة";
    return "منخفضة";
  }

  function normalizeCategory(cat) {
    const c = String(cat || "").trim();
    return c ? c : "بدون";
  }

  function init() {
    dom.body = document.body;

    dom.nav = document.getElementById("main-nav");
    dom.navLinks = qsa(".nav-link");
    dom.hamburgerBtn = document.getElementById("hamburgerBtn");

    dom.sections = qsa("[data-section]");
    dom.brandLink = qs(".brand");

    // Dashboard
    dom.dashSummary = document.getElementById("dash-summary");
    dom.dashTodayList = document.getElementById("dash-today-list");
    dom.dashProgressBar = document.getElementById("dash-progress-bar");
    dom.dashProgressText = document.getElementById("dash-progress-text");

    dom.dashQuickForm = document.getElementById("dash-quick-form");
    dom.dashTitle = document.getElementById("dash-title");
    dom.dashDue = document.getElementById("dash-due");
    dom.fieldDashTitle = document.getElementById("field-dash-title");
    dom.fieldDashDue = document.getElementById("field-dash-due");
    dom.errDashTitle = document.getElementById("err-dash-title");
    dom.errDashDue = document.getElementById("err-dash-due");

    // Tasks
    dom.taskFormTitle = document.getElementById("tasks-form-title");
    dom.taskForm = document.getElementById("task-form");
    dom.taskTitle = document.getElementById("task-title");
    dom.taskDesc = document.getElementById("task-desc");
    dom.taskDue = document.getElementById("task-due");
    dom.taskPriority = document.getElementById("task-priority");
    dom.taskCategory = document.getElementById("task-category");
    dom.taskSubmitBtn = document.getElementById("task-submit-btn");
    dom.taskCancelEditBtn = document.getElementById("task-cancel-edit");

    dom.fieldTaskTitle = document.getElementById("field-task-title");
    dom.fieldTaskDue = document.getElementById("field-task-due");
    dom.errTaskTitle = document.getElementById("err-task-title");
    dom.errTaskDue = document.getElementById("err-task-due");

    dom.tasksFilterStatus = document.getElementById("tasks-filter-status");
    dom.tasksFilterCategory = document.getElementById("tasks-filter-category");
    dom.tasksSort = document.getElementById("tasks-sort");
    dom.tasksCount = document.getElementById("tasks-count");
    dom.tasksList = document.getElementById("tasks-list");

    // Habits
    dom.habitForm = document.getElementById("habit-form");
    dom.habitName = document.getElementById("habit-name");
    dom.habitGoal = document.getElementById("habit-goal");
    dom.fieldHabitName = document.getElementById("field-habit-name");
    dom.fieldHabitGoal = document.getElementById("field-habit-goal");
    dom.errHabitName = document.getElementById("err-habit-name");
    dom.errHabitGoal = document.getElementById("err-habit-goal");
    dom.habitsSummary = document.getElementById("habits-summary");
    dom.habitsWeek = document.getElementById("habits-week");
    dom.habitsList = document.getElementById("habits-list");

    // Resources
    dom.resSearch = document.getElementById("res-search");
    dom.resCategory = document.getElementById("res-category");
    dom.resStatus = document.getElementById("res-status");
    dom.resList = document.getElementById("res-list");

    // Settings
    dom.themeToggle = document.getElementById("theme-toggle");
    dom.resetDataBtn = document.getElementById("reset-data");
  }

  function applyTheme(theme) {
    const t = theme === "dark" ? "dark" : "light";
    dom.body.classList.toggle("dark", t === "dark");
    if (dom.themeToggle) {
      dom.themeToggle.textContent = t === "dark" ? "تفعيل Light" : "تفعيل Dark";
    }
  }

  function setNavActive(route) {
    dom.navLinks.forEach((a) => {
      const isActive = a.dataset.route === route;
      a.classList.toggle("is-active", isActive);
    });
  }

  function closeMobileNav() {
    if (!dom.nav) return;
    dom.nav.classList.remove("is-open");
    if (dom.hamburgerBtn) dom.hamburgerBtn.setAttribute("aria-expanded", "false");
  }

  function toggleMobileNav() {
    if (!dom.nav) return;
    const open = dom.nav.classList.toggle("is-open");
    if (dom.hamburgerBtn) dom.hamburgerBtn.setAttribute("aria-expanded", open ? "true" : "false");
  }

  function showSection(route) {
    const targetId = route || "dashboard";
    dom.sections.forEach((sec) => {
      sec.hidden = sec.id !== targetId;
    });
    setNavActive(targetId);
    closeMobileNav();
  }

  function setResourcesStatus(message, type) {
    if (!dom.resStatus) return;
    if (!message) {
      dom.resStatus.hidden = true;
      dom.resStatus.classList.remove("is-error");
      dom.resStatus.textContent = "";
      return;
    }
    dom.resStatus.hidden = false;
    dom.resStatus.classList.toggle("is-error", type === "error");
    dom.resStatus.textContent = message;
  }

  function renderDashboard() {
    const tasks = state.data.tasks;
    const habits = state.data.habits;

    const now = todayDate();
    const soonEnd = h.addDays(now, 7);
    const todayEnd = h.addDays(now, 2);

    const soonDue = tasks.filter((t) => {
      if (t.completed) return false;
      const due = parseDue(t.dueDate);
      if (!due) return false;
      return isSameOrAfter(due, now) && isSameOrBefore(due, soonEnd);
    }).length;

    const completedCount = tasks.filter((t) => !!t.completed).length;

    const total = tasks.length;
    const percent = total ? Math.round((completedCount / total) * 100) : 0;

    // Habit streak داخل الأسبوع الحالي
    const weekStartISO = state.data.settings.weekStartDate;
    const todayIdx = h.getDayIndexFromWeekStart(now, weekStartISO);
    let streak = 0;
    if (todayIdx !== null && habits.length) {
      const totals = Array.from({ length: 7 }, () => 0);
      habits.forEach((hb) => {
        const prog = Array.isArray(hb.progress) ? hb.progress : [];
        for (let i = 0; i < 7; i += 1) {
          if (prog[i]) totals[i] += 1;
        }
      });
      for (let i = todayIdx; i >= 0; i -= 1) {
        if (totals[i] > 0) streak += 1;
        else break;
      }
    }

    const summaryHTML = `
      <div class="card">
        <div class="stat">
          <div>
            <small>Soon due tasks</small>
            <strong>${soonDue}</strong>
          </div>
          <span class="badge">خلال 7 أيام</span>
        </div>
      </div>

      <div class="card">
        <div class="stat">
          <div>
            <small>Completed tasks</small>
            <strong>${completedCount}</strong>
          </div>
          <span class="badge">${total ? `${completedCount}/${total}` : "0"}</span>
        </div>
      </div>

      <div class="card">
        <div class="stat">
          <div>
            <small>Habit streak</small>
            <strong>${streak}</strong>
          </div>
          <span class="badge">أيام متتالية</span>
        </div>
      </div>
    `;

    dom.dashSummary.innerHTML = summaryHTML;

    dom.dashProgressBar.style.width = percent + "%";
    dom.dashProgressText.textContent = total ? `إنجاز ${percent}% (${completedCount}/${total})` : "أضف مهامًا لتظهر النسبة هنا.";

    const todayTasks = tasks
      .filter((t) => {
        if (t.completed) return false;
        const due = parseDue(t.dueDate);
        if (!due) return false;
        return isSameOrAfter(due, now) && isSameOrBefore(due, todayEnd);
      })
      .sort((a, b) => String(a.dueDate).localeCompare(String(b.dueDate)));

    if (!todayTasks.length) {
      dom.dashTodayList.innerHTML = `<li class="item"><p style="margin:0;color:var(--muted);">لا توجد مهام قريبة.</p></li>`;
      return;
    }

    dom.dashTodayList.innerHTML = todayTasks.slice(0, 6).map((t) => {
      const title = escapeHTML(t.title);
      const due = escapeHTML(t.dueDate || "");
      const pr = getPriorityLabel(t.priority);
      const prClass = getPriorityBadgeClass(t.priority);
      return `
        <li class="item">
          <div class="item-head">
            <div>
              <h4 class="item-title">${title}</h4>
              <div class="item-meta">
                <span class="${prClass}">${pr}</span>
                <span class="badge">${due}</span>
              </div>
            </div>
          </div>
        </li>
      `;
    }).join("");
  }

  function renderTaskCategoryOptions() {
    const tasks = state.data.tasks;
    const cats = Array.from(
      new Set(tasks.map((t) => String(t.category || "").trim()).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b, "ar"));

    const selected = state.ui.tasksFilterCategory || "all";
    const exists = selected === "all" || cats.includes(selected);
    const finalSelected = exists ? selected : "all";
    state.ui.tasksFilterCategory = finalSelected;

    const options = [`<option value="all">All</option>`].concat(
      cats.map((c) => `<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`)
    );

    dom.tasksFilterCategory.innerHTML = options.join("");
    dom.tasksFilterCategory.value = finalSelected;
  }

  function getFilteredSortedTasks() {
    const tasks = state.data.tasks.slice();

    const status = state.ui.tasksFilterStatus || "all";
    const cat = state.ui.tasksFilterCategory || "all";
    const sortBy = state.ui.tasksSortBy || "dueDate";

    let filtered = tasks;

    if (status === "active") filtered = filtered.filter((t) => !t.completed);
    if (status === "completed") filtered = filtered.filter((t) => !!t.completed);

    if (cat !== "all") filtered = filtered.filter((t) => String(t.category || "").trim() === cat);

    if (sortBy === "priority") {
      const map = { high: 3, medium: 2, low: 1 };
      filtered.sort((a, b) => (map[b.priority] || 0) - (map[a.priority] || 0));
    } else {
      filtered.sort((a, b) => String(a.dueDate || "").localeCompare(String(b.dueDate || "")));
    }

    return { filtered, total: tasks.length };
  }

  function renderTasks() {
    renderTaskCategoryOptions();

    dom.tasksFilterStatus.value = state.ui.tasksFilterStatus;
    dom.tasksSort.value = state.ui.tasksSortBy;

    const { filtered, total } = getFilteredSortedTasks();
    dom.tasksCount.textContent = `عرض ${filtered.length} من ${total}`;

    if (!filtered.length) {
      dom.tasksList.innerHTML = `<li class="item"><p style="margin:0;color:var(--muted);">لا توجد مهام مطابقة.</p></li>`;
      return;
    }

    dom.tasksList.innerHTML = filtered.map((t) => {
      const title = escapeHTML(t.title);
      const desc = escapeHTML(t.description || "");
      const due = escapeHTML(t.dueDate || "");
      const cat = escapeHTML(normalizeCategory(t.category));
      const prClass = getPriorityBadgeClass(t.priority);
      const pr = escapeHTML(getPriorityLabel(t.priority));
      const completed = !!t.completed;

      return `
        <li class="item ${completed ? "is-completed" : ""}" data-task-id="${escapeHTML(t.id)}">
          <div class="item-head">
            <div>
              <h3 class="item-title">${title}</h3>
              <div class="item-meta">
                <span class="${prClass}">${pr}</span>
                <span class="badge">${cat}</span>
                <span class="badge">${due}</span>
              </div>
            </div>
          </div>

          ${desc ? `<p class="item-desc">${desc}</p>` : ""}

          <div class="actions">
            <button class="small-btn" type="button" data-action="toggle" data-id="${escapeHTML(t.id)}">${completed ? "Uncomplete" : "Complete"}</button>
            <button class="small-btn" type="button" data-action="edit" data-id="${escapeHTML(t.id)}">Edit</button>
            <button class="small-btn" type="button" data-action="delete" data-id="${escapeHTML(t.id)}">Delete</button>
          </div>
        </li>
      `;
    }).join("");
  }

  function setTaskFormMode(isEditing) {
    if (isEditing) {
      dom.taskFormTitle.textContent = "تعديل Task";
      dom.taskSubmitBtn.textContent = "Save";
      dom.taskCancelEditBtn.hidden = false;
      return;
    }
    dom.taskFormTitle.textContent = "إضافة Task";
    dom.taskSubmitBtn.textContent = "إضافة";
    dom.taskCancelEditBtn.hidden = true;
  }

  function fillTaskForm(task) {
    dom.taskTitle.value = task.title || "";
    dom.taskDesc.value = task.description || "";
    dom.taskDue.value = task.dueDate || "";
    dom.taskPriority.value = task.priority || "medium";
    dom.taskCategory.value = task.category || "";
  }

  function clearTaskForm() {
    dom.taskForm.reset();
    dom.taskPriority.value = "medium";
    clearTaskFormErrors();
  }

  function clearTaskFormErrors() {
    dom.fieldTaskTitle.classList.remove("is-error");
    dom.fieldTaskDue.classList.remove("is-error");
    dom.errTaskTitle.textContent = "";
    dom.errTaskDue.textContent = "";
  }

  function setTaskFormErrors(errors) {
    clearTaskFormErrors();
    if (!errors) return;

    if (errors.title) {
      dom.fieldTaskTitle.classList.add("is-error");
      dom.errTaskTitle.textContent = errors.title;
    }
    if (errors.dueDate) {
      dom.fieldTaskDue.classList.add("is-error");
      dom.errTaskDue.textContent = errors.dueDate;
    }
  }

  function clearDashQuickErrors() {
    dom.fieldDashTitle.classList.remove("is-error");
    dom.fieldDashDue.classList.remove("is-error");
    dom.errDashTitle.textContent = "";
    dom.errDashDue.textContent = "";
  }

  function setDashQuickErrors(errors) {
    clearDashQuickErrors();
    if (!errors) return;

    if (errors.title) {
      dom.fieldDashTitle.classList.add("is-error");
      dom.errDashTitle.textContent = errors.title;
    }
    if (errors.dueDate) {
      dom.fieldDashDue.classList.add("is-error");
      dom.errDashDue.textContent = errors.dueDate;
    }
  }

  function clearHabitFormErrors() {
    dom.fieldHabitName.classList.remove("is-error");
    dom.fieldHabitGoal.classList.remove("is-error");
    dom.errHabitName.textContent = "";
    dom.errHabitGoal.textContent = "";
  }

  function setHabitFormErrors(errors) {
    clearHabitFormErrors();
    if (!errors) return;

    if (errors.name) {
      dom.fieldHabitName.classList.add("is-error");
      dom.errHabitName.textContent = errors.name;
    }
    if (errors.goal) {
      dom.fieldHabitGoal.classList.add("is-error");
      dom.errHabitGoal.textContent = errors.goal;
    }
  }

  function renderHabits() {
    const habits = state.data.habits;
    const weekStartISO = state.data.settings.weekStartDate;
    const ws = h.parseISODate(weekStartISO);
    const we = ws ? h.addDays(ws, 6) : null;

    if (ws && we) {
      dom.habitsWeek.textContent = `الأسبوع: ${h.toISODate(ws)} إلى ${h.toISODate(we)}.`;
    } else {
      dom.habitsWeek.textContent = "";
    }

    const achieved = habits.filter((hb) => {
      const prog = Array.isArray(hb.progress) ? hb.progress : Array(7).fill(false);
      const done = prog.filter(Boolean).length;
      return done >= (Number(hb.goal) || 0);
    }).length;

    dom.habitsSummary.textContent = habits.length
      ? `عدد الأهداف المحققة: ${achieved} من ${habits.length}.`
      : "أضف عادات لتظهر الإحصائيات هنا.";

    if (!habits.length) {
      dom.habitsList.innerHTML = `<li class="item"><p style="margin:0;color:var(--muted);">لا توجد عادات.</p></li>`;
      return;
    }

    dom.habitsList.innerHTML = habits.map((hb) => {
      const name = escapeHTML(hb.name);
      const goal = h.clamp(hb.goal, 1, 7);
      const prog = Array.isArray(hb.progress) ? hb.progress : Array(7).fill(false);
      const done = prog.filter(Boolean).length;

      const days = prog.map((val, idx) => {
        const pressed = val ? "true" : "false";
        return `
          <button class="day-btn" type="button"
            data-action="toggleDay"
            data-id="${escapeHTML(hb.id)}"
            data-day="${idx}"
            aria-pressed="${pressed}">
            ${escapeHTML(h.DAY_SHORT[idx])}
          </button>
        `;
      }).join("");

      return `
        <li class="item" data-habit-id="${escapeHTML(hb.id)}">
          <div class="item-head">
            <div>
              <h3 class="item-title">${name}</h3>
              <div class="item-meta">
                <span class="badge">Goal: ${goal}/7</span>
                <span class="badge">${done} / ${goal}</span>
              </div>
            </div>

            <button class="small-btn" type="button" data-action="deleteHabit" data-id="${escapeHTML(hb.id)}">Delete</button>
          </div>

          <div class="day-row" aria-label="أيام الأسبوع من السبت إلى الجمعة">
            ${days}
          </div>
        </li>
      `;
    }).join("");
  }

  function updateResourcesCategoryOptions() {
    const res = state.data.resources || [];
    const cats = Array.from(new Set(res.map((r) => String(r.category || "").trim()).filter(Boolean)))
      .sort((a, b) => a.localeCompare(b, "ar"));

    const selected = state.resources.category || "all";
    const exists = selected === "all" || cats.includes(selected);
    const finalSelected = exists ? selected : "all";
    state.resources.category = finalSelected;

    const options = [`<option value="all">All</option>`].concat(
      cats.map((c) => `<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`)
    );

    dom.resCategory.innerHTML = options.join("");
    dom.resCategory.value = finalSelected;
  }

  function getFilteredResources() {
    const res = state.data.resources || [];
    const search = h.normalizeText(state.resources.search);
    const cat = state.resources.category || "all";

    return res.filter((r) => {
      if (cat !== "all" && String(r.category || "").trim() !== cat) return false;
      if (!search) return true;

      const hay = h.normalizeText((r.title || "") + " " + (r.description || ""));
      return hay.includes(search);
    });
  }

  function renderResources() {
    if (state.resources.status === "loading") {
      setResourcesStatus("جارٍ التحميل...", "info");
      dom.resList.innerHTML = "";
      return;
    }

    if (state.resources.status === "error") {
      setResourcesStatus(state.resources.error || "حدث خطأ في تحميل الموارد.", "error");
      dom.resList.innerHTML = "";
      return;
    }

    setResourcesStatus("", "");

    updateResourcesCategoryOptions();

    const list = getFilteredResources();
    const fav = state.data.favorites || [];

    if (!list.length) {
      dom.resList.innerHTML = `<li class="item"><p style="margin:0;color:var(--muted);">لا توجد موارد مطابقة.</p></li>`;
      return;
    }

    dom.resList.innerHTML = list.map((r) => {
      const id = escapeHTML(r.id);
      const title = escapeHTML(r.title);
      const cat = escapeHTML(r.category);
      const desc = escapeHTML(r.description || "");
      const link = escapeHTML(r.link || "");
      const isFav = fav.includes(r.id);

      return `
        <li class="item" data-res-id="${id}">
          <div class="item-head">
            <div>
              <h3 class="item-title">${title}</h3>
              <div class="item-meta">
                <span class="badge">${cat}</span>
              </div>
            </div>

            <button class="fav-btn ${isFav ? "is-on" : ""}" type="button" data-action="toggleFav" data-id="${id}" aria-label="مفضلة">
              ${isFav ? "★" : "☆"}
            </button>
          </div>

          ${desc ? `<p class="item-desc">${desc}</p>` : ""}

          ${link ? `<a class="resource-link" href="${link}" target="_blank" rel="noopener noreferrer">فتح الرابط</a>` : ""}
        </li>
      `;
    }).join("");
  }

  window.UI = {
    init,
    applyTheme,

    toggleMobileNav,
    closeMobileNav,

    showSection,
    setNavActive,

    renderDashboard,
    renderTasks,
    renderHabits,
    renderResources,
    updateResourcesCategoryOptions,
    setResourcesStatus,

    setTaskFormMode,
    fillTaskForm,
    clearTaskForm,
    setTaskFormErrors,
    clearTaskFormErrors,

    setDashQuickErrors,
    clearDashQuickErrors,

    setHabitFormErrors,
    clearHabitFormErrors,

    getFilteredSortedTasks
  };
})();
