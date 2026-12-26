const CATEGORIES = ["すべて", "植物・花", "動物", "カフェ・食べ物", "装飾"];

let state = mimoStorage.load();
let activeNav = "home";
let activeStickerTab = "album";
let activeCategory = "すべて";
let activeTicketTab = "unused";

function formatToday() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const days = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  return {
    full: `${y}.${m}.${d} ${days[now.getDay()]}`,
    ym: `${y}.${m}`,
    ymd: `${y}.${m}.${d}`,
    dayIndex: now.getDate(),
  };
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => el.classList.add("hidden"), 2200);
}

function renderStickerVisual(sticker) {
  if (sticker.image) {
    return `<img src="images/${sticker.image}" alt="${sticker.name}" style="width:100%;height:100%;object-fit:contain;" />`;
  }
  return sticker.emoji;
}

function renderHeader() {
  const today = formatToday();
  document.getElementById("todayDate").textContent = today.full;
  document.getElementById("postmarkMonth").textContent = today.ym;
  document.getElementById("dailyMessage").textContent =
    DAILY_MESSAGES[today.dayIndex % DAILY_MESSAGES.length];
}

function renderPoints() {
  document.getElementById("homePoints").textContent = state.points;
  document.getElementById("shopPoints").textContent = state.points;
  document.getElementById("rewardPoints").textContent = state.points;
}

function renderChallenges() {
  const homeList = document.getElementById("homeChallenges");
  const allList = document.getElementById("allChallenges");

  const activeChallenges = state.challenges.filter((c) => !c.paused);
  homeList.innerHTML = activeChallenges.length
    ? activeChallenges.map((c) => challengeCardHTML(c, true)).join("")
    : `<p class="reward-meta">表示中のチャレンジはありません。</p>`;

  allList.innerHTML = state.challenges.length
    ? state.challenges.map((c) => challengeCardHTML(c, false)).join("")
    : `<p class="reward-meta">右上の「+ 追加」から登録できます。</p>`;
}

function challengeCardHTML(item, compact) {
  const isDone = state.completedToday.includes(item.id);
  return `
    <article class="challenge-card ${item.paused ? "paused" : ""}">
      <div>
        <h3 class="challenge-title">${item.title}</h3>
        <div class="challenge-meta">
          <span class="freq-chip">${item.freq}</span>
          <span>+${item.points} pt</span>
          ${item.note ? `<span>・${item.note}</span>` : ""}
        </div>
      </div>
      <div class="challenge-actions">
        <button type="button" class="btn-done ${isDone ? "done" : ""}" data-complete-id="${item.id}">
          ${isDone ? "達成済 ✓" : "できた！"}
        </button>
        ${
          compact
            ? ""
            : `
          <button type="button" class="btn-mini" data-toggle-pause="${item.id}">${item.paused ? "再開" : "休止"}</button>
          <button type="button" class="btn-mini" data-edit-challenge="${item.id}">編集</button>
          <button type="button" class="btn-mini" data-delete-challenge="${item.id}">削除</button>
        `
        }
      </div>
    </article>
  `;
}

function renderStickers() {
  document.getElementById("stickerCountBadge").textContent =
    `${state.ownedStickers.length} / ${STICKER_CATALOG.length} 枚`;

  const recentWrap = document.getElementById("recentStickers");
  const recentItems = state.recentStickers
    .map((id) => STICKER_CATALOG.find((s) => s.id === id))
    .filter(Boolean)
    .slice(0, 3);

  recentWrap.innerHTML = recentItems.length
    ? recentItems
        .map(
          (s) => `
        <div class="mini-sticker-card">
          <div class="mini-sticker-art">${renderStickerVisual(s)}</div>
          <p class="mini-sticker-name">${s.name}</p>
        </div>
      `
        )
        .join("")
    : `<p class="reward-meta">チャレンジを達成するとシールが集まります。</p>`;

  document.getElementById("categoryFilterBar").innerHTML = CATEGORIES.map(
    (cat) => `
      <button type="button" class="cat-btn ${activeCategory === cat ? "active" : ""}" data-category="${cat}">
        ${cat}
      </button>
    `
  ).join("");

  const filtered =
    activeCategory === "すべて"
      ? STICKER_CATALOG
      : STICKER_CATALOG.filter((s) => s.category === activeCategory);

  document.getElementById("albumGrid").innerHTML = filtered
    .map((s) => {
      const owned = state.ownedStickers.includes(s.id);
      return `
        <div class="album-card ${owned ? "" : "locked"}">
          <div class="album-art">${owned ? renderStickerVisual(s) : "？"}</div>
          <p class="album-name">${owned ? s.name : "未獲得"}</p>
          <span class="album-cat">${s.category}</span>
        </div>
      `;
    })
    .join("");

  const unownedOnly = document.getElementById("unownedOnlyCheckbox").checked;
  const shopItems = unownedOnly
    ? filtered.filter((s) => !state.ownedStickers.includes(s.id))
    : filtered;

  document.getElementById("shopGrid").innerHTML = shopItems.length
    ? shopItems
        .map((s) => {
          const owned = state.ownedStickers.includes(s.id);
          const canBuy = !owned && state.points >= s.price;
          const shortage = Math.max(0, s.price - state.points);
          return `
            <article class="shop-card">
              <span class="price-tag">${s.price} pt</span>
              <div class="shop-art-wrap">
                ${renderStickerVisual(s)}
                ${owned ? `<div class="sold-stamp">SOLD OUT<br />お迎え済み</div>` : ""}
              </div>
              <h4 class="shop-name">${s.name}</h4>
              <p class="shop-cat">${s.category}</p>
              <button type="button" class="btn-buy" data-buy-sticker="${s.id}" ${canBuy ? "" : "disabled"}>
                ${owned ? "お迎え済み" : canBuy ? "お迎えする" : `あと${shortage}pt`}
              </button>
            </article>
          `;
        })
        .join("")
    : `<p class="reward-meta">表示できるシールがありません。</p>`;

  const isAlbum = activeStickerTab === "album";
  document.getElementById("stickerAlbumPanel").classList.toggle("hidden", !isAlbum);
  document.getElementById("stickerShopPanel").classList.toggle("hidden", isAlbum);
}

function renderRewardsAndTickets() {
  document.getElementById("rewardList").innerHTML = state.rewards
    .map((r) => {
      const canRedeem = state.points >= r.cost;
      const shortage = Math.max(0, r.cost - state.points);
      return `
        <article class="reward-card">
          <div>
            <h4 class="reward-title">${r.title}</h4>
            <div class="reward-meta">${r.cost} pt${r.note ? ` ・ ${r.note}` : ""}</div>
          </div>
          <div class="challenge-actions">
            <button type="button" class="btn-mini" data-delete-reward="${r.id}">削除</button>
            <button type="button" class="btn-buy" style="width:auto;padding:8px 12px;" data-redeem-reward="${r.id}" ${canRedeem ? "" : "disabled"}>
              ${canRedeem ? "交換する" : `あと${shortage}pt`}
            </button>
          </div>
        </article>
      `;
    })
    .join("");

  const unused = state.tickets.filter((t) => !t.used);
  const used = state.tickets.filter((t) => t.used);
  document.getElementById("unusedTicketCount").textContent = `未使用 ${unused.length}枚`;

  const targets = activeTicketTab === "unused" ? unused : used;
  document.getElementById("ticketList").innerHTML = targets.length
    ? targets
        .map((t) => {
          const stroke = t.used ? "#B5A798" : "#C87F65";
          return `
            <div class="ticket-surface ${t.used ? "is-used" : ""}">
              <svg class="ticket-arc left" viewBox="0 0 14 26" aria-hidden="true">
                <path d="M 0 1 A 12 12 0 0 1 0 25" fill="none" stroke="${stroke}" stroke-width="2" />
              </svg>
              <svg class="ticket-arc right" viewBox="0 0 14 26" aria-hidden="true">
                <path d="M 14 1 A 12 12 0 0 0 14 25" fill="none" stroke="${stroke}" stroke-width="2" />
              </svg>
              <div class="ticket-inner">
                <div class="ticket-top">
                  <span>ADMIT ONE</span>
                  <span>${t.no}</span>
                </div>
                <p class="ticket-brand">MIMO REWARD TICKET</p>
                <div class="ticket-row">
                  <h4 class="ticket-title">${t.title}</h4>
                  ${
                    t.used
                      ? `<span class="used-stamp">USED<br />使用済み</span>`
                      : `<button type="button" class="btn-use-ticket" data-use-ticket="${t.id}">使用する</button>`
                  }
                </div>
                <div class="ticket-bottom">
                  <span>発行日: ${t.issuedDate}</span>
                  <span>${t.used ? `使用: ${t.usedDate}` : "VALID"}</span>
                </div>
              </div>
            </div>
          `;
        })
        .join("")
    : `<p class="reward-meta">${activeTicketTab === "unused" ? "未使用のチケットはありません。" : "使用済みのチケットはありません。"}</p>`;
}

function renderAll() {
  renderHeader();
  renderPoints();
  renderChallenges();
  renderStickers();
  renderRewardsAndTickets();
  mimoStorage.save(state);
}

function switchNav(navName) {
  activeNav = navName;
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
  document.getElementById(`view-${navName}`).classList.add("active");
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.nav === navName);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openModal(id) {
  document.getElementById(id).classList.remove("hidden");
}

function closeModal(id) {
  document.getElementById(id).classList.add("hidden");
}

document.addEventListener("click", (e) => {
  const navBtn = e.target.closest("[data-nav]");
  if (navBtn) return switchNav(navBtn.dataset.nav);

  const closeBtn = e.target.closest("[data-close-modal]");
  if (closeBtn) return closeModal(closeBtn.dataset.closeModal);

  const stickerTab = e.target.closest("[data-sticker-tab]");
  if (stickerTab) {
    activeStickerTab = stickerTab.dataset.stickerTab;
    document.querySelectorAll('[data-sticker-tab]').forEach((b) =>
      b.classList.toggle("active", b.dataset.stickerTab === activeStickerTab)
    );
    return renderStickers();
  }

  const catBtn = e.target.closest("[data-category]");
  if (catBtn) {
    activeCategory = catBtn.dataset.category;
    return renderStickers();
  }

  const ticketTab = e.target.closest("[data-ticket-tab]");
  if (ticketTab) {
    activeTicketTab = ticketTab.dataset.ticketTab;
    document.querySelectorAll("[data-ticket-tab]").forEach((b) =>
      b.classList.toggle("active", b.dataset.ticketTab === activeTicketTab)
    );
    return renderRewardsAndTickets();
  }

  const completeId = e.target.dataset.completeId;
  if (completeId) {
    const item = state.challenges.find((c) => c.id === completeId);
    if (!item) return;
    state.points += item.points;
    if (!state.completedToday.includes(item.id)) {
      state.completedToday.push(item.id);
    }
    const unowned = STICKER_CATALOG.filter((s) => !state.ownedStickers.includes(s.id));
    if (unowned.length > 0) {
      const picked = unowned[Math.floor(Math.random() * unowned.length)];
      state.ownedStickers.push(picked.id);
      state.recentStickers = [picked.id, ...state.recentStickers.filter((id) => id !== picked.id)].slice(0, 6);
      document.getElementById("rewardStickerPreview").innerHTML = renderStickerVisual(picked);
      document.getElementById("rewardStickerName").textContent = picked.name;
      document.getElementById("rewardStickerMessage").textContent = `+${item.points} pt 獲得＆新しいシールをお迎え！`;
      openModal("stickerRewardModal");
    } else {
      showToast(`+${item.points} pt 獲得！花丸です`);
    }
    return renderAll();
  }

  if (e.target.dataset.togglePause) {
    const item = state.challenges.find((c) => c.id === e.target.dataset.togglePause);
    if (item) item.paused = !item.paused;
    return renderAll();
  }

  if (e.target.dataset.editChallenge) {
    const item = state.challenges.find((c) => c.id === e.target.dataset.editChallenge);
    if (!item) return;
    document.getElementById("challengeModalTitle").textContent = "チャレンジを編集";
    document.getElementById("challengeIdInput").value = item.id;
    document.getElementById("challengeTitleInput").value = item.title;
    document.getElementById("challengeNoteInput").value = item.note || "";
    document.getElementById("challengeFreqInput").value = item.freq;
    document.getElementById("challengePointsInput").value = item.points;
    return openModal("challengeModal");
  }

  if (e.target.dataset.deleteChallenge) {
    state.challenges = state.challenges.filter((c) => c.id !== e.target.dataset.deleteChallenge);
    return renderAll();
  }

  if (e.target.dataset.buySticker) {
    const s = STICKER_CATALOG.find((x) => x.id === e.target.dataset.buySticker);
    if (!s || state.ownedStickers.includes(s.id) || state.points < s.price) return;
    state.points -= s.price;
    state.ownedStickers.push(s.id);
    state.recentStickers = [s.id, ...state.recentStickers.filter((id) => id !== s.id)].slice(0, 6);
    showToast(`「${s.name}」をお迎えしました`);
    return renderAll();
  }

  if (e.target.dataset.redeemReward) {
    const r = state.rewards.find((x) => x.id === e.target.dataset.redeemReward);
    if (!r || state.points < r.cost) return;
    state.points -= r.cost;
    const today = formatToday();
    const ticket = {
      id: `t_${Date.now()}`,
      no: `NO. ${String(state.ticketSeq++).padStart(4, "0")}`,
      title: r.title,
      issuedDate: today.ymd,
      used: false,
      usedDate: "",
    };
    state.tickets.unshift(ticket);
    document.getElementById("issuedTicketNo").textContent = ticket.no;
    document.getElementById("issuedTicketTitle").textContent = ticket.title;
    document.getElementById("issuedTicketDate").textContent = `発行日: ${ticket.issuedDate}`;
    openModal("ticketIssuedModal");
    return renderAll();
  }

  if (e.target.dataset.deleteReward) {
    state.rewards = state.rewards.filter((r) => r.id !== e.target.dataset.deleteReward);
    return renderAll();
  }

  if (e.target.dataset.useTicket) {
    const t = state.tickets.find((x) => x.id === e.target.dataset.useTicket);
    if (!t || t.used) return;
    t.used = true;
    t.usedDate = formatToday().ymd;
    showToast("チケットを使用しました。お疲れさまです！");
    return renderAll();
  }
});

document.getElementById("openAddChallengeBtn").addEventListener("click", () => {
  document.getElementById("challengeModalTitle").textContent = "チャレンジを追加";
  document.getElementById("challengeForm").reset();
  document.getElementById("challengeIdInput").value = "";
  document.getElementById("challengePointsInput").value = "10";
  openModal("challengeModal");
});

document.getElementById("challengeForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const id = document.getElementById("challengeIdInput").value;
  const payload = {
    title: document.getElementById("challengeTitleInput").value.trim(),
    note: document.getElementById("challengeNoteInput").value.trim(),
    freq: document.getElementById("challengeFreqInput").value,
    points: Number(document.getElementById("challengePointsInput").value) || 10,
  };
  if (id) {
    state.challenges = state.challenges.map((c) => (c.id === id ? { ...c, ...payload } : c));
  } else {
    state.challenges.push({ id: `c_${Date.now()}`, paused: false, ...payload });
  }
  closeModal("challengeModal");
  renderAll();
  showToast("チャレンジを保存しました");
});

document.getElementById("openAddRewardBtn").addEventListener("click", () => {
  document.getElementById("rewardForm").reset();
  document.getElementById("rewardCostInput").value = "25";
  openModal("rewardModal");
});

document.getElementById("rewardForm").addEventListener("submit", (e) => {
  e.preventDefault();
  state.rewards.push({
    id: `r_${Date.now()}`,
    title: document.getElementById("rewardTitleInput").value.trim(),
    note: document.getElementById("rewardNoteInput").value.trim(),
    cost: Number(document.getElementById("rewardCostInput").value) || 25,
  });
  closeModal("rewardModal");
  renderAll();
  showToast("ごほうびを登録しました");
});

document.getElementById("unownedOnlyCheckbox").addEventListener("change", renderStickers);

renderAll();