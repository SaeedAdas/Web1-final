(function () {
  "use strict";

  const KEY = "studybuddy_spa_v1";

  function safeParse(jsonStr) {
    try {
      return JSON.parse(jsonStr);
    } catch (e) {
      return null;
    }
  }

  function isPlainObject(v) {
    return v && typeof v === "object" && !Array.isArray(v);
  }

  function normalizeLoadedData(raw) {
    if (!isPlainObject(raw)) return null;

    const tasks = Array.isArray(raw.tasks) ? raw.tasks : [];
    const habits = Array.isArray(raw.habits) ? raw.habits : [];
    const favorites = Array.isArray(raw.favorites) ? raw.favorites : [];
    const settings = isPlainObject(raw.settings) ? raw.settings : {};

    return {
      tasks,
      habits,
      favorites,
      settings: {
        theme: typeof settings.theme === "string" ? settings.theme : "light",
        weekStartDate: typeof settings.weekStartDate === "string" ? settings.weekStartDate : null
      }
    };
  }

  function load() {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = safeParse(raw);
    return normalizeLoadedData(parsed);
  }

  function save(data) {
    if (!data) return;
    localStorage.setItem(KEY, JSON.stringify(data));
  }

  function clear() {
    localStorage.removeItem(KEY);
  }

  window.StorageAPI = { KEY, load, save, clear };
})();
