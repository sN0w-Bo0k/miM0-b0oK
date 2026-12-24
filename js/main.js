/* mimo: ホーム画面の動作 */
(() => {
  const messages = [
    "今日は少しだけでも十分。",
    "小さな一歩も、ちゃんと前進。",
    "お休みの日も、大切なあなたの一日。",
    "できたことを、ひとつ見つけてみよう。",
    "自分のペースで、ゆっくりいこう。",
    "完璧じゃなくて大丈夫。"
  ];
  const stickerPool = ["🌷", "🐈", "🍰", "🌼", "☕", "🐻", "🍓", "🌙", "🧸", "🍮", "🪻", "⭐"];
  let state = MimoStorage.load();
  let toastTimer;

  const $ = (id) => document.getElementById(id);
  const challengeList = $("challengeList");
  const addDialog = $("addDialog");
  const celebrationDialog = $("celebrationDialog");

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[char]));
  }

  function todayKey() {
    const now = new Date();
    return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
  }

  function showToast(message) {
    const toast = $("toast");
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  }

  function persist() {
    if (!MimoStorage.save(state)) showToast("保存できませんでした。ブラウザの設定をご確認ください。");
  }

  function render() {
    $("pointTotal").textContent = state.points;
    $("stickerCount").textContent = state.stickers.length;
    $("todayLabel").textContent = new Intl.DateTimeFormat("ja-JP", { month: "long", day: "numeric", weekday: "short" }).format(new Date());
    const recent = state.stickers.slice(-3).reverse();
    $("stickerPreview").textContent = recent.length ? recent.join("　") : "まだシールはありません";
    $("dailyMessage").textContent = messages[Math.floor((new Date(todayKey()).getTime() / 86400000)) % messages.length];

    if (!state.challenges.length) {
      challengeList.innerHTML = '<div class="empty-state">まだチャレンジがありません。<br>小さな目標をひとつ登録してみましょう。</div>';
      return;
    }

    challengeList.innerHTML = state.challenges.map((item) => `
      <article class="challenge-item ${item.completed ? "completed" : ""}" data-id="${escapeHTML(item.id)}">
        <button class="complete-button" type="button" data-action="complete" aria-label="${item.completed ? "達成済み" : "達成する"}" ${item.completed ? "disabled" : ""}>${item.completed ? "✓" : ""}</button>
        <div class="challenge-info">
          <div class="challenge-name">${escapeHTML(item.name)}</div>
          <div class="challenge-meta">${item.completed ? "今日のチャレンジ達成！" : "できるときに、できる分だけ"}</div>
        </div>
        <span class="points-pill">+${item.points} pt</span>
        <button class="delete-button" type="button" data-action="delete" aria-label="チャレンジを削除">×</button>
      </article>
    `).join("");
  }

  function completeChallenge(id) {
    const item = state.challenges.find((challenge) => challenge.id === id);
    if (!item || item.completed) return;
    item.completed = true;
    state.points += Number(item.points);
    const sticker = stickerPool[Math.floor(Math.random() * stickerPool.length)];
    state.stickers.push(sticker);
    persist();
    render();
    $("celebrationText").textContent = `「${item.name}」を達成しました。${item.points}ポイント獲得！`;
    $("earnedSticker").textContent = sticker;
    celebrationDialog.showModal();
  }

  challengeList.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const card = button.closest(".challenge-item");
    const id = card?.dataset.id;
    if (!id) return;
    if (button.dataset.action === "complete") completeChallenge(id);
    if (button.dataset.action === "delete") {
      const item = state.challenges.find((challenge) => challenge.id === id);
      if (!item) return;
      if (!window.confirm(`「${item.name}」を削除しますか？`)) return;
      state.challenges = state.challenges.filter((challenge) => challenge.id !== id);
      persist();
      render();
      showToast("チャレンジを削除しました");
    }
  });

  function openAddDialog() {
    $("challengeName").value = "";
    $("challengePoints").value = "2";
    addDialog.showModal();
    setTimeout(() => $("challengeName").focus(), 50);
  }
  $("openAddButton").addEventListener("click", openAddDialog);
  $("closeAddButton").addEventListener("click", () => addDialog.close());
  $("cancelAddButton").addEventListener("click", () => addDialog.close());

  $("addForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const name = $("challengeName").value.trim();
    const points = Number($("challengePoints").value);
    if (!name) return;
    state.challenges.push({
      id: `challenge-${Date.now()}-${Math.random().toString(16).slice(2, 7)}`,
      name, points, completed: false
    });
    persist();
    render();
    addDialog.close();
    showToast("新しいチャレンジを追加しました ✿");
  });

  $("closeCelebrationButton").addEventListener("click", () => celebrationDialog.close());
  $("resetButton").addEventListener("click", () => {
    if (!window.confirm("ポイント・シール・チャレンジをサンプル状態に戻しますか？")) return;
    state = MimoStorage.reset();
    persist();
    render();
    showToast("サンプル状態に戻しました");
  });

  $("navChallenges").addEventListener("click", () => {
    document.querySelector(".section-block").scrollIntoView({ behavior: "smooth", block: "start" });
    showToast("今日のチャレンジ");
  });
  $("navJournal").addEventListener("click", () => showToast("手帳ページは次の制作ステップで追加します ✿"));
  $("navRewards").addEventListener("click", () => showToast("ごほうび機能は今後追加する予定です ♡"));

  render();
})();
