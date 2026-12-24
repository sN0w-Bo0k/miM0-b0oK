/* mimo: localStorageへの保存・読み込み */
(function () {
  const STORAGE_KEY = "mimo-prototype-v1";
  const initialData = {
    points: 0,
    stickers: [],
    challenges: [
      { id: "sample-1", name: "本を5ページ読む", points: 1, completed: false },
      { id: "sample-2", name: "机の上を片付ける", points: 2, completed: false },
      { id: "sample-3", name: "お弁当を作る", points: 3, completed: false }
    ]
  };

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function load() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return clone(initialData);
      const parsed = JSON.parse(saved);
      if (!parsed || !Array.isArray(parsed.challenges) || typeof parsed.points !== "number") {
        return clone(initialData);
      }
      return {
        points: parsed.points,
        stickers: Array.isArray(parsed.stickers) ? parsed.stickers : [],
        challenges: parsed.challenges
      };
    } catch (error) {
      console.warn("mimoの保存データを読み込めませんでした。", error);
      return clone(initialData);
    }
  }

  function save(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (error) {
      console.warn("mimoのデータを保存できませんでした。", error);
      return false;
    }
  }

  function reset() {
    localStorage.removeItem(STORAGE_KEY);
    return clone(initialData);
  }

  window.MimoStorage = { load, save, reset };
})();
