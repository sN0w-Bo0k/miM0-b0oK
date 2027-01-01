const STORAGE_KEYS = {
  POINTS: 'mimo_v5_points',
  CHALLENGES: 'mimo_v5_challenges',
  COMPLETED: 'mimo_v5_completed_today',
  STICKERS: 'mimo_v5_stickers',
  REWARDS: 'mimo_v5_rewards',
  TICKETS: 'mimo_v5_tickets',
  MSG_INDEX: 'mimo_v5_dailyMessageIndex',
  NOTEBOOK: 'mimo_v5_notebook_items',      // 旧形式（自動移行用）
  NOTEBOOK_PAGES: 'mimo_v5_notebook_pages' // 新形式：月別＋複数ページ＋紙面種別
};

const DAILY_MESSAGES = [
  '今日は少しだけでも十分。',
  '昨日より一歩進めたら、それで花丸。',
  'お休みの日も、あなたの大切な一日。',
  '今日もここを開いてくれてありがとう。',
  'できることから、ひとつずつ。',
  '深呼吸ひとつでも、素敵な前進。',
  '完璧じゃなくて大丈夫。今のペースで。',
  '小さな「できた」を、今日もひとつ。',
  '温かい飲み物と一緒に、ひと息どうぞ。',
  '迷ったときは、一番やさしい選択を。',
  'ここまで来ただけで、ちゃんとえらい。',
  '余白のある一日も、悪くないよね。'
];

const SUNDAY_MESSAGES = [
  '今日は休むための日。何もしなくても花丸。',
  '予定を詰め込まない日曜日も、とても贅沢。',
  '明日のことはまだ置いて、今の心地よさを味わおう。',
  'ゆっくり寝たり、好きなものを眺めたりしてね。',
  '心がふっと緩む時間がありますように。'
];

const MONDAY_MESSAGES = [
  '週の始まりは、エンジンを温めるだけで十分。',
  '月曜日は「開いた」だけで百点満点。',
  '全部やろうとしなくてOK。最初の一歩だけ。',
  '少し重たい朝も、あなたのペースで大丈夫。',
  '今週も、小さなごほうびを忘れずに。'
];

const STICKER_CATEGORIES = ['すべて', '植物・花', '動物', 'カフェ・食べ物', '装飾', '宝石', '写真', '文字'];
const STICKER_CATALOG = [
  { id: 's_daisy', icon: '🌼', label: 'マーガレット', category: '植物・花', price: 15, img: 'images/stickers/s_daisy.png' },
  { id: 's_olive', icon: '🌿', label: 'オリーブの枝', category: '植物・花', price: 15, img: 'images/stickers/s_olive.png' },
  { id: 's_tulip', icon: '🌷', label: 'チューリップ', category: '植物・花', price: 20, img: 'images/stickers/s_tulip.png' },
  { id: 's_clover', icon: '🍀', label: 'よつば', category: '植物・花', price: 20, img: 'images/stickers/s_clover.png' },
  { id: 's_carnation', icon: '🌼', label: 'カーネーション', category: '植物・花', price: 20, img: 'images/stickers/s_carnation.png' },
  { id: 's_sweet-pea', icon: '🌼', label: 'スイートピー', category: '植物・花', price: 20, img: 'images/stickers/s_sweet-pea.png' },
  { id: 's_cat', icon: '🐈', label: 'くろねこ', category: '動物', price: 25, img: 'images/stickers/s_cat.png' },
  { id: 's_rabbit', icon: '🐇', label: 'うさぎさん', category: '動物', price: 25, img: 'images/stickers/s_rabbit.png' },
  { id: 's_bird', icon: '🕊️', label: 'ことり', category: '動物', price: 20, img: 'images/stickers/s_bird.png' },
  { id: 's_bear', icon: '🧸', label: 'くまのぬいぐるみ', category: '動物', price: 30, img: 'images/stickers/s_bear.png' },
  { id: 's_coffee', icon: '☕', label: 'カフェラテ', category: 'カフェ・食べ物', price: 15, img: 'images/stickers/s_coffee.png' },
  { id: 's_croissant', icon: '🥐', label: 'クロワッサン', category: 'カフェ・食べ物', price: 20, img: 'images/stickers/s_croissant.png' },
  { id: 's_cake', icon: '🍰', label: 'ショートケーキ', category: 'カフェ・食べ物', price: 30, img: 'images/stickers/s_cake.png' },
  { id: 's_tea', icon: '🫖', label: 'ティーポット', category: 'カフェ・食べ物', price: 25, img: 'images/stickers/s_tea.png' },
  { id: 's_cookie', icon: '🍪', label: 'クッキー', category: 'カフェ・食べ物', price: 20, img: 'images/stickers/s_cookie.png' },
  { id: 's_lemon-tart', icon: '🍋', label: 'レモンタルト', category: 'カフェ・食べ物', price: 25, img: 'images/stickers/s_lemon-tart.png' },
  { id: 's_teacup', icon: '☕', label: '紅茶', category: 'カフェ・食べ物', price: 15, img: 'images/stickers/s_teacup.png' },
  { id: 's_apple-pie', icon: '🍎', label: 'アップルパイ', category: 'カフェ・食べ物', price: 25, img: 'images/stickers/s_apple-pie.png' },
  { id: 's_sugar-pot', icon: '🫖', label: 'シュガーポット', category: 'カフェ・食べ物', price: 20, img: 'images/stickers/s_sugar-pot.png' },
  { id: 's_bonbon-choco_hexagon', icon: '🍫', label: 'ボンボン・ショコラ', category: 'カフェ・食べ物', price: 25, img: 'images/stickers/s_bonbon-choco_hexagon.png' },
  { id: 's_bonbon-choco-heart', icon: '🍫', label: 'ボンボン・ショコラ', category: 'カフェ・食べ物', price: 25, img: 'images/stickers/s_bonbon-choco-heart.png' },
  { id: 's_bonbon-choco-square', icon: '🍫', label: 'ボンボン・ショコラ', category: 'カフェ・食べ物', price: 25, img: 'images/stickers/s_bonbon-choco-square.png' },
  { id: 's_Truffle-choco', icon: '🍫', label: 'トリュフチョコレート', category: 'カフェ・食べ物', price: 25, img: 'images/stickers/s_Truffle-choco.png' },
  { id: 's_stamp', icon: '📮', label: 'お花の切手', category: '装飾', price: 20, img: 'images/stickers/s_stamp.png' },
  { id: 's_letter', icon: '💌', label: 'シーリング手紙', category: '装飾', price: 25, img: 'images/stickers/s_letter.png' },
  { id: 's_ribbon', icon: '🎀', label: 'サテンリボン', category: '装飾', price: 15, img: 'images/stickers/s_ribbon.png' },
  { id: 's_train_ticket', icon: '🎫', label: '列車のチケット', category: '装飾', price: 20, img: 'images/stickers/s_train_ticket.png' },
  { id: 's_garnet', icon: '💎', label: 'ガーネット', category: '宝石', price: 30, img: 'images/stickers/s_garnet.png' },
  { id: 's_amethyst', icon: '💎', label: 'アメジスト', category: '宝石', price: 30, img: 'images/stickers/s_amethyst.png' },
  { id: 's_aquamarine', icon: '💎', label: 'アクアマリン', category: '宝石', price: 30, img: 'images/stickers/s_aquamarine.png' },
  { id: 's_diamond', icon: '💎', label: 'ダイヤモンド', category: '宝石', price: 30, img: 'images/stickers/s_diamond.png' },
  { id: 's_emerald', icon: '💎', label: 'エメラルド', category: '宝石', price: 30, img: 'images/stickers/s_emerald.png' },
  { id: 's_moonstone', icon: '💎', label: 'ムーンストーン', category: '宝石', price: 30, img: 'images/stickers/s_moonstone.png' },
  { id: 's_ruby', icon: '💎', label: 'ルビー', category: '宝石', price: 30, img: 'images/stickers/s_ruby.png' },
  { id: 's_peridot', icon: '💎', label: 'ペリドット', category: '宝石', price: 30, img: 'images/stickers/s_peridot.png' },
  { id: 's_blue-sapphire', icon: '💎', label: 'ブルーサファイア', category: '宝石', price: 30, img: 'images/stickers/s_blue-sapphire.png' },
  { id: 's_opal', icon: '💎', label: 'オパール', category: '宝石', price: 30, img: 'images/stickers/s_opal.png' },
  { id: 's_topaz', icon: '💎', label: 'トパーズ', category: '宝石', price: 30, img: 'images/stickers/s_topaz.png' },
  { id: 's_turquoise', icon: '💎', label: 'ターコイズ', category: '宝石', price: 30, img: 'images/stickers/s_turquoise.png' },
  { id: 's_photo_Caffe-latte', icon: '📷', label: 'フォトシール（カフェラテ）', category: '写真', price: 30, img: 'images/stickers/s_photo_Caffe-latte.png' },
  { id: 's_photo_evening-sky', icon: '📷', label: 'フォトシール（夕空）', category: '写真', price: 30, img: 'images/stickers/s_photo_evening-sky.png' },
  { id: 's_photo_by-the-window', icon: '📷', label: 'フォトシール（窓辺）', category: '写真', price: 30, img: 'images/stickers/s_photo_by-the-window.png' },
  { id: 's_photo_flower-field', icon: '📷', label: 'フォトシール（花畑）', category: '写真', price: 30, img: 'images/stickers/s_photo_flower-field.png' },
  { id: 's_photo_beach', icon: '📷', label: 'フォトシール（浜辺）', category: '写真', price: 30, img: 'images/stickers/s_photo_beach.png' },
  { id: 's_photo_film', icon: '📷', label: 'フィルム', category: '写真', price: 35, img: 'images/stickers/s_photo_film.png' },
  { id: 's_photo_flower', icon: '📷', label: 'フォトシール（お花）', category: '写真', price: 30, img: 'images/stickers/s_photo_flower.png' },
  { id: 's_photo_hill', icon: '📷', label: 'フォトシール（丘）', category: '写真', price: 30, img: 'images/stickers/s_photo_hill.png' },
  { id: 's_photo_rose', icon: '📷', label: 'フォトシール（ばら）', category: '写真', price: 30, img: 'images/stickers/s_photo_rose.png' },
  { id: 's_t_memories', icon: '🖊️', label: 'MEMORIES', category: '文字', price: 15, img: 'images/stickers/s_t_memories.png' },
  { id: 's_t_snapshot', icon: '🖊️', label: 'SNAPSHOT', category: '文字', price: 15, img: 'images/stickers/s_t_snapshot.png' },
  { id: 's_t_todays-story', icon: '🖊️', label: 'TODAY\'S STORY', category: '文字', price: 15, img: 'images/stickers/s_t_todays-story.png' }
];

/* コラージュ素材（マステ・タグ・クラフト紙・英字新聞） */
const COLLAGE_CATALOG = [
  { id: 'm_olive', kind: 'tape_olive', label: 'オリーブ斜線マステ', img: 'images/collage/m_olive.png' },
  { id: 'm_terra', kind: 'tape_terra', label: 'テラコッタ水玉マステ', img: 'images/collage/m_terra.png' },
  { id: 'tag_kraft', kind: 'tag', label: 'クラフト値札タグ', text: 'NOTE NO.01', img: 'images/collage/tag_kraft.png' },
  { id: 'p_kraft', kind: 'kraft', label: 'クラフト紙の切れ端', text: 'KEEP GOING', img: 'images/collage/p_kraft.png' },
  { id: 'p_news', kind: 'newspaper', label: '英字新聞の切り抜き', headline: 'THE DAILY MIMO', body: 'Quiet mornings & small victories.', img: 'images/collage/p_news.png' },

  // 追加：透過PNGコラージュ素材（既存SVGは維持）
  { id: 'c_stamp_h', kind: 'image', label: '英国切手（横）', img: 'images/collage/c_postage-stamp_h.png', maxW: 110, maxH: 70 },
  { id: 'c_stamp_v', kind: 'image', label: '英国切手（縦）', img: 'images/collage/c_postage-stamp_v.png', maxW: 70, maxH: 110 },
  { id: 'c_price_tag', kind: 'image', label: 'ヴィンテージ値札', img: 'images/collage/c_price-tag.png', maxW: 100, maxH: 130 },
  { id: 'c_kraft-paper', kind: 'image', label: 'クラフト紙', img: 'images/collage/c_kraft-paper.png', maxW: 170, maxH: 130, imgClass: 'nb-blend-multiply' },
  { id: 'c_news_png', kind: 'image', label: '新聞切り抜き（PNG）', img: 'images/collage/c_newspaper.png', maxW: 170, maxH: 130, imgClass: 'nb-blend-multiply' },
  { id: 'c_lace-paper_circle_l', kind: 'image', label: 'レースペーパー（丸）', img: 'images/collage/c_lace-paper_circle_l.png', maxW: 150, maxH: 150 },
  { id: 'c_lace-paper_corner', kind: 'image', label: 'レースペーパー（角）', img: 'images/collage/c_lace-paper_corner.png', maxW: 80, maxH: 80 },
  { id: 'c_lace-paper_ellipse', kind: 'image', label: 'レースペーパー（楕円）', img: 'images/collage/c_lace-paper_ellipse.png', maxW: 150, maxH: 150 },
  { id: 'c_ticket_h', kind: 'image', label: 'チケット（横）', img: 'images/collage/c_ticket_h.png', maxW: 130, maxH: 130 },
  { id: 'c_ticket_v', kind: 'image', label: 'チケット（縦）', img: 'images/collage/c_ticket_v.png', maxW: 130, maxH: 130 },
  { id: 'c_m_checked', kind: 'image', label: 'ピンクチェックマステ', img: 'images/collage/c_m_checked.png', maxW: 130, maxH: 25, imgClass: 'nb-blend-multiply' },
  { id: 'c_m_cherry', kind: 'image', label: '桜マステ', img: 'images/collage/c_m_cherry.png', maxW: 130, maxH: 25, imgClass: 'nb-blend-multiply' },
  { id: 'c_m_flower', kind: 'image', label: 'お花マステ', img: 'images/collage/c_m_flower.png', maxW: 130, maxH: 25, imgClass: 'nb-blend-multiply' },
  { id: 'c_m_grid', kind: 'image', label: 'ブラウン格子柄マステ', img: 'images/collage/c_m_grid.png', maxW: 130, maxH: 25, imgClass: 'nb-blend-multiply' },
  { id: 'c_m_striped', kind: 'image', label: '3色ストライプマステ', img: 'images/collage/c_m_striped.png', maxW: 130, maxH: 25, imgClass: 'nb-blend-multiply' }
];

/* 英国風・レトロスタンプ（すべて英語＋日付入り） */
const STAMP_CATALOG = [
  { id: 'st_rect_archive', shape: 'rect', label: 'ARCHIVED', sub: 'LONDON · EST. 1924', color: '#3E332B' },
  { id: 'st_frame_classic', shape: 'frame', label: 'WELL DONE', sub: 'SMALL STEPS', color: '#C87F65' },
  { id: 'st_text_only', shape: 'text', label: 'Take It Easy', sub: 'MIMO EDITION', color: '#5E6A52' },
  { id: 'st_post_wave', shape: 'wave', label: 'MIMO POST', sub: 'GREAT BRITAIN', color: '#8C7A78' }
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
