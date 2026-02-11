(function () {
  "use strict";

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  const DEFAULT_DATA = {
    tasks: [],
    habits: [],
    favorites: [],
    settings: {
      theme: "light",
      weekStartDate: null
    }
  };

  const DAY_LABELS = ["السبت", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"];
  const DAY_SHORT = ["س", "ح", "ن", "ث", "ر", "خ", "ج"];

  function uid(prefix) {
    const p = prefix || "id";
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return p + "_" + window.crypto.randomUUID();
    }
    const rnd = Math.random().toString(16).slice(2);
    const ts = Date.now().toString(16);
    return p + "_" + ts + "_" + rnd;
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function toISODate(dateObj) {
    const y = dateObj.getFullYear();
    const m = pad2(dateObj.getMonth() + 1);
    const d = pad2(dateObj.getDate());
    return `${y}-${m}-${d}`;
  }

  function parseISODate(iso) {
    if (!iso || typeof iso !== "string") return null;
    const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return null;
    const y = Number(m[1]);
    const mo = Number(m[2]) - 1;
    const d = Number(m[3]);
    const dt = new Date(y, mo, d);
    dt.setHours(0, 0, 0, 0);
    return dt;
  }

  function clamp(num, min, max) {
    const n = Number(num);
    if (Number.isNaN(n)) return min;
    return Math.min(max, Math.max(min, n));
  }

  function normalizeText(str) {
    return String(str || "").trim().toLowerCase();
  }

  function addDays(dateObj, days) {
    const d = new Date(dateObj);
    d.setDate(d.getDate() + days);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  function diffDays(a, b) {
    const ms = 24 * 60 * 60 * 1000;
    const da = new Date(a); da.setHours(0, 0, 0, 0);
    const db = new Date(b); db.setHours(0, 0, 0, 0);
    return Math.round((da.getTime() - db.getTime()) / ms);
  }

  function getWeekStartSaturday(dateObj) {
    const d = new Date(dateObj);
    d.setHours(0, 0, 0, 0);
    const day = d.getDay(); // 0 Sun ... 6 Sat
    const diff = (day - 6 + 7) % 7;
    d.setDate(d.getDate() - diff);
    return d;
  }

  function getDayIndexFromWeekStart(dateObj, weekStartISO) {
    const ws = parseISODate(weekStartISO);
    if (!ws) return null;
    const idx = diffDays(dateObj, ws);
    if (idx < 0 || idx > 6) return null;
    return idx;
  }

  window.AppState = {
    data: deepClone(DEFAULT_DATA),
    defaults: deepClone(DEFAULT_DATA),
    editingTaskId: null,
    ui: {
      tasksFilterStatus: "all",
      tasksFilterCategory: "all",
      tasksSortBy: "dueDate"
    },
    resources: {
      status: "idle",
      error: "",
      search: "",
      category: "all"
    }
  };

  window.AppHelpers = {
    uid,
    toISODate,
    parseISODate,
    clamp,
    normalizeText,
    addDays,
    diffDays,
    getWeekStartSaturday,
    getDayIndexFromWeekStart,
    DAY_LABELS,
    DAY_SHORT
  };
})();
