let points = 25;
let challenges = [];
let completedLog = {};
let ownedStickers = { s_daisy: 1, s_coffee: 1, s_olive: 1 };
let rewards = [];
let tickets = [];
let notebookItems = [];
let selectedNbId = null;
let dragState = null;

let challengeFilter = 'active';
let stickerSubTab = 'notebook';
let stickerCat = 'すべて';
let ticketTab = 'unused';
let deleteTargetId = null;

let notebookPages = [];
let currentNbMonth = getCurrentMonthKey();
let currentNbPageId = null;
let isScreenshotMode = false;
let showClipInScreenshot = true;

function toggleScreenshotClip() {
  showClipInScreenshot = !showClipInScreenshot;
  updateScreenshotClipState();
  showToast(showClipInScreenshot ? 'クリップを表示しました' : 'クリップを隠しました');
}

function updateScreenshotClipState() {
  const clipEl =
    document.getElementById('notebook-clip') ||
    document.querySelector('.notebook-clip, .double-clip');
  const toggleBtn = document.getElementById('nb-clip-toggle-btn');

  if (toggleBtn) {
    toggleBtn.classList.toggle('hidden', !isScreenshotMode);
    toggleBtn.textContent = showClipInScreenshot ? 'クリップ: ON' : 'クリップ: OFF';
  }

  if (clipEl) {
    const shouldHide = isScreenshotMode && !showClipInScreenshot;
    clipEl.classList.toggle('hidden', shouldHide);
  }
}

const NB_HISTORY_LIMIT = 25;
let nbHistoryMap = {}; // { [pageId]: { undo: string[], redo: string[] } }

function cloneNotebookItems(items) {
  return JSON.parse(JSON.stringify(Array.isArray(items) ? items : []));
}

function getPageHistory(pageId) {
  if (!nbHistoryMap[pageId]) {
    nbHistoryMap[pageId] = { undo: [], redo: [] };
  }
  return nbHistoryMap[pageId];
}

function pushNotebookHistory(pageId, prevItems) {
  if (!pageId) return;
  const h = getPageHistory(pageId);
  const snapshot = JSON.stringify(cloneNotebookItems(prevItems));
  if (h.undo[h.undo.length - 1] === snapshot) return;
  h.undo.push(snapshot);
  if (h.undo.length > NB_HISTORY_LIMIT) h.undo.shift();
  h.redo = [];
  updateNbHistoryButtons();
}

function updateNbHistoryButtons() {
  const page = getActiveNotebookPage();
  const h = getPageHistory(page.id);
  const undoBtn = document.getElementById('nb-undo-btn');
  const redoBtn = document.getElementById('nb-redo-btn');
  if (undoBtn) undoBtn.disabled = h.undo.length === 0;
  if (redoBtn) redoBtn.disabled = h.redo.length === 0;
}

function undoNotebook() {
  const page = getActiveNotebookPage();
  const h = getPageHistory(page.id);
  if (h.undo.length === 0) return;

  h.redo.push(JSON.stringify(cloneNotebookItems(notebookItems)));
  const prevSnapshot = h.undo.pop();
  notebookItems = JSON.parse(prevSnapshot);
  page.items = notebookItems;
  selectedNbId = null;

  saveData();
  renderNotebook();
  setNbStatus('元に戻しました');
}

function redoNotebook() {
  const page = getActiveNotebookPage();
  const h = getPageHistory(page.id);
  if (h.redo.length === 0) return;

  h.undo.push(JSON.stringify(cloneNotebookItems(notebookItems)));
  const nextSnapshot = h.redo.pop();
  notebookItems = JSON.parse(nextSnapshot);
  page.items = notebookItems;
  selectedNbId = null;

  saveData();
  renderNotebook();
  setNbStatus('やり直しました');
}

function getCurrentMonthKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function getMonthPages(monthKey) {
  return notebookPages.filter(p => p.month === monthKey);
}

function getActiveNotebookPage() {
  let page = notebookPages.find(p => p.id === currentNbPageId && p.month === currentNbMonth);
  if (!page) {
    const list = getMonthPages(currentNbMonth);
    if (list.length > 0) {
      page = list[0];
    } else {
      page = {
        id: 'p_' + Date.now(),
        month: currentNbMonth,
        paper: 'dot',
        items: []
      };
      notebookPages.push(page);
    }
    currentNbPageId = page.id;
  }
  return page;
}

function getTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getShortDate() {
  const d = new Date();
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
}

function loadData() {
  try {
    const p = localStorage.getItem(STORAGE_KEYS.POINTS);
    points = p !== null ? parseInt(p, 10) : 25;
    challenges = JSON.parse(localStorage.getItem(STORAGE_KEYS.CHALLENGES)) || [...DEFAULT_CHALLENGES];
    completedLog = JSON.parse(localStorage.getItem(STORAGE_KEYS.COMPLETED)) || {};
    ownedStickers = JSON.parse(localStorage.getItem(STORAGE_KEYS.STICKERS)) || { s_daisy: 1, s_coffee: 1, s_olive: 1 };
    rewards = JSON.parse(localStorage.getItem(STORAGE_KEYS.REWARDS)) || [...DEFAULT_REWARDS];
    tickets = JSON.parse(localStorage.getItem(STORAGE_KEYS.TICKETS)) || [];

    const savedPages = JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTEBOOK_PAGES) || 'null');
    if (Array.isArray(savedPages) && savedPages.length > 0) {
      notebookPages = savedPages;
    } else {
      const legacyItems = JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTEBOOK) || '[]');
      notebookPages = [{
        id: 'p_' + Date.now(),
        month: currentNbMonth,
        paper: 'dot',
        items: Array.isArray(legacyItems) ? legacyItems : []
      }];
      localStorage.setItem(STORAGE_KEYS.NOTEBOOK_PAGES, JSON.stringify(notebookPages));
    }
    const initPage = getActiveNotebookPage();
    notebookItems = initPage.items;
  } catch (e) {
    console.error('loadData error:', e);
  }
}

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEYS.POINTS, String(points));
    localStorage.setItem(STORAGE_KEYS.CHALLENGES, JSON.stringify(challenges));
    localStorage.setItem(STORAGE_KEYS.COMPLETED, JSON.stringify(completedLog));
    localStorage.setItem(STORAGE_KEYS.STICKERS, JSON.stringify(ownedStickers));
    localStorage.setItem(STORAGE_KEYS.REWARDS, JSON.stringify(rewards));
    localStorage.setItem(STORAGE_KEYS.TICKETS, JSON.stringify(tickets));
    localStorage.setItem(STORAGE_KEYS.NOTEBOOK, JSON.stringify(notebookItems));

    const activePage = notebookPages.find(p => p.id === currentNbPageId);
    if (activePage) activePage.items = notebookItems;
    localStorage.setItem(STORAGE_KEYS.NOTEBOOK_PAGES, JSON.stringify(notebookPages));
  } catch (e) {
    console.error('saveData error:', e);
  }
}

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  document.getElementById('toast-message').textContent = msg;
  el.classList.remove('hidden', 'animate-toast');
  void el.offsetWidth;
  el.classList.add('animate-toast');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2500);
}

function renderHeader() {
  const now = new Date();
  const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const dayOfWeek = now.getDay();
  document.getElementById('header-date').textContent =
    `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')} ${days[dayOfWeek]}`;

  let pool = DAILY_MESSAGES;
  if (dayOfWeek === 0 && Array.isArray(SUNDAY_MESSAGES) && SUNDAY_MESSAGES.length > 0) {
    pool = SUNDAY_MESSAGES;
  } else if (dayOfWeek === 1 && Array.isArray(MONDAY_MESSAGES) && MONDAY_MESSAGES.length > 0) {
    pool = MONDAY_MESSAGES;
  }

  const todayKey = getTodayKey();
  let msgIndex = null;

  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MSG_INDEX);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (
        parsed &&
        parsed.date === todayKey &&
        Number.isInteger(parsed.index) &&
        parsed.index >= 0 &&
        parsed.index < pool.length
      ) {
        msgIndex = parsed.index;
      }
    }
  } catch (e) {
    msgIndex = null;
  }

  if (msgIndex === null) {
    const seed = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
    msgIndex = seed % pool.length;
    try {
      localStorage.setItem(
        STORAGE_KEYS.MSG_INDEX,
        JSON.stringify({ date: todayKey, index: msgIndex })
      );
    } catch (e) {
      console.error('save daily message index error:', e);
    }
  }

  document.getElementById('daily-message').textContent = pool[msgIndex];
}

function renderPoints() {
  document.getElementById('home-points').textContent = points;
  document.getElementById('shop-points').textContent = points;
  document.getElementById('rewards-points').textContent = points;
}

function getCompletedToday() {
  return completedLog[getTodayKey()] || [];
}

function completeChallenge(id) {
  const key = getTodayKey();
  if (!completedLog[key]) completedLog[key] = [];
  if (completedLog[key].includes(id)) return;

  const target = challenges.find(c => c.id === id);
  if (!target) return;

  completedLog[key].push(id);
  points += target.points;

  const unowned = STICKER_CATALOG.filter(s => !(ownedStickers[s.id] > 0));
  let awarded = null;
  if (unowned.length > 0 && Math.random() < 0.75) {
    awarded = unowned[Math.floor(Math.random() * unowned.length)];
    ownedStickers[awarded.id] = 1;
  }

  saveData();
  renderPoints();
  renderHomeChallenges();
  renderStickers();
  renderRewards();

  if (awarded) {
    showToast(`花丸！+${target.points} pt 獲得しました`);
    setTimeout(() => openStickerAwardModal(awarded), 380);
  } else {
    showToast(`花丸！+${target.points} pt 獲得しました`);
  }
}

function openStickerAwardModal(sticker) {
  const iconEl = document.getElementById('awarded-sticker-icon');
  iconEl.classList.remove('has-image');
  iconEl.innerHTML = stickerVisualHtml(sticker, 'text-4xl');
  document.getElementById('awarded-sticker-name').textContent = sticker.label;
  document.getElementById('sticker-award-modal').classList.remove('hidden');
}
function closeStickerAwardModal() {
  document.getElementById('sticker-award-modal').classList.add('hidden');
}

function renderHomeChallenges() {
  const container = document.getElementById('home-challenge-list');
  const active = challenges.filter(c => !c.paused);
  const doneIds = getCompletedToday();

  if (active.length === 0) {
    container.innerHTML = `<div class="bg-mimo-card border border-dashed border-mimo-border p-4 text-center text-xs text-mimo-muted">まだチャレンジがありません。「チャレンジ」から追加できます。</div>`;
    return;
  }

  container.innerHTML = active.map(c => {
    const isDone = doneIds.includes(c.id);
    return `
      <div class="bg-mimo-card border ${isDone ? 'border-mimo-olive/50 bg-mimo-oliveLight/40' : 'border-mimo-border'} shadow-card px-4 py-3 flex items-center justify-between gap-3 transition">
        <div class="min-w-0">
          <p class="text-sm font-bold ${isDone ? 'text-mimo-muted line-through decoration-mimo-olive' : 'text-mimo-mocha'} truncate">${escapeHtml(c.title)}</p>
          <div class="flex items-center gap-2 mt-1.5 flex-wrap">
            <span class="kraft-tag text-[9px] font-bold px-2 py-0.5">${c.frequency}</span>
            <span class="font-en text-[11px] font-bold text-mimo-olive">+${c.points} pt</span>
            ${c.note ? `<span class="text-[10px] text-mimo-muted truncate">・${escapeHtml(c.note)}</span>` : ''}
          </div>
        </div>
        <button onclick="completeChallenge('${c.id}')" ${isDone ? 'disabled' : ''} class="shrink-0 min-w-[76px] px-3 py-2 text-xs font-bold border transition ${isDone ? 'bg-mimo-olive text-mimo-card border-mimo-olive animate-stamp' : 'bg-mimo-card text-mimo-mocha border-mimo-mocha hover:bg-mimo-mocha hover:text-mimo-card active:scale-95'}">
          ${isDone ? 'できた ✓' : 'できた！'}
        </button>
      </div>`;
  }).join('');
}

function renderAllChallenges() {
  const container = document.getElementById('all-challenge-list');
  const list = challenges.filter(c => challengeFilter === 'paused' ? c.paused : !c.paused);

  if (list.length === 0) {
    container.innerHTML = `<div class="bg-mimo-card border border-dashed border-mimo-border p-5 text-center text-xs text-mimo-muted">${challengeFilter === 'paused' ? 'お休み中のチャレンジはありません。' : '取り組み中のチャレンジはありません。'}</div>`;
    return;
  }

  container.innerHTML = list.map(c => `
    <div class="bg-mimo-card border border-mimo-border shadow-card p-4 space-y-3">
      <div>
        <p class="text-sm font-bold text-mimo-mocha">${escapeHtml(c.title)}</p>
        <div class="flex items-center gap-2 mt-1.5 flex-wrap">
          <span class="kraft-tag text-[9px] font-bold px-2 py-0.5">${c.frequency}</span>
          <span class="font-en text-[11px] font-bold text-mimo-olive">+${c.points} pt</span>
          ${c.paused ? '<span class="bg-mimo-mauveLight text-mimo-mauve text-[10px] font-bold px-2 py-0.5">お休み中</span>' : ''}
        </div>
        ${c.note ? `<p class="text-[11px] text-mimo-muted mt-1.5">${escapeHtml(c.note)}</p>` : ''}
      </div>
      <div class="flex justify-end gap-2 pt-2 border-t border-dashed border-mimo-border">
        <button onclick="togglePause('${c.id}')" class="text-[11px] font-bold px-3 py-1.5 border border-mimo-border text-mimo-muted bg-mimo-bg">${c.paused ? '再開する' : 'お休み'}</button>
        <button onclick="openChallengeModal('${c.id}')" class="text-[11px] font-bold px-3 py-1.5 border border-mimo-olive/50 text-mimo-olive bg-mimo-oliveLight">編集</button>
        <button onclick="openDeleteModal('${c.id}')" class="text-[11px] font-bold px-3 py-1.5 border border-mimo-terracotta/50 text-mimo-terracotta bg-mimo-terracottaLight">削除</button>
      </div>
    </div>`).join('');
}

function stickerVisualHtml(s, sizeClass = 'text-3xl') {
  const icon = s ? s.icon : '🌼';
  const label = s ? escapeHtml(s.label) : 'sticker';
  const imgHtml = (s && s.img)
    ? `<img src="${s.img}" alt="${label}" class="w-full h-full object-contain pointer-events-none" onload="this.nextElementSibling.style.display='none'; const w=this.closest('.sticker-diecut'); if(w) w.classList.add('has-image'); const wrap=this.closest('.nb-sticker-wrap'); if(wrap) wrap.classList.add('has-image');" onerror="this.remove()" />`
    : '';
  return `
    <span class="relative w-full h-full flex items-center justify-center">
      ${imgHtml}
      <span class="${sizeClass} leading-none pointer-events-none">${icon}</span>
    </span>
  `;
}

function renderStickers() {
  const ownedList = STICKER_CATALOG.filter(s => (ownedStickers[s.id] || 0) > 0);
  document.getElementById('sticker-owned-count').textContent = ownedList.length;
  document.getElementById('sticker-total-count').textContent = STICKER_CATALOG.length;

  const preview = ownedList.slice(0, 4);
  while (preview.length < 4) preview.push(null);
  document.getElementById('home-sticker-preview').innerHTML = preview.map(s => s ? `
    <div class="bg-mimo-card border border-dashed border-mimo-border shadow-card py-2.5 px-1 flex flex-col items-center justify-center gap-1">
      <div class="w-10 h-10 rounded-full sticker-diecut flex items-center justify-center overflow-hidden p-1">${stickerVisualHtml(s, 'text-xl')}</div>
      <span class="text-[9px] font-bold text-mimo-muted truncate w-full text-center mt-0.5">${s.label}</span>
    </div>` : `
    <div class="bg-mimo-card/60 border border-dashed border-mimo-border py-2.5 px-1 flex flex-col items-center justify-center gap-1 opacity-50">
      <div class="w-10 h-10 rounded-full border border-dashed border-mimo-border flex items-center justify-center text-xs text-mimo-muted">＋</div>
      <span class="text-[9px] text-mimo-muted mt-0.5">空き枠</span>
    </div>`).join('');

  document.getElementById('sticker-category-bar').innerHTML = STICKER_CATEGORIES.map(cat => `
    <button onclick="setStickerCategory('${cat}')" class="shrink-0 text-[10px] font-bold px-3 py-1.5 border transition ${stickerCat === cat ? 'bg-mimo-mocha text-mimo-card border-mimo-mocha' : 'bg-mimo-card text-mimo-muted border-mimo-border'}">
      ${cat}
    </button>`).join('');

  const byCat = stickerCat === 'すべて'
    ? STICKER_CATALOG
    : STICKER_CATALOG.filter(s => s.category === stickerCat);

  document.getElementById('album-grid').innerHTML = byCat.map(s => {
    const owned = (ownedStickers[s.id] || 0) > 0;
    return `
      <div class="border border-dashed ${owned ? 'border-mimo-border bg-mimo-bg/65' : 'border-mimo-border/60 bg-mimo-bg/30 opacity-55'} p-2.5 flex flex-col items-center justify-center gap-1.5">
        <div class="w-12 h-12 rounded-full ${owned ? 'sticker-diecut' : 'bg-mimo-kraft/40 border border-dashed border-mimo-border'} flex items-center justify-center overflow-hidden p-1">
          ${owned ? stickerVisualHtml(s, 'text-2xl') : '<span class="text-xs text-mimo-muted">?</span>'}
        </div>
        <span class="text-[10px] font-bold ${owned ? 'text-mimo-mocha' : 'text-mimo-muted'} truncate w-full text-center">${owned ? s.label : '未獲得'}</span>
        <span class="text-[8px] px-1.5 py-0.5 bg-mimo-mauveLight text-mimo-mauve font-bold">${s.category}</span>
      </div>`;
  }).join('');

  const unownedOnly = document.getElementById('shop-unowned-only').checked;
  const shopItems = unownedOnly ? byCat.filter(s => !(ownedStickers[s.id] > 0)) : byCat;
  const shopGrid = document.getElementById('shop-grid');

  if (shopItems.length === 0) {
    shopGrid.innerHTML = `<div class="col-span-2 bg-mimo-card border border-dashed border-mimo-border p-6 text-center text-xs text-mimo-muted">このカテゴリのシールは<br />すべてお迎え済みです！花丸です。</div>`;
    return;
  }

  shopGrid.innerHTML = shopItems.map(s => {
    const isOwned = (ownedStickers[s.id] || 0) > 0;
    const canBuy = !isOwned && points >= s.price;
    return `
      <div class="bg-mimo-card border border-mimo-border shadow-card p-3 flex flex-col items-center gap-2 relative overflow-hidden">
        <div class="self-start mb-0.5">
          <span class="price-tag">${s.price} pt</span>
        </div>

        <div class="w-14 h-14 rounded-full ${isOwned ? 'bg-mimo-bg opacity-65' : 'sticker-diecut'} flex items-center justify-center overflow-hidden p-1 relative">
          ${stickerVisualHtml(s, 'text-3xl')}
        </div>

        ${isOwned ? `
          <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div class="border-2 border-mimo-terracotta/70 text-mimo-terracotta/85 bg-mimo-card/85 px-2.5 py-0.5 -rotate-12 text-center shadow-sm">
              <p class="font-en text-[8px] font-bold tracking-[0.14em] leading-none">SOLD OUT</p>
              <p class="text-[9px] font-bold leading-tight">お迎え済み</p>
            </div>
          </div>
        ` : ''}

        <div class="text-center w-full">
          <p class="text-xs font-bold text-mimo-mocha truncate">${s.label}</p>
          <p class="text-[9px] text-mimo-muted">${s.category}</p>
        </div>

        <button
          onclick="buySticker('${s.id}')"
          ${canBuy ? '' : 'disabled'}
          class="w-full py-1.5 text-[11px] font-bold border transition ${isOwned
        ? 'bg-mimo-bg text-mimo-muted border-mimo-border/70 opacity-60'
        : canBuy
          ? 'bg-mimo-mocha text-mimo-card border-mimo-mocha hover:bg-mimo-olive active:scale-95'
          : 'bg-mimo-bg text-mimo-muted border-mimo-border opacity-70'
      }"
        >
          ${isOwned ? 'お迎え済み' : canBuy ? '交換する' : 'あと' + (s.price - points) + 'pt'}
        </button>
      </div>`;
  }).join('');
}

function setStickerSubTab(tab) {
  stickerSubTab = tab;
  const nBtn = document.getElementById('subtab-notebook');
  const aBtn = document.getElementById('subtab-album');
  const sBtn = document.getElementById('subtab-shop');

  const nPanel = document.getElementById('panel-notebook');
  const aPanel = document.getElementById('panel-album');
  const sPanel = document.getElementById('panel-shop');
  const catBar = document.getElementById('sticker-category-bar');

  const activeCls = 'py-2 text-xs font-bold transition bg-mimo-mocha text-mimo-card';
  const inactiveCls = 'py-2 text-xs font-bold transition text-mimo-muted';

  nBtn.className = tab === 'notebook' ? activeCls : inactiveCls;
  aBtn.className = (tab === 'album' ? activeCls : inactiveCls) + ' border-l border-mimo-border';
  sBtn.className = (tab === 'shop' ? activeCls : inactiveCls) + ' border-l border-mimo-border';

  nPanel.classList.toggle('hidden', tab !== 'notebook');
  aPanel.classList.toggle('hidden', tab !== 'album');
  sPanel.classList.toggle('hidden', tab !== 'shop');
  catBar.classList.toggle('hidden', tab === 'notebook');

  if (tab === 'notebook') {
    renderNotebook();
  }
}

function setStickerCategory(cat) {
  stickerCat = cat;
  renderStickers();
}

function buySticker(id) {
  const s = STICKER_CATALOG.find(item => item.id === id);
  if (!s || ownedStickers[id] > 0 || points < s.price) return;
  points -= s.price;
  ownedStickers[id] = 1;
  saveData();
  renderPoints();
  renderStickers();
  renderRewards();
  showToast(`「${s.label}」をお迎えしました！`);
}

/* ========================================= */
/* 手帳コラージュ機能                          */
/* ========================================= */
function changeNotebookMonth(delta) {
  const [y, m] = currentNbMonth.split('-').map(Number);
  const nextDate = new Date(y, m - 1 + delta, 1);
  currentNbMonth = `${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(2, '0')}`;
  currentNbPageId = null;
  selectedNbId = null;
  const page = getActiveNotebookPage();
  notebookItems = page.items;
  renderNotebook();
}

function changeNotebookPage(delta) {
  const list = getMonthPages(currentNbMonth);
  if (list.length <= 1) return;
  const idx = list.findIndex(p => p.id === currentNbPageId);
  const nextIdx = (idx + delta + list.length) % list.length;
  currentNbPageId = list[nextIdx].id;
  selectedNbId = null;
  notebookItems = list[nextIdx].items;
  renderNotebook();
}

function addNotebookPage() {
  const newPage = {
    id: 'p_' + Date.now(),
    month: currentNbMonth,
    paper: 'dot',
    items: []
  };
  notebookPages.push(newPage);
  currentNbPageId = newPage.id;
  selectedNbId = null;
  notebookItems = newPage.items;
  saveData();
  renderNotebook();
  showToast('新しいページを追加しました！');
}

function openNotebookPageDeleteModal() {
  const monthList = getMonthPages(currentNbMonth);
  if (monthList.length <= 1) {
    showToast('各月につき最低1ページは残ります');
    return;
  }
  const page = getActiveNotebookPage();
  const idx = Math.max(0, monthList.findIndex(p => p.id === page.id));
  const desc = document.getElementById('nb-page-delete-desc');
  if (desc) {
    desc.textContent = `${currentNbMonth.replace('-', '.')} の ${idx + 1} / ${monthList.length} ページ目を削除します。貼った素材も消えます。`;
  }
  document.getElementById('nb-page-delete-modal').classList.remove('hidden');
}

function closeNotebookPageDeleteModal() {
  document.getElementById('nb-page-delete-modal').classList.add('hidden');
}

function confirmDeleteNotebookPage() {
  const monthList = getMonthPages(currentNbMonth);
  if (monthList.length <= 1) {
    closeNotebookPageDeleteModal();
    return;
  }

  const page = getActiveNotebookPage();
  const idx = monthList.findIndex(p => p.id === page.id);
  const nextPage = monthList[idx + 1] || monthList[idx - 1];

  notebookPages = notebookPages.filter(p => p.id !== page.id);
  delete nbHistoryMap[page.id];
  currentNbPageId = nextPage ? nextPage.id : null;
  selectedNbId = null;

  const activeAfter = getActiveNotebookPage();
  notebookItems = activeAfter.items;

  saveData();
  closeNotebookPageDeleteModal();
  renderNotebook();
  setNbStatus('自動保存済み');
  showToast('ページを削除しました');
}

function setNotebookPaper(paperType) {
  const page = getActiveNotebookPage();
  page.paper = paperType;
  saveData();
  renderNotebook();
  setNbStatus('自動保存済み');
}

function setNbStatus(text) {
  const el = document.getElementById('nb-status');
  if (el) el.textContent = text;
}

function renderCollageHtml(col) {
  if (!col) return '';

  const maxW = col.maxW || 150;
  const maxH = col.maxH || 110;

  if (col.kind === 'image') {
    const label = escapeHtml(col.label || '素材');
    const extraCls = col.imgClass || '';
    return `
      <span class="relative inline-flex items-center justify-center">
        <img
          src="${col.img}"
          alt="${label}"
          style="max-width:${maxW}px; max-height:${maxH}px;"
          class="object-contain pointer-events-none drop-shadow-sm ${extraCls}"
          onload="if(this.nextElementSibling) this.nextElementSibling.style.display='none'"
          onerror="this.style.display='none'; if(this.nextElementSibling) this.nextElementSibling.style.display='inline-flex';"
        />
        <span class="hidden items-center justify-center px-3 py-2 border border-dashed border-mimo-border bg-mimo-bg/80 text-[10px] font-bold text-mimo-muted">
          ${label}
        </span>
      </span>
    `;
  }

  let fallback = '';
  if (col.kind === 'tape_olive') {
    fallback = `<div class="collage-tape-olive"></div>`;
  } else if (col.kind === 'tape_terra') {
    fallback = `<div class="collage-tape-terra"></div>`;
  } else if (col.kind === 'tag') {
    fallback = `<div class="collage-tag"><span class="font-en text-[10px] font-bold tracking-[0.12em] text-mimo-mocha whitespace-nowrap">${escapeHtml(col.text || 'TAG')}</span></div>`;
  } else if (col.kind === 'kraft') {
    fallback = `<div class="collage-kraft flex flex-col justify-between"><span class="font-en text-[9px] font-bold tracking-[0.14em] text-mimo-mocha/70">KRAFT</span><span class="font-handEn text-lg text-mimo-mocha leading-none">${escapeHtml(col.text || 'Notes')}</span></div>`;
  } else {
    fallback = `
      <div class="collage-newspaper text-left">
        <p class="font-serif font-bold text-[10px] tracking-[0.08em] text-mimo-mocha border-b border-mimo-mocha/30 pb-0.5">${escapeHtml(col.headline || 'DAILY')}</p>
        <p class="font-serif italic text-[9px] text-mimo-muted leading-tight mt-1">${escapeHtml(col.body || 'Small steps.')}</p>
      </div>`;
  }

  if (!col.img) return fallback;
  return `
    <span class="relative inline-flex items-center justify-center">
      <img src="${col.img}" alt="${escapeHtml(col.label)}" style="max-width:${maxW}px; max-height:${maxH}px;" class="object-contain pointer-events-none" onload="this.nextElementSibling.style.display='none'" onerror="this.remove()" />
      <span class="collage-fallback">${fallback}</span>
    </span>
  `;
}

function renderStampHtml(st, dateStr, sizeClass = 'w-28 h-20') {
  const shape = st.shape || 'rect';
  if (shape === 'rect') {
    return `
      <svg class="${sizeClass}" style="color:${st.color}; opacity:0.86;" viewBox="0 0 140 84" fill="none" stroke="currentColor">
        <rect x="4" y="4" width="132" height="76" rx="2" stroke-width="2.2" />
        <rect x="9" y="9" width="122" height="66" rx="1" stroke-width="1" stroke-dasharray="3 2" />
        <text x="70" y="34" text-anchor="middle" font-size="16" font-family="Cormorant Garamond, serif" font-weight="700" fill="currentColor" stroke="none" letter-spacing="0.14em">${escapeHtml(st.label)}</text>
        <line x1="22" y1="45" x2="118" y2="45" stroke-width="1" />
        <text x="70" y="59" text-anchor="middle" font-size="8.5" font-family="DM Sans, sans-serif" font-weight="700" fill="currentColor" stroke="none" letter-spacing="0.1em">${escapeHtml(st.sub)}</text>
        <text x="70" y="71" text-anchor="middle" font-size="8" font-family="DM Sans, sans-serif" fill="currentColor" stroke="none">${escapeHtml(dateStr)}</text>
      </svg>`;
  }
  if (shape === 'frame') {
    return `
      <svg class="${sizeClass}" style="color:${st.color}; opacity:0.88;" viewBox="0 0 136 92" fill="none" stroke="currentColor">
        <path d="M16 6 H120 L130 16 V76 L120 86 H16 L6 76 V16 Z" stroke-width="2" />
        <circle cx="16" cy="16" r="2.2" fill="currentColor" stroke="none" />
        <circle cx="120" cy="16" r="2.2" fill="currentColor" stroke="none" />
        <circle cx="16" cy="76" r="2.2" fill="currentColor" stroke="none" />
        <circle cx="120" cy="76" r="2.2" fill="currentColor" stroke="none" />
        <text x="68" y="42" text-anchor="middle" font-size="14" font-family="Cormorant Garamond, serif" font-weight="700" fill="currentColor" stroke="none" letter-spacing="0.12em">${escapeHtml(st.label)}</text>
        <text x="68" y="59" text-anchor="middle" font-size="8" font-family="DM Sans, sans-serif" fill="currentColor" stroke="none" letter-spacing="0.12em">${escapeHtml(st.sub)}</text>
        <text x="68" y="73" text-anchor="middle" font-size="8" font-family="DM Sans, sans-serif" font-weight="700" fill="currentColor" stroke="none">${escapeHtml(dateStr)}</text>
      </svg>`;
  }
  if (shape === 'text') {
    return `
      <div class="px-2 py-1 text-center leading-none" style="color:${st.color}; opacity:0.9;">
        <p class="font-handEn font-bold text-2xl tracking-wide whitespace-nowrap">${escapeHtml(st.label)}</p>
        <p class="font-en text-[8px] font-bold tracking-[0.18em] mt-0.5">${escapeHtml(dateStr)}</p>
      </div>`;
  }
  return `
    <svg class="${sizeClass}" style="color:${st.color}; opacity:0.88;" viewBox="0 0 156 96" fill="none" stroke="currentColor">
      <circle cx="48" cy="48" r="42" stroke-width="2.4" />
      <circle cx="48" cy="48" r="38" stroke-width="1.1" />
      <line x1="12.67" y1="34" x2="83.33" y2="34" stroke-width="1.4" />
      <line x1="12.67" y1="62" x2="83.33" y2="62" stroke-width="1.4" />
      <text x="48" y="28.5" text-anchor="middle" font-size="13.5" font-family="Cormorant Garamond, serif" font-weight="700" fill="currentColor" stroke="none" letter-spacing="0.14em">MIMO</text>
      <text x="48" y="52.5" text-anchor="middle" font-size="10.2" font-family="DM Sans, sans-serif" font-weight="700" fill="currentColor" stroke="none" letter-spacing="0.04em">${escapeHtml(dateStr)}</text>
      <text x="48" y="76.5" text-anchor="middle" font-size="13.5" font-family="Cormorant Garamond, serif" font-weight="700" fill="currentColor" stroke="none" letter-spacing="0.14em">POST</text>
      <g stroke-width="1.9" stroke-linecap="round">
        <path d="M 76 23 C 96 40, 122 5, 148 22" />
        <path d="M 76 35 C 96 52, 122 17, 148 34" />
        <path d="M 77 48 C 97 65, 123 30, 149 47" />
        <path d="M 76 61 C 96 78, 122 43, 148 60" />
        <path d="M 75 73 C 95 90, 121 55, 147 72" />
      </g>
    </svg>`;
}

function renderNotebook() {
  const page = getActiveNotebookPage();
  notebookItems = page.items;
  const monthList = getMonthPages(currentNbMonth);
  const pageIdx = Math.max(0, monthList.findIndex(p => p.id === page.id));

  const mLabel = document.getElementById('nb-month-label');
  if (mLabel) mLabel.textContent = currentNbMonth.replace('-', '.');

  const pIndicator = document.getElementById('nb-page-indicator');
  if (pIndicator) pIndicator.textContent = `${pageIdx + 1} / ${monthList.length}`;

  const delBtn = document.getElementById('nb-delete-page-btn');
  if (delBtn) delBtn.disabled = monthList.length <= 1;

  const canvasEl = document.getElementById('notebook-canvas');
  if (canvasEl) {
    canvasEl.classList.remove('paper-dot', 'paper-plain', 'paper-grid');
    canvasEl.classList.add(`paper-${page.paper || 'dot'}`);
  }

  ['dot', 'plain', 'grid'].forEach(type => {
    const btn = document.getElementById(`paper-btn-${type}`);
    if (!btn) return;
    if ((page.paper || 'dot') === type) {
      btn.className = 'px-2 py-1 text-[10px] font-bold border transition bg-mimo-mocha text-mimo-card border-mimo-mocha';
    } else {
      btn.className = 'px-2 py-1 text-[10px] font-bold border transition bg-mimo-bg text-mimo-muted border-mimo-border';
    }
  });

  const layer = document.getElementById('notebook-items-layer');
  const hint = document.getElementById('notebook-empty-hint');
  if (!layer || !hint) return;

  hint.classList.toggle('hidden', notebookItems.length > 0);
  layer.innerHTML = '';

  notebookItems.forEach((item, index) => {
    const el = document.createElement('div');
    el.className = 'nb-item' + (item.id === selectedNbId ? ' selected' : '');
    el.dataset.id = item.id;
    el.style.left = `${item.x}%`;
    el.style.top = `${item.y}%`;
    el.style.zIndex = String(10 + index);
    el.style.transform = `translate(-50%, -50%) rotate(${item.rotation || 0}deg) scale(${item.scale || 1})`;

    if (item.type === 'sticker') {
      const s = STICKER_CATALOG.find(cat => cat.id === item.refId);
      el.innerHTML = `<div class="nb-sticker-wrap w-16 h-16 rounded-full sticker-diecut flex items-center justify-center overflow-hidden p-1">${stickerVisualHtml(s, 'text-3xl')}</div>`;
    } else if (item.type === 'collage') {
      const col = COLLAGE_CATALOG.find(cat => cat.id === item.refId);
      el.innerHTML = renderCollageHtml(col);
    } else if (item.type === 'stamp') {
      const st = STAMP_CATALOG.find(cat => cat.id === item.refId) || STAMP_CATALOG[0];
      const sizeCls = st.shape === 'wave' ? 'w-32 h-16' : 'w-28 h-20';
      el.innerHTML = renderStampHtml(st, item.date || getShortDate(), sizeCls);
    } else if (item.type === 'text') {
      const fontCls = item.font === 'handYomogi' ? 'font-handYomogi' : item.font === 'handEn' ? 'font-handEn text-xl' : 'font-handJp';
      let styleClass = `px-2 py-1 text-sm font-bold whitespace-pre text-center leading-snug ${fontCls}`;
      if (item.style === 'label') {
        styleClass += ' bg-mimo-kraft/95 border border-mimo-mocha/15 shadow-sm';
      } else if (item.style === 'memo') {
        styleClass += ' bg-mimo-bg/95 border border-dashed border-mimo-border shadow-card px-3 py-2';
      }
      el.innerHTML = `<div class="${styleClass}" style="color:${item.color || '#3E332B'};">${escapeHtml(item.text)}</div>`;
    }

    el.addEventListener('pointerdown', onNbItemPointerDown);
    layer.appendChild(el);
  });

  const bar = document.getElementById('nb-selected-bar');
  if (bar) {
    bar.classList.toggle('hidden', !selectedNbId || !notebookItems.some(i => i.id === selectedNbId));
  }

  updateNbHistoryButtons();
}

function onNbItemPointerDown(e) {
  e.stopPropagation();
  const id = e.currentTarget.dataset.id;
  selectedNbId = id;
  const item = notebookItems.find(i => i.id === id);
  if (!item) return;

  const canvas = document.getElementById('notebook-canvas');
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;

  dragState = {
    id,
    startX: e.clientX,
    startY: e.clientY,
    origX: item.x,
    origY: item.y,
    rectW: rect.width,
    rectH: rect.height,
    moved: false,
    beforeSnapshot: cloneNotebookItems(notebookItems)
  };

  e.currentTarget.setPointerCapture(e.pointerId);
  renderNotebook();
}

window.addEventListener('pointermove', (e) => {
  if (!dragState || !dragState.rectW || !dragState.rectH) return;
  if (!dragState) return;
  const item = notebookItems.find(i => i.id === dragState.id);
  if (!item) return;

  const dx = e.clientX - dragState.startX;
  const dy = e.clientY - dragState.startY;
  if (Math.abs(dx) > 2 || Math.abs(dy) > 2) dragState.moved = true;

  let nextX = dragState.origX + (dx / dragState.rectW) * 100;
  let nextY = dragState.origY + (dy / dragState.rectH) * 100;
  nextX = Math.max(-8, Math.min(108, nextX));
  nextY = Math.max(-8, Math.min(108, nextY));

  item.x = Math.round(nextX * 10) / 10;
  item.y = Math.round(nextY * 10) / 10;

  const el = document.querySelector(`.nb-item[data-id="${item.id}"]`);
  if (el) {
    el.style.left = `${item.x}%`;
    el.style.top = `${item.y}%`;
  }
});

window.addEventListener('pointerup', () => {
  if (!dragState) return;
  if (dragState.moved) {
    const page = getActiveNotebookPage();
    pushNotebookHistory(page.id, dragState.beforeSnapshot);
    saveData();
    setNbStatus('自動保存済み');
  }
  dragState = null;
});

function initNotebookCanvasEvents() {
  const canvas = document.getElementById('notebook-canvas');
  if (!canvas) return;
  canvas.addEventListener('pointerdown', (e) => {
    if (e.target === canvas || e.target.id === 'notebook-items-layer') {
      selectedNbId = null;
      renderNotebook();
    }
  });
}

function openNbPicker(mode) {
  const modal = document.getElementById('nb-picker-modal');
  const title = document.getElementById('nb-picker-title');
  const grid = document.getElementById('nb-picker-grid');

  if (mode === 'sticker') {
    title.textContent = 'シールを選んで貼る';
    grid.className = 'grid grid-cols-3 gap-2.5 overflow-y-auto py-1';
    const owned = STICKER_CATALOG.filter(s => (ownedStickers[s.id] || 0) > 0);
    if (owned.length === 0) {
      grid.innerHTML = `<div class="col-span-3 py-6 text-center text-xs text-mimo-muted">まだシールがありません。<br />チャレンジ達成やショップで集めてね。</div>`;
    } else {
      grid.innerHTML = owned.map(s => `
        <button onclick="addNotebookSticker('${s.id}')" class="border border-dashed border-mimo-border bg-mimo-bg/70 hover:bg-mimo-kraft/40 p-2.5 flex flex-col items-center gap-1.5 transition">
          <div class="w-12 h-12 rounded-full sticker-diecut flex items-center justify-center overflow-hidden p-1">${stickerVisualHtml(s, 'text-2xl')}</div>
          <span class="text-[10px] font-bold text-mimo-mocha truncate w-full text-center">${s.label}</span>
        </button>
      `).join('');
    }
  } else if (mode === 'collage') {
    title.textContent = 'コラージュ素材を選ぶ';
    grid.className = 'grid grid-cols-2 gap-2.5 overflow-y-auto py-1';
    grid.innerHTML = COLLAGE_CATALOG.map(col => `
      <button onclick="addNotebookCollage('${col.id}')" class="border border-dashed border-mimo-border bg-mimo-bg/70 hover:bg-mimo-kraft/40 p-2.5 flex flex-col items-center justify-between gap-1.5 transition min-h-[118px]">
        <div class="nb-picker-thumb w-full h-20 flex items-center justify-center overflow-hidden pointer-events-none">
          ${renderCollageHtml(col)}
        </div>
        <span class="text-[10px] font-bold text-mimo-mocha leading-tight">${col.label}</span>
      </button>
    `).join('');
  } else {
    title.textContent = '英国風スタンプを選ぶ';
    grid.className = 'grid grid-cols-2 gap-2.5 overflow-y-auto py-1';
    grid.innerHTML = STAMP_CATALOG.map(st => {
      const sizeCls = st.shape === 'wave' ? 'w-28 h-14' : 'w-24 h-16';
      return `
      <button onclick="addNotebookStamp('${st.id}')" class="border border-dashed border-mimo-border bg-mimo-bg/70 hover:bg-mimo-kraft/40 p-2.5 flex flex-col items-center gap-1 transition">
        <div class="pointer-events-none">${renderStampHtml(st, getShortDate(), sizeCls)}</div>
        <span class="text-[10px] font-bold text-mimo-mocha">${st.label}</span>
      </button>
    `;
    }).join('');
  }
  modal.classList.remove('hidden');
}

function closeNbPicker() {
  document.getElementById('nb-picker-modal').classList.add('hidden');
}

function addNotebookSticker(refId) {
  pushNotebookHistory(getActiveNotebookPage().id, notebookItems);
  const newItem = {
    id: 'nb_' + Date.now(),
    type: 'sticker',
    refId,
    x: 50 + (Math.random() * 14 - 7),
    y: 45 + (Math.random() * 14 - 7),
    rotation: Math.round(Math.random() * 16 - 8),
    scale: 1
  };
  notebookItems.push(newItem);
  selectedNbId = newItem.id;
  saveData();
  closeNbPicker();
  renderNotebook();
  setNbStatus('自動保存済み');
  showToast('シールを貼りました！');
}

function addNotebookCollage(refId) {
  pushNotebookHistory(getActiveNotebookPage().id, notebookItems);
  const newItem = {
    id: 'nb_' + Date.now(),
    type: 'collage',
    refId,
    x: 50 + (Math.random() * 12 - 6),
    y: 35 + (Math.random() * 12 - 6),
    rotation: Math.round(Math.random() * 12 - 6),
    scale: 1
  };
  notebookItems.push(newItem);
  selectedNbId = newItem.id;
  saveData();
  closeNbPicker();
  renderNotebook();
  setNbStatus('自動保存済み');
  showToast('素材を重ねました！');
}

function addNotebookStamp(refId) {
  pushNotebookHistory(getActiveNotebookPage().id, notebookItems);
  const newItem = {
    id: 'nb_' + Date.now(),
    type: 'stamp',
    refId,
    date: getShortDate(),
    x: 50 + (Math.random() * 16 - 8),
    y: 55 + (Math.random() * 14 - 7),
    rotation: -8 + Math.round(Math.random() * 14),
    scale: 1
  };
  notebookItems.push(newItem);
  selectedNbId = newItem.id;
  saveData();
  closeNbPicker();
  renderNotebook();
  setNbStatus('自動保存済み');
  showToast('スタンプを押しました！');
}

function openNbTextModal() {
  document.getElementById('input-nb-text').value = '';
  document.getElementById('nb-text-modal').classList.remove('hidden');
}
function closeNbTextModal() {
  document.getElementById('nb-text-modal').classList.add('hidden');
}

function addNotebookText(e) {
  e.preventDefault();
  const text = document.getElementById('input-nb-text').value.trim();
  const font = document.getElementById('input-nb-font').value;
  const color = document.getElementById('input-nb-color').value;
  const style = document.getElementById('input-nb-style').value;
  if (!text) return;

  pushNotebookHistory(getActiveNotebookPage().id, notebookItems);
  const newItem = {
    id: 'nb_' + Date.now(),
    type: 'text',
    text,
    font,
    color,
    style,
    x: 50,
    y: 40,
    rotation: 0,
    scale: 1
  };
  notebookItems.push(newItem);
  selectedNbId = newItem.id;
  saveData();
  closeNbTextModal();
  renderNotebook();
  setNbStatus('自動保存済み');
  showToast('手書き文字を貼りました！');
}

function transformSelectedItem(action) {
  if (!selectedNbId) return;
  const idx = notebookItems.findIndex(i => i.id === selectedNbId);
  if (idx === -1) return;
  pushNotebookHistory(getActiveNotebookPage().id, notebookItems);
  const item = notebookItems[idx];

  if (action === 'rotateLeft') item.rotation = (item.rotation || 0) - 8;
  if (action === 'rotateRight') item.rotation = (item.rotation || 0) + 8;
  if (action === 'scaleDown') item.scale = Math.max(0.6, Math.round(((item.scale || 1) - 0.15) * 100) / 100);
  if (action === 'scaleUp') item.scale = Math.min(1.8, Math.round(((item.scale || 1) + 0.15) * 100) / 100);
  if (action === 'front') {
    notebookItems.splice(idx, 1);
    notebookItems.push(item);
  }
  if (action === 'back') {
    notebookItems.splice(idx, 1);
    notebookItems.unshift(item);
  }
  saveData();
  renderNotebook();
  setNbStatus('自動保存済み');
}

function deleteSelectedItem() {
  if (!selectedNbId) return;
  pushNotebookHistory(getActiveNotebookPage().id, notebookItems);
  notebookItems = notebookItems.filter(i => i.id !== selectedNbId);
  selectedNbId = null;
  saveData();
  renderNotebook();
  setNbStatus('自動保存済み');
  showToast('アイテムを外しました');
}

function saveNotebookPage() {
  saveData();
  setNbStatus('保存しました ✓');
  showToast('手帳ページを保存しました！');
}

function openNotebookClearModal() {
  document.getElementById('nb-clear-modal').classList.remove('hidden');
}
function closeNotebookClearModal() {
  document.getElementById('nb-clear-modal').classList.add('hidden');
}
function confirmClearNotebook() {
  pushNotebookHistory(getActiveNotebookPage().id, notebookItems);
  notebookItems = [];
  selectedNbId = null;
  saveData();
  closeNotebookClearModal();
  renderNotebook();
  setNbStatus('自動保存済み');
  showToast('ページを白紙に戻しました');
}

/* ========================================= */
/* ごほうび＆チケット機能                     */
/* ========================================= */
function renderRewards() {
  const listEl = document.getElementById('rewards-list');
  if (rewards.length === 0) {
    listEl.innerHTML = `<div class="bg-mimo-card border border-dashed border-mimo-border p-4 text-center text-xs text-mimo-muted">まだごほうびがありません。「＋登録」から追加できます。</div>`;
  } else {
    listEl.innerHTML = rewards.map(r => {
      const canRedeem = points >= r.cost;
      return `
        <div class="bg-mimo-card border border-mimo-border shadow-card p-4 flex items-center justify-between gap-3">
          <div class="min-w-0">
            <p class="text-sm font-bold text-mimo-mocha truncate">${escapeHtml(r.title)}</p>
            <div class="flex items-center gap-2 mt-1 flex-wrap">
              <span class="font-en text-[11px] font-bold text-mimo-olive">${r.cost} pt</span>
              ${r.note ? `<span class="text-[10px] text-mimo-muted truncate">・${escapeHtml(r.note)}</span>` : ''}
              <button onclick="deleteReward('${r.id}')" class="text-[10px] text-mimo-muted underline">削除</button>
            </div>
          </div>
          <button onclick="redeemReward('${r.id}')" ${canRedeem ? '' : 'disabled'} class="shrink-0 px-3.5 py-2 text-xs font-bold border transition ${canRedeem ? 'bg-mimo-terracotta text-mimo-card border-mimo-terracotta hover:opacity-90 active:scale-95' : 'bg-mimo-bg text-mimo-muted border-mimo-border opacity-60'}">
            ${canRedeem ? 'チケット交換' : 'あと' + (r.cost - points) + 'pt'}
          </button>
        </div>`;
    }).join('');
  }
  renderTickets();
}

function redeemReward(id) {
  const r = rewards.find(item => item.id === id);
  if (!r || points < r.cost) return;

  points -= r.cost;
  const serialNum = String(tickets.length + 1).padStart(4, '0');
  const newTicket = {
    id: 't_' + Date.now(),
    serial: serialNum,
    title: r.title,
    cost: r.cost,
    issuedAt: getShortDate(),
    usedAt: null,
    used: false
  };
  tickets.unshift(newTicket);

  saveData();
  renderPoints();
  renderStickers();
  renderRewards();

  document.getElementById('issued-ticket-serial').textContent = `NO. ${newTicket.serial}`;
  document.getElementById('issued-ticket-title').textContent = newTicket.title;
  document.getElementById('issued-ticket-date').textContent = newTicket.issuedAt;
  document.getElementById('ticket-issue-modal').classList.remove('hidden');
}

function closeTicketIssueModal() {
  document.getElementById('ticket-issue-modal').classList.add('hidden');
  setTicketTab('unused');
}

function setTicketTab(tab) {
  ticketTab = tab;
  const uBtn = document.getElementById('ticket-tab-unused');
  const dBtn = document.getElementById('ticket-tab-used');
  if (tab === 'unused') {
    uBtn.className = 'py-1.5 text-xs font-bold transition bg-mimo-mocha text-mimo-card';
    dBtn.className = 'py-1.5 text-xs font-bold transition text-mimo-muted';
  } else {
    dBtn.className = 'py-1.5 text-xs font-bold transition bg-mimo-mocha text-mimo-card';
    uBtn.className = 'py-1.5 text-xs font-bold transition text-mimo-muted';
  }
  renderTickets();
}

function renderTickets() {
  const unusedCount = tickets.filter(t => !t.used).length;
  document.getElementById('unused-ticket-count').textContent = unusedCount;

  const list = tickets.filter(t => ticketTab === 'unused' ? !t.used : t.used);
  const container = document.getElementById('ticket-holder-list');

  if (list.length === 0) {
    container.innerHTML = `<div class="bg-mimo-card/70 border border-dashed border-mimo-border p-5 text-center text-xs text-mimo-muted">${ticketTab === 'unused' ? '未使用のチケットはありません。<br />ポイントが貯まったらごほうびと交換してみてね。' : 'まだ使用済みのチケットはありません。'}</div>`;
    return;
  }

  container.innerHTML = list.map(t => `
    <div id="ticket-card-${t.id}" class="svg-ticket-container">
      <svg class="ticket-notch-arc left" viewBox="0 0 14 26" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M 1 1 A 12 12 0 0 1 1 25" stroke="${t.used ? '#B5A798' : '#C87F65'}" stroke-width="1.5" />
      </svg>
      <svg class="ticket-notch-arc right" viewBox="0 0 14 26" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M 13 1 A 12 12 0 0 0 13 25" stroke="${t.used ? '#B5A798' : '#C87F65'}" stroke-width="1.5" />
      </svg>

      <div class="ticket-body ${t.used ? 'used' : ''} relative z-10 px-5 py-4">
        <div class="border border-dashed ${t.used ? 'border-mimo-muted/40' : 'border-mimo-terracotta/55'} p-3 relative">
          <div class="flex items-center justify-between text-[9px] font-en font-bold ${t.used ? 'text-mimo-muted' : 'text-mimo-terracotta'} tracking-[0.16em] pb-1.5 border-b border-dashed border-mimo-border">
            <span>ADMIT ONE</span>
            <span>NO. ${t.serial}</span>
          </div>

          <div class="py-2 flex items-center justify-between gap-2">
            <div class="min-w-0">
              <p class="font-serif italic text-[10px] tracking-[0.12em] text-mimo-olive uppercase">Mimo Reward Ticket</p>
              <p class="text-sm font-bold ${t.used ? 'text-mimo-muted' : 'text-mimo-mocha'} mt-0.5 truncate">${escapeHtml(t.title)}</p>
              <p class="font-en text-[10px] text-mimo-muted mt-1">
                発行: ${t.issuedAt}${t.usedAt ? ` / 使用: ${t.usedAt}` : ''}
              </p>
            </div>

            ${!t.used ? `
              <button onclick="useTicket('${t.id}')" class="shrink-0 bg-mimo-olive text-mimo-card text-[11px] font-bold px-3 py-2 shadow-card hover:opacity-90 active:scale-95 transition">
                使用する
              </button>
            ` : ''}
          </div>

          ${t.used ? `
            <div class="stamp-overlay pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-[14deg] opacity-90">
              <svg class="w-24 h-24 text-mimo-terracotta" viewBox="0 0 120 120" fill="none" stroke="currentColor">
                <circle cx="60" cy="60" r="46" stroke-width="2.5" />
                <circle cx="60" cy="60" r="38" stroke-width="1.2" stroke-dasharray="3 3" />
                <line x1="16" y1="48" x2="104" y2="48" stroke-width="1.4" />
                <line x1="16" y1="72" x2="104" y2="72" stroke-width="1.4" />
                <text x="60" y="64" text-anchor="middle" font-size="14" font-family="DM Sans, sans-serif" font-weight="700" fill="currentColor" stroke="none" letter-spacing="0.12em">USED</text>
                <text x="60" y="37" text-anchor="middle" font-size="9" font-family="Zen Kaku Gothic New, sans-serif" font-weight="700" fill="currentColor" stroke="none">使用済み</text>
                <text x="60" y="88" text-anchor="middle" font-size="8" font-family="DM Sans, sans-serif" fill="currentColor" stroke="none">${t.usedAt || ''}</text>
              </svg>
            </div>
          ` : ''}
        </div>
      </div>
    </div>
  `).join('');
}

function useTicket(id) {
  const t = tickets.find(item => item.id === id);
  if (!t || t.used) return;

  t.used = true;
  t.usedAt = getShortDate();
  saveData();

  const card = document.getElementById(`ticket-card-${id}`);
  if (card) {
    const inner = card.querySelector('.border-dashed');
    const stamp = document.createElement('div');
    stamp.className = 'animate-slam-stamp pointer-events-none absolute top-1/2 left-1/2 z-20';
    stamp.innerHTML = `
      <svg class="w-24 h-24 text-mimo-terracotta" viewBox="0 0 120 120" fill="none" stroke="currentColor">
        <circle cx="60" cy="60" r="46" stroke-width="2.5" />
        <circle cx="60" cy="60" r="38" stroke-width="1.2" stroke-dasharray="3 3" />
        <line x1="16" y1="48" x2="104" y2="48" stroke-width="1.4" />
        <line x1="16" y1="72" x2="104" y2="72" stroke-width="1.4" />
        <text x="60" y="64" text-anchor="middle" font-size="14" font-family="DM Sans, sans-serif" font-weight="700" fill="currentColor" stroke="none" letter-spacing="0.12em">USED</text>
        <text x="60" y="37" text-anchor="middle" font-size="9" font-family="Zen Kaku Gothic New, sans-serif" font-weight="700" fill="currentColor" stroke="none">使用済み</text>
        <text x="60" y="88" text-anchor="middle" font-size="8" font-family="DM Sans, sans-serif" fill="currentColor" stroke="none">${t.usedAt}</text>
      </svg>`;
    inner.appendChild(stamp);
  }

  showToast('ごほうびチケットを使用しました！お楽しみください');
  setTimeout(() => renderTickets(), 950);
}

function deleteReward(id) {
  rewards = rewards.filter(r => r.id !== id);
  saveData();
  renderRewards();
  showToast('ごほうびを削除しました');
}

function openRewardModal() { document.getElementById('reward-modal').classList.remove('hidden'); }
function closeRewardModal() { document.getElementById('reward-modal').classList.add('hidden'); }
function saveReward(e) {
  e.preventDefault();
  const title = document.getElementById('input-r-title').value.trim();
  const cost = parseInt(document.getElementById('input-r-cost').value, 10) || 30;
  const note = document.getElementById('input-r-note').value.trim();
  if (!title) return;
  rewards.unshift({ id: 'r_' + Date.now(), title, cost, note });
  saveData();
  closeRewardModal();
  renderRewards();
  showToast('ごほうびを登録しました');
  e.target.reset();
}

function setChallengeFilter(f) {
  challengeFilter = f;
  const a = document.getElementById('filter-active');
  const p = document.getElementById('filter-paused');
  if (f === 'active') {
    a.className = 'text-xs font-bold px-4 py-1.5 border transition bg-mimo-mocha text-mimo-card border-mimo-mocha';
    p.className = 'text-xs font-bold px-4 py-1.5 border transition bg-mimo-card text-mimo-muted border-mimo-border';
  } else {
    p.className = 'text-xs font-bold px-4 py-1.5 border transition bg-mimo-mocha text-mimo-card border-mimo-mocha';
    a.className = 'text-xs font-bold px-4 py-1.5 border transition bg-mimo-card text-mimo-muted border-mimo-border';
  }
  renderAllChallenges();
}

function togglePause(id) {
  const t = challenges.find(c => c.id === id);
  if (!t) return;
  t.paused = !t.paused;
  saveData();
  renderAllChallenges();
  renderHomeChallenges();
  showToast(t.paused ? 'お休みにしました' : '再開しました');
}

function openChallengeModal(id = null) {
  const modal = document.getElementById('challenge-modal');
  const titleEl = document.getElementById('challenge-modal-title');
  if (id) {
    const t = challenges.find(c => c.id === id);
    if (!t) return;
    titleEl.textContent = 'チャレンジを編集';
    document.getElementById('edit-challenge-id').value = t.id;
    document.getElementById('input-c-title').value = t.title;
    document.getElementById('input-c-freq').value = t.frequency;
    document.getElementById('input-c-points').value = String(t.points);
    document.getElementById('input-c-note').value = t.note || '';
  } else {
    titleEl.textContent = 'チャレンジを追加';
    document.getElementById('edit-challenge-id').value = '';
    document.getElementById('input-c-title').value = '';
    document.getElementById('input-c-freq').value = '毎日';
    document.getElementById('input-c-points').value = '10';
    document.getElementById('input-c-note').value = '';
  }
  modal.classList.remove('hidden');
}
function closeChallengeModal() { document.getElementById('challenge-modal').classList.add('hidden'); }

function saveChallenge(e) {
  e.preventDefault();
  const id = document.getElementById('edit-challenge-id').value;
  const title = document.getElementById('input-c-title').value.trim();
  const frequency = document.getElementById('input-c-freq').value;
  const pts = parseInt(document.getElementById('input-c-points').value, 10);
  const note = document.getElementById('input-c-note').value.trim();
  if (!title) return;

  if (id) {
    const t = challenges.find(c => c.id === id);
    if (t) { t.title = title; t.frequency = frequency; t.points = pts; t.note = note; }
    showToast('チャレンジを更新しました');
  } else {
    challenges.unshift({ id: 'c_' + Date.now(), title, frequency, points: pts, note, paused: false });
    showToast('チャレンジを追加しました');
  }
  saveData();
  closeChallengeModal();
  renderHomeChallenges();
  renderAllChallenges();
}

function openDeleteModal(id) { deleteTargetId = id; document.getElementById('delete-modal').classList.remove('hidden'); }
function closeDeleteModal() { deleteTargetId = null; document.getElementById('delete-modal').classList.add('hidden'); }
function confirmDeleteChallenge() {
  if (!deleteTargetId) return;
  challenges = challenges.filter(c => c.id !== deleteTargetId);
  saveData();
  closeDeleteModal();
  renderHomeChallenges();
  renderAllChallenges();
  showToast('削除しました');
}

function switchTab(tab) {
  ['home', 'challenges', 'stickers', 'rewards'].forEach(t => {
    document.getElementById(`view-${t}`).classList.toggle('hidden', t !== tab);
  });
  document.querySelectorAll('.nav-btn').forEach(btn => {
    if (btn.dataset.tab === tab) {
      btn.classList.add('text-mimo-mocha');
      btn.classList.remove('text-mimo-muted/60');
    } else {
      btn.classList.remove('text-mimo-mocha');
      btn.classList.add('text-mimo-muted/60');
    }
  });
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, s => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[s]));
}

function toggleScreenshotMode() {
  isScreenshotMode = !isScreenshotMode;
  selectedNbId = null;
  document.body.classList.toggle('screenshot-mode', isScreenshotMode);
  updateScreenshotClipState();
  renderNotebook();
  showToast(isScreenshotMode ? 'スクショモードON' : 'スクショモードを解除しました');
}

window.addEventListener('DOMContentLoaded', () => {
  loadData();
  updateNotebookCleanupPreview();
  renderHeader();
  renderPoints();
  renderHomeChallenges();
  renderAllChallenges();
  renderStickers();
  renderRewards();
  initNotebookCanvasEvents();
  setStickerSubTab('notebook');
  switchTab('home');
});

function exportMimoBackup() {
  saveData();
  const payload = {
    app: 'mimo',
    version: 5,
    exportedAt: new Date().toISOString(),
    data: {}
  };

  Object.entries(STORAGE_KEYS).forEach(([k, storageKey]) => {
    payload.data[storageKey] = localStorage.getItem(storageKey);
  });

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const stamp = getTodayKey();
  a.href = url;
  a.download = `mimo-backup-${stamp}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast('バックアップJSONを保存しました');
}

function triggerImportMimoBackup() {
  const input = document.getElementById('mimo-backup-file');
  if (input) {
    input.value = '';
    input.click();
  }
}

function isValidBackupEntry(key, rawValue) {
  if (typeof rawValue !== 'string') return false;

  if (key === STORAGE_KEYS.POINTS) {
    const num = Number(rawValue);
    return Number.isFinite(num) && Number.isInteger(num);
  }

  try {
    const parsed = JSON.parse(rawValue);
    if (
      key === STORAGE_KEYS.CHALLENGES ||
      key === STORAGE_KEYS.REWARDS ||
      key === STORAGE_KEYS.TICKETS ||
      key === STORAGE_KEYS.NOTEBOOK ||
      key === STORAGE_KEYS.NOTEBOOK_PAGES
    ) {
      return Array.isArray(parsed);
    }
    if (
      key === STORAGE_KEYS.COMPLETED ||
      key === STORAGE_KEYS.STICKERS
    ) {
      return parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed);
    }
    if (key === STORAGE_KEYS.MSG_INDEX) {
      return parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed);
    }
    return true;
  } catch (e) {
    return false;
  }
}

function importMimoBackup(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result || '{}'));
      const dataMap = parsed && parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;

      const validKeys = Object.values(STORAGE_KEYS);
      const entriesToRestore = validKeys
        .filter((key) => Object.prototype.hasOwnProperty.call(dataMap, key) && dataMap[key] !== null)
        .map((key) => [key, String(dataMap[key])])
        .filter(([key, rawValue]) => isValidBackupEntry(key, rawValue));

      if (entriesToRestore.length === 0) {
        showToast('復元できるmimoのバックアップデータがありません');
        return;
      }

      if (!confirm('現在の端末データをバックアップ内容で上書きしますか？')) return;

      entriesToRestore.forEach(([key, rawValue]) => {
        localStorage.setItem(key, rawValue);
      });

      nbHistoryMap = {};
      loadData();
      currentNbMonth = getCurrentMonthKey();
      currentNbPageId = null;
      selectedNbId = null;
      notebookItems = getActiveNotebookPage().items;

      renderHeader();
      renderPoints();
      renderHomeChallenges();
      renderAllChallenges();
      renderStickers();
      renderRewards();
      renderNotebook();
      showToast('バックアップを復元しました');
    } catch (err) {
      console.error('importMimoBackup error:', err);
      showToast('読み込みに失敗しました');
    }
  };
  reader.readAsText(file);
}

function getCleanupCutoffMonthKey(mode) {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth(); // 0-indexed

  if (mode === 'prev-year') {
    return `${y}-01`; // 今年1月未満（＝前年以前）
  }
  const monthsBack = mode === '24m' ? 24 : 12;
  const cutoffDate = new Date(y, m - monthsBack, 1);
  return `${cutoffDate.getFullYear()}-${String(cutoffDate.getMonth() + 1).padStart(2, '0')}`;
}

function getCleanupTargetPages(mode) {
  const cutoff = getCleanupCutoffMonthKey(mode);
  return notebookPages.filter(p => typeof p.month === 'string' && p.month < cutoff);
}

function updateNotebookCleanupPreview() {
  const select = document.getElementById('nb-cleanup-cutoff');
  const label = document.getElementById('nb-cleanup-preview');
  if (!select || !label) return;

  const targets = getCleanupTargetPages(select.value);
  label.textContent = `対象 ${targets.length} ページ`;
}

function openNotebookCleanupModal() {
  const select = document.getElementById('nb-cleanup-cutoff');
  const mode = select ? select.value : 'prev-year';
  const targets = getCleanupTargetPages(mode);

  if (targets.length === 0) {
    showToast('整理対象の古いページはありません');
    return;
  }

  const remainingCount = notebookPages.length - targets.length;
  const cutoff = getCleanupCutoffMonthKey(mode);
  const desc = document.getElementById('nb-cleanup-desc');
  if (desc) {
    desc.textContent = `${cutoff.replace('-', '.')} より前の ${targets.length} ページを削除します（残りは ${remainingCount} ページ）。先にJSONを保存しておくのがおすすめです。`;
  }

  document.getElementById('nb-cleanup-modal').classList.remove('hidden');
}

function closeNotebookCleanupModal() {
  document.getElementById('nb-cleanup-modal').classList.add('hidden');
}

function confirmCleanupNotebookPages() {
  const select = document.getElementById('nb-cleanup-cutoff');
  const mode = select ? select.value : 'prev-year';
  const targets = getCleanupTargetPages(mode);
  if (targets.length === 0) {
    closeNotebookCleanupModal();
    return;
  }

  const targetIds = new Set(targets.map(p => p.id));
  notebookPages = notebookPages.filter(p => !targetIds.has(p.id));
  targetIds.forEach(id => delete nbHistoryMap[id]);

  // 消えたページを開いていた場合は現在月に戻す
  if (targetIds.has(currentNbPageId)) {
    currentNbPageId = null;
    currentNbMonth = getCurrentMonthKey();
  }
  selectedNbId = null;
  notebookItems = getActiveNotebookPage().items;

  saveData();
  closeNotebookCleanupModal();
  updateNotebookCleanupPreview();
  renderNotebook();
  setNbStatus('自動保存済み');
  showToast(`${targets.length}ページを整理しました`);
}