/**
 * 隣の席ガチャ映画館 カード定義（全14種・関連動画カード出現率アップ）
 *
 * 【カードを追加・編集したいとき】
 * 1. 画像ファイルを `assets/cards/` に配置する
 * 2. 下の RAW_CARDS 配列に1ブロック追加する（抽選確率・パックの「全◯種」・図鑑総数は自動更新）
 */

const RATING_THEMES = {
  5: {
    accent: '#ffd166',
    accentSoft: 'rgba(255, 209, 102, 0.24)',
    bgTop: '#2b2109',
    bgBottom: '#130f1c'
  },
  3: {
    accent: '#c77dff',
    accentSoft: 'rgba(199, 125, 255, 0.24)',
    bgTop: '#261238',
    bgBottom: '#130d1c'
  },
  2: {
    accent: '#72b6ff',
    accentSoft: 'rgba(114, 182, 255, 0.22)',
    bgTop: '#102238',
    bgBottom: '#110e1c'
  },
  1: {
    accent: '#ff4d79',
    accentSoft: 'rgba(255, 77, 121, 0.24)',
    bgTop: '#320f1e',
    bgBottom: '#130d19'
  }
};

const YOUTUBE_SHORT_URL = 'https://youtube.com/shorts/Dj9G3LopUxo';
const YOUTUBE_CARD_WEIGHT = 3; // 関連動画付きカードの出現倍率（通常カード = 1）

const RAW_CARDS = [
  {
    id: 1,
    assetKey: 'normal',
    name: '終始何のストレスも与えない一般客',
    desc: '上映中ずっと静か。気配すら感じない。今日は大当たり。',
    rating: 5,
    image: 'assets/cards/card_normal.jpg',
    youtube: null
  },
  {
    id: 2,
    assetKey: 'sniffle',
    name: '40秒に一度鼻をすする風邪気味のおじさん',
    desc: '正確なリズムで鼻をすする。クライマックスでも休まない。',
    rating: 2,
    image: 'assets/cards/card_sniffle.jpg',
    youtube: null
  },
  {
    id: 3,
    assetKey: 'whisper',
    name: '上映中に恋人と頻繁にコソコソ話する20代男性',
    desc: '伏線が出るたびに小声で解説が始まる。',
    rating: 1,
    image: 'assets/cards/card_whisper.jpg',
    youtube: null
  },
  {
    id: 4,
    assetKey: 'phone',
    name: 'スマホで定期的に時刻をチェックする女性',
    desc: '暗闇の中で画面が定期的に光る。上映時間は確認済みのはず。',
    rating: 2,
    image: 'assets/cards/card_phone.jpg',
    youtube: YOUTUBE_SHORT_URL
  },
  {
    id: 5,
    assetKey: 'dancer',
    name: 'ダンスシーンに合わせて体を揺らしまくる入れ墨入りのおじさん',
    desc: 'ミュージカル映画では肘掛けまで揺れる。注意しづらい。',
    rating: 3,
    image: 'assets/cards/card_dancer.jpg',
    youtube: null
  },
  {
    id: 6,
    name: 'アメリカの映画館の文化を日本に持ってくる外国籍のおばさん',
    desc: '笑い・拍手・ツッコミを全力で入れてくる。本人は楽しそう。',
    rating: 3,
    image: 'assets/cards/card_06.jpg',
    youtube: null
  },
  {
    id: 7,
    name: 'ビニール袋をシャラシャラ鳴らして上映中に音を立てる30代女性',
    desc: '静かなシーンを狙ったように袋の中を探り始める。',
    rating: 2,
    image: 'assets/cards/card_07.jpg',
    youtube: null
  },
  {
    id: 8,
    name: '自腹でチケット代を払っているのになぜかずっとSNSを見ている、バカ',
    desc: '映画より大事なタイムラインがあるらしい。',
    rating: 1,
    image: 'assets/cards/card_08.jpg',
    youtube: YOUTUBE_SHORT_URL
  },
  {
    id: 9,
    name: 'トイレ目的で何回も視界を遮る若者',
    desc: '字幕の大事なところで目の前を横切る。往復で2回。',
    rating: 2,
    image: 'assets/cards/card_09.jpg',
    youtube: null
  },
  {
    id: 10,
    name: '緊迫したシーンでポップコーンを食べまくる男性',
    desc: '静かな場面ほどボリボリ音が響く。',
    rating: 2,
    image: 'assets/cards/card_10.jpg',
    youtube: null
  },
  {
    id: 11,
    name: '自分の方に足を組んでくるうざいおじさん',
    desc: 'つま先がずっとこちらを向いている。じわじわ侵食してくる。',
    rating: 2,
    image: 'assets/cards/card_11.jpg',
    youtube: null
  },
  {
    id: 12,
    name: '家族と一緒に見ている小学生男子',
    desc: '「次どうなるの？」が止まらない。でも憎めない。',
    rating: 3,
    image: 'assets/cards/card_12.jpg',
    youtube: null
  },
  {
    id: 13,
    name: 'いびきをかいて寝ているおじさん',
    desc: '開始15分で入眠。重低音がスクリーンの音と張り合う。',
    rating: 1,
    image: 'assets/cards/card_13.jpg',
    youtube: null
  },
  {
    id: 14,
    name: '独り言がうるさいおじさん',
    desc: '「やっぱりな」「そう来たか」。全部声に出す。',
    rating: 2,
    image: 'assets/cards/card_14.jpg',
    youtube: null
  }
];

window.GACHA_CARDS = RAW_CARDS.map((card, index) => {
  const id = typeof card.id === 'number' ? card.id : index + 1;
  const paddedNo = String(id).padStart(2, '0');
  const rating = Math.min(5, Math.max(1, Number(card.rating) || 2));
  const stars = '★'.repeat(rating) + '☆'.repeat(5 - rating);

  return {
    id,
    no: `No.${paddedNo}`,
    assetKey: card.assetKey || null,
    name: card.name,
    desc: card.desc || '',
    rating,
    stars,
    image: card.image || `assets/cards/card_${paddedNo}.jpg`,
    youtube: card.youtube || null,
    weight: typeof card.weight === 'number' && card.weight > 0
      ? card.weight
      : (card.youtube ? YOUTUBE_CARD_WEIGHT : 1),
    theme: card.theme || RATING_THEMES[rating] || RATING_THEMES[2]
  };
});
