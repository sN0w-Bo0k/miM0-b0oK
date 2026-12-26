const STORAGE_KEYS = {
  POINTS: 'mimo_v5_points',
  CHALLENGES: 'mimo_v5_challenges',
  COMPLETED: 'mimo_v5_completed_today',
  STICKERS: 'mimo_v5_stickers',
  REWARDS: 'mimo_v5_rewards',
  TICKETS: 'mimo_v5_tickets',
  MSG_INDEX: 'mimo_v5_dailyMessageIndex',
  NOTEBOOK: 'mimo_v5_notebook_items'
};

const DAILY_MESSAGES = [
  '今日は少しだけでも十分。',
  '昨日より一歩進めたら、それで花丸。',
  'お休みの日も、あなたの大切な一日。',
  '今日もここを開いてくれてありがとう。',
  'できることから、ひとつずつ。',
  '深呼吸ひとつでも、素敵な前進。'
];

const STICKER_CATEGORIES = ['すべて', '植物・花', '動物', 'カフェ・食べ物', '装飾'];
const STICKER_CATALOG = [
  { id: 's_daisy', icon: '🌼', label: 'マーガレット', category: '植物・花', price: 15 },
  { id: 's_olive', icon: '🌿', label: 'オリーブの枝', category: '植物・花', price: 15 },
  { id: 's_tulip', icon: '🌷', label: 'チューリップ', category: '植物・花', price: 20 },
  { id: 's_clover', icon: '🍀', label: 'よつば', category: '植物・花', price: 20 },
  { id: 's_cat', icon: '🐈', label: 'くろねこ', category: '動物', price: 25 },
  { id: 's_rabbit', icon: '🐇', label: 'うさぎさん', category: '動物', price: 25 },
  { id: 's_bird', icon: '🕊️', label: 'しろい小鳥', category: '動物', price: 20 },
  { id: 's_bear', icon: '🧸', label: 'くまのぬいぐるみ', category: '動物', price: 30 },
  { id: 's_coffee', icon: '☕', label: 'カフェラテ', category: 'カフェ・食べ物', price: 15 },
  { id: 's_croissant', icon: '🥐', label: 'クロワッサン', category: 'カフェ・食べ物', price: 20 },
  { id: 's_cake', icon: '🍰', label: 'ショートケーキ', category: 'カフェ・食べ物', price: 30 },
  { id: 's_tea', icon: '🫖', label: 'ティーポット', category: 'カフェ・食べ物', price: 25 },
  { id: 's_stamp', icon: '📮', label: 'あかい切手', category: '装飾', price: 20 },
  { id: 's_letter', icon: '💌', label: 'シーリング手紙', category: '装飾', price: 25 },
  { id: 's_ribbon', icon: '🎀', label: 'サテンリボン', category: '装飾', price: 15 }
];

const STAMP_CATALOG = [
  { id: 'st_hanamaru', label: '花丸', sub: 'GOOD JOB', color: '#C87F65' },
  { id: 'st_nice', label: 'えらい！', sub: 'WELL DONE', color: '#5E6A52' },
  { id: 'st_rest', label: 'おやすみ', sub: 'TAKE A REST', color: '#8C7A78' },
  { id: 'st_post', label: 'MIMO POST', sub: 'SMALL STEPS', color: '#A68966' }
];

const DEFAULT_CHALLENGES = [
  { id: 'c1', title: '白湯を飲む', frequency: '毎日', points: 5, note: '一口だけでもOK', paused: false },
  { id: 'c2', title: '5分だけストレッチ', frequency: '毎日', points: 10, note: '肩を回すだけでも◎', paused: false },
  { id: 'c3', title: '机の上を少し片付ける', frequency: '不定期', points: 10, note: 'コップを1つ下げるなど', paused: false },
  { id: 'c4', title: '好きな飲み物でひと息つく', frequency: '週に数回', points: 5, note: 'ほっとする時間', paused: false }
];

const DEFAULT_REWARDS = [
  { id: 'r1', title: '好きなお菓子を1つ買う', cost: 20, note: 'コンビニスイーツもOK' },
  { id: 'r2', title: '入浴剤を入れてゆっくり温まる', cost: 30, note: 'お気に入りの香りで' },
  { id: 'r3', title: 'カフェで好きなドリンクを頼む', cost: 50, note: '自分だけのひととき' }
];
