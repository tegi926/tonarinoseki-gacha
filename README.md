# 隣の席ガチャ 〜映画館〜

映画を見る前の運試し！カードパックをタッチして今日の隣の席を占える、スマホ縦型UI・X（Twitter）シェア対応のブラウザゲームです。  
ビルド不要の純粋な静的サイト（HTML / CSS / JavaScript）構成のため、**GitHub Pages** や **Cloudflare Pages** にそのままアップロードするだけで公開できます。

---

## フォルダ構成

```text
tonari-no-seki-gacha/
├── index.html          # メインページ（OGP・Twitter Card設定済み）
├── 404.html            # 存在しないURL用リダイレクト
├── _headers            # Cloudflare Pages 用キャッシュ設定
├── .nojekyll           # GitHub Pages 用（Jekyll処理をスキップ）
├── .gitignore          # 不要ファイルの除外設定
├── README.md           # この説明書
├── css/
│   └── style.css       # スマホ縦型UI・カード演出スタイル
├── js/
│   ├── cards.js        # ★ カード定義（カード追加は基本ここを編集）
│   ├── app.js          # ガチャ抽選・図鑑・画像保存・X投稿処理
│   ├── audio.js        # Web Audio API 効果音
│   ├── export-card.js  # 1080×1620 PNGカード画像生成
│   └── assets-data.js  # file:// 直開き時のフォールバック用
└── assets/
    ├── favicon.svg     # ファビコン
    ├── ogp.jpg         # X等でURL共有した際のサムネイル画像（1200×630）
    └── cards/          # ★ 各カードのイラスト画像置き場
        ├── card_normal.jpg
        ├── card_sniffle.jpg
        ├── card_whisper.jpg
        ├── card_phone.jpg
        └── card_dancer.jpg
```

---

## カードの種類を増やす方法

パック表面の「全◯種」表記や図鑑のコンプリート数（`0/◯`）は `js/cards.js` のカード数から**自動で更新**されます。

1. **画像を配置**  
   新しいカードのイラスト（`.jpg` または `.png`、推奨サイズ `720×720` 前後）を `assets/cards/` に入れます。  
   例: `assets/cards/card_popcorn.jpg`

2. **`js/cards.js` に1ブロック追加**  
   `RAW_CARDS` 配列の末尾に以下のようなオブジェクトを追加します（`no` や `theme` は省略しても自動補完されます）。

   ```js
   {
     id: 'popcorn',
     rarity: 'SR', // 'SSR' | 'UR' | 'SR' | 'R' | 'N'
     title: '上映開始5分でポップコーンを完食する猛者',
     trait: '光速咀嚼マスター',
     stress: '25%',
     subValue: '静寂達成',
     flavor: '本編が始まる前にLサイズを食べ終えるプロ映画ファン。序盤だけ少し香ばしい。',
     xComment: '予告編のうちにLサイズを完食する猛者が隣に来た🍿⚡',
     weight: 18,
     imagePath: 'assets/cards/card_popcorn.jpg'
   }
   ```

---

## 公開方法

### 方法1：Cloudflare Pages で公開する（おすすめ・ドラッグ＆ドロップでも可）
1. Cloudflare ダッシュボード → **Workers & Pages** → **Create** → **Pages** を選択
2. **Git連携**する場合：
   - リポジトリを接続
   - **Build command**: 空欄（ビルド不要）
   - **Build output directory**: `/`（ルート）
3. **直接アップロード**する場合：
   - 「Upload assets」を選び、`tonari-no-seki-gacha` フォルダごとアップロードするだけ！

### 方法2：GitHub Pages で公開する
1. GitHub で新しいリポジトリを作成し、このフォルダの中身をすべてプッシュ（またはWeb上でアップロード）
2. リポジトリの **Settings** → **Pages** を開く
3. **Source** を `Deploy from a branch` にし、Branch で `main` / `/ (root)` を選択して **Save**

---

## X（Twitter）にリンクを貼るときのポイント

公開後のURL（例: `https://example.pages.dev/` や `https://username.github.io/tonari-no-seki-gacha/`）が決まったら、`index.html` の OGPタグにある画像パスを **https:// から始まる絶対URL** に書き換えると、Xにリンクを貼った際に大きなカード画像が確実に表示されます。

```html
<meta property="og:image" content="https://あなたの公開URL/assets/ogp.jpg" />
<meta name="twitter:image" content="https://あなたの公開URL/assets/ogp.jpg" />
```
