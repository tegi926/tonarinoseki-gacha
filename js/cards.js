/**
 * 隣の席ガチャ 〜映画館〜 カード定義
 *
 * 【カードを追加したいとき】
 * 1. 画像ファイルを `assets/cards/` に入れる（例: assets/cards/card_popcorn.jpg）
 * 2. 下の RAW_CARDS 配列に1ブロック追加する（id は重複しない英数字）
 * 3. `no` や `theme` は省略してもレアリティに応じて自動設定されます！
 */

const RARITY_DEFAULTS = {
  SSR: {
    rarityLabel: 'SSR 神席',
    verdict: '本日の座席運：奇跡の大当たり！',
    subLabel: '映画没入度',
    theme: {
      accent: '#ffd166',
      accentSoft: 'rgba(255, 209, 102, 0.22)',
      border: '#ffd166',
      bgTop: '#2b2109',
      bgBottom: '#130f1c'
    }
  },
  UR: {
    rarityLabel: 'UR 激レア',
    verdict: '本日の座席運：予測不能の特殊回！',
    subLabel: 'インパクト',
    theme: {
      accent: '#c77dff',
      accentSoft: 'rgba(199, 125, 255, 0.25)',
      border: '#d18cff',
      bgTop: '#28113b',
      bgBottom: '#130d1c'
    }
  },
  SR: {
    rarityLabel: 'SR 要警戒',
    verdict: '本日の座席運：凶（集中力ブレイカー）',
    subLabel: '警戒レベル',
    theme: {
      accent: '#ff4d79',
      accentSoft: 'rgba(255, 77, 121, 0.24)',
      border: '#ff4d79',
      bgTop: '#320f1e',
      bgBottom: '#130d19'
    }
  },
  R: {
    rarityLabel: 'R クセ強',
    verdict: '本日の座席運：小吉（地味に気になる）',
    subLabel: '気になる度',
    theme: {
      accent: '#72b6ff',
      accentSoft: 'rgba(114, 182, 255, 0.22)',
      border: '#5fa4f2',
      bgTop: '#102238',
      bgBottom: '#110e1c'
    }
  },
  N: {
    rarityLabel: 'N 日常枠',
    verdict: '本日の座席運：中吉（まあまあ平和）',
    subLabel: '平和度',
    theme: {
      accent: '#64dfdf',
      accentSoft: 'rgba(100, 223, 223, 0.22)',
      border: '#64dfdf',
      bgTop: '#0d2930',
      bgBottom: '#100e1c'
    }
  }
};

const RAW_CARDS = [
  {
    id: 'normal',
    no: 'No.01',
    rarity: 'SSR',
    rarityLabel: 'SSR 神席',
    verdict: '本日の座席運：奇跡の大当たり！',
    title: '終始何のストレスも与えない一般客',
    trait: '存在感ゼロの守護神',
    stress: '0%',
    subLabel: '映画没入度',
    subValue: 'MAX',
    flavor:
      '物音ひとつ立てず、ポップコーンは予告編のうちに完食し、エンドロール終了まで微動だにしない伝説の隣人。今日の映画は120%楽しめる神回確定。',
    xComment: '神引き！！終始無音・無振動の理想的な隣人に出会えた🍿✨ 今日の映画は大優勝確定！',
    weight: 12,
    imagePath: 'assets/cards/card_normal.jpg'
  },
  {
    id: 'sniffle',
    no: 'No.02',
    rarity: 'R',
    rarityLabel: 'R 地味ダメージ',
    verdict: '本日の座席運：小吉（音に注意）',
    title: '40秒に1度鼻をすする風邪気味のおじさん',
    trait: '定期スンスン・メトロノーム',
    stress: '55%',
    subLabel: '規則性',
    subValue: '40秒周期',
    flavor:
      '静かな感動シーンに限って響く「……ズズッ」。40秒という絶妙な間隔が次のスンスンを意識させてしまい、気づけば映画より秒数を数えている。',
    xComment: '40秒ごとに「ズズッ」が来るため、クライマックスでも頭の中で秒数をカウントしてしまう…🤧',
    weight: 24,
    imagePath: 'assets/cards/card_sniffle.jpg'
  },
  {
    id: 'whisper',
    no: 'No.03',
    rarity: 'SR',
    rarityLabel: 'SR 要警戒',
    verdict: '本日の座席運：凶（集中力ブレイカー）',
    title: '上映中に恋人と頻繁にコソコソ話する20代男性',
    trait: 'リアルタイム副音声カップル',
    stress: '80%',
    subLabel: 'ネタバレ危険度',
    subValue: 'HIGH',
    flavor:
      '「今のヤバくない？」「あれ黒幕じゃね？」本人は小声のつもりだが、隣の席には副音声レベルで丸聞こえ。恋人のリアクションまでセットで届く。',
    xComment: '頼むから感想は上映後にしてくれ…！リアルタイム解説付きの隣席を引いてしまった🫠',
    weight: 22,
    imagePath: 'assets/cards/card_whisper.jpg'
  },
  {
    id: 'phone',
    no: 'No.04',
    rarity: 'R',
    rarityLabel: 'R 視界ジャック',
    verdict: '本日の座席運：末吉（閃光注意）',
    title: 'スマホで定期的に時刻をチェックする女性',
    trait: '闇夜を照らす最大輝度',
    stress: '65%',
    subLabel: '画面の眩しさ',
    subValue: '1000ニト',
    flavor:
      'シリアスな暗転シーンに突如放たれる有機ELの閃光。あと何分で終わるのか気になりすぎて、視界の端で何度も通知バナーが主張してくる。',
    xComment: '暗い館内で突然の最大輝度スマホ！残り時間より今のシーンに集中したい…📱⚡',
    weight: 24,
    imagePath: 'assets/cards/card_phone.jpg',
    theme: {
      accent: '#64dfdf',
      accentSoft: 'rgba(100, 223, 223, 0.22)',
      border: '#64dfdf',
      bgTop: '#0d2930',
      bgBottom: '#100e1c'
    }
  },
  {
    id: 'dancer',
    no: 'No.05',
    rarity: 'UR',
    rarityLabel: 'UR 物理振動',
    verdict: '本日の座席運：大凶か神回か（4DX）',
    title: 'ダンスシーンに合わせて身体を揺らしまくる刺青入りのおじさん',
    trait: '4DX非対応の重低音ダンサー',
    stress: '35%',
    subLabel: '座席振動',
    subValue: '4DX級',
    flavor:
      'インド映画やミュージカルのダンスシーンが来ると誰よりもノリノリで座席ごと揺らしてくる。見た目は超ワイルドだが映画への愛が純粋すぎて憎めない。',
    xComment: '通常上映なのに座席が勝手に4DX化した🕺🔥 見た目は怖いのにノリが最高すぎて逆に好き！',
    weight: 18,
    imagePath: 'assets/cards/card_dancer.jpg'
  }
];

window.GACHA_CARDS = RAW_CARDS.map((card, index) => {
  const rarity = card.rarity || 'R';
  const defaults = RARITY_DEFAULTS[rarity] || RARITY_DEFAULTS.R;
  const paddedNo = String(index + 1).padStart(2, '0');

  return {
    id: card.id,
    no: card.no || `No.${paddedNo}`,
    rarity,
    rarityLabel: card.rarityLabel || defaults.rarityLabel,
    verdict: card.verdict || defaults.verdict,
    title: card.title,
    trait: card.trait || '映画館の住人',
    stress: card.stress || '50%',
    subLabel: card.subLabel || defaults.subLabel,
    subValue: card.subValue || '普通',
    flavor: card.flavor || '',
    xComment: card.xComment || `今日の隣の席は「${card.title}」だった！🎬`,
    weight: typeof card.weight === 'number' && card.weight > 0 ? card.weight : 10,
    imagePath: card.imagePath || `assets/cards/card_${card.id}.jpg`,
    theme: card.theme || defaults.theme
  };
});
