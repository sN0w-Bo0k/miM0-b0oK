mimo（ミモ）― 小さな頑張りを集める手帳

■ 構成
- index.html      : 画面構造
- css/style.css   : デザイン・レイアウト
- js/storage.js   : localStorage保存と初期データ（mimo_state_v1）
- js/main.js      : 画面遷移・チャレンジ・シールショップ・ごほうびチケット処理
- images/         : 今後の透過PNGシール置き場

■ シール画像の差し替え方法
1. 透過PNG画像を images/ に入れる（例: images/margaret.png）
2. js/storage.js の STICKER_CATALOG 内の該当シールの image に "margaret.png" を設定する。

■ 動作確認・公開
- PCのChromeで index.html を開いて確認可能
- GitHub Pages へアップロードすれば iPhone の Safari でも利用可能（ホーム画面追加対応）