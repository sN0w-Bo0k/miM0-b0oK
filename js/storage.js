const MIMO_STORAGE_KEY = "mimo_state_v1";

const DEFAULT_CHALLENGES = [
  { id: "c1", title: "白湯を飲む", note: "一口だけでもOK", freq: "毎日", points: 5, paused: false },
  { id: "c2", title: "5分だけストレッチ", note: "肩を回すだけでも◎", freq: "毎日", points: 10, paused: false },
  { id: "c3", title: "机の上を少し片付ける", note: "コップを1つ下げるなど", freq: "不定期", points: 10, paused: false },
  { id: "c4", title: "好きな飲み物でひと息つく", note: "ほっとする時間", freq: "週に数回", points: 5, paused: false },
];

const DEFAULT_REWARDS = [
  { id: "r1", title: "好きなお菓子を1つ買う", note: "コンビニスイーツもOK", cost: 20 },
  { id: "r2", title: "入浴剤を入れてゆっくり温まる", note: "お気に入りの香りで", cost: 30 },
  { id: "r3", title: "カフェで好きなドリンクを頼む", note: "自分だけのひととき", cost: 50 },
];

const STICKER_CATALOG = [
  { id: "s1", name: "マーガレット", category: "植物・花", price: 15, emoji: "🌼", image: "" },
  { id: "s2", name: "オリーブの枝", category: "植物・花", price: 15, emoji: "🌿", image: "" },
  { id: "s3", name: "チューリップ", category: "植物・花", price: 20, emoji: "🌷", image: "" },
  { id: "s4", name: "よつば", category: "植物・花", price: 20, emoji: "🍀", image: "" },
  { id: "s5", name: "ラベンダー", category: "植物・花", price: 25, emoji: "💐", image: "" },
  { id: "s6", name: "ねむりねこ", category: "動物", price: 20, emoji: "🐱", image: "" },
  { id: "s7", name: "こぐま", category: "動物", price: 20, emoji: "🧸", image: "" },
  { id: "s8", name: "うさぎ", category: "動物", price: 25, emoji: "🐰", image: "" },
  { id: "s9", name: "ことり", category: "動物", price: 25, emoji: "🐦", image: "" },
  { id: "s10", name: "コーヒー", category: "カフェ・食べ物", price: 15, emoji: "☕", image: "" },
  { id: "s11", name: "クロワッサン", category: "カフェ・食べ物", price: 20, emoji: "🥐", image: "" },
  { id: "s12", name: "いちごタルト", category: "カフェ・食べ物", price: 25, emoji: "🥧", image: "" },
  { id: "s13", name: "あかい切手", category: "装飾", price: 20, emoji: "📮", image: "" },
  { id: "s14", name: "シーリング手紙", category: "装飾", price: 25, emoji: "💌", image: "" },
  { id: "s15", name: "サテンリボン", category: "装飾", price: 15, emoji: "🎀", image: "" },
];

const DAILY_MESSAGES = [
  "今日は少しだけでも十分。",
  "昨日より一歩進めたら、それで花丸。",
  "お休みの日も、あなたの大切な一日。",
  "今日もここを開いてくれてありがとう。",
];

function createDefaultState() {
  return {
    points: 20,
    challenges: DEFAULT_CHALLENGES,
    completedToday: [],
    rewards: DEFAULT_REWARDS,
    ownedStickers: ["s1", "s2", "s13"],
    recentStickers: ["s13", "s2", "s1"],
    tickets: [],
    ticketSeq: 1,
  };
}

const mimoStorage = {
  load() {
    try {
      const raw = localStorage.getItem(MIMO_STORAGE_KEY);
      if (!raw) return createDefaultState();
      return { ...createDefaultState(), ...JSON.parse(raw) };
    } catch (e) {
      console.error("mimo storage load error:", e);
      return createDefaultState();
    }
  },
  save(state) {
    try {
      localStorage.setItem(MIMO_STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error("mimo storage save error:", e);
    }
  },
};