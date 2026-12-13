/**
 * 隣の席ガチャ映画館 メインロジック（仕様書 v0.3 準拠）
 * - 全14種均等確率抽選
 * - 1日1回制限（localStorage キー: "tonariGacha"、端末時刻 0:00 切り替え）
 * - YouTube 関連動画リンク（No.04 / No.08）
 * - カード画像保存（Canvas PNG + 長押し保存モーダル）
 * - X 共有（スマホHTTPS時は Web Share API 優先、非対応時は専用モーダル）
 */
(function () {
  const DAILY_STORAGE_KEY = 'tonariGacha';
  const COLLECTION_STORAGE_KEY = 'tonari_seki_gacha_collection_v2';

  const stagePack = document.getElementById('stage-pack');
  const stageReveal = document.getElementById('stage-reveal');
  const boosterPack = document.getElementById('booster-pack');
  const packSparks = document.getElementById('pack-sparks');
  const packEdition = document.getElementById('pack-edition');

  const tradingCard = document.getElementById('trading-card');
  const cardNo = document.getElementById('card-no');
  const cardRating = document.getElementById('card-rating');
  const cardBadgeNew = document.getElementById('card-badge-new');
  const cardArt = document.getElementById('card-art');
  const cardTitle = document.getElementById('card-title');
  const cardFlavor = document.getElementById('card-flavor');
  const revealVerdict = document.getElementById('reveal-verdict');

  const youtubeBox = document.getElementById('youtube-box');
  const btnYoutube = document.getElementById('btn-youtube');

  const btnSave = document.getElementById('btn-save');
  const btnShareX = document.getElementById('btn-share-x');
  const btnSound = document.getElementById('btn-sound');
  const soundIcon = document.getElementById('sound-icon');
  const btnZukan = document.getElementById('btn-zukan');
  const zukanCount = document.getElementById('zukan-count');

  const modalZukan = document.getElementById('modal-zukan');
  const zukanModalCount = document.getElementById('zukan-modal-count');
  const zukanGrid = document.getElementById('zukan-grid');
  const btnCloseZukan = document.getElementById('btn-close-zukan');

  const modalSave = document.getElementById('modal-save');
  const savePreviewImg = document.getElementById('save-preview-img');
  const btnCloseSave = document.getElementById('btn-close-save');
  const btnDownloadAgain = document.getElementById('btn-download-again');
  const btnNativeShare = document.getElementById('btn-native-share');

  const modalXShare = document.getElementById('modal-x-share');
  const xSharePreview = document.getElementById('x-share-preview');
  const btnCloseXShare = document.getElementById('btn-close-x-share');
  const btnCopyXText = document.getElementById('btn-copy-x-text');
  const btnNativeShareFromX = document.getElementById('btn-native-share-from-x');
  const btnOpenXWeb = document.getElementById('btn-open-x-web');

  const toastEl = document.getElementById('toast');

  let isOpening = false;
  let currentCard = null;
  let currentPngDataUrl = null;
  let toastTimer = null;

  if (window.location.protocol === 'file:') {
    const s = document.createElement('script');
    s.src = 'js/assets-data.js';
    document.head.appendChild(s);
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2400);
  }

  function getTodayLocalDate() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function loadDailyRecord() {
    try {
      const raw = localStorage.getItem(DAILY_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.date === 'string' && typeof parsed.cardId === 'number') {
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  }

  function saveDailyRecord(cardId) {
    try {
      localStorage.setItem(
        DAILY_STORAGE_KEY,
        JSON.stringify({ date: getTodayLocalDate(), cardId })
      );
    } catch {
      // localStorage が使えない環境では例外を握りつぶして動かす
    }
  }

  function getCardImageSrc(card) {
    if (
      window.location.protocol === 'file:' &&
      card.assetKey &&
      window.CARD_ASSETS &&
      window.CARD_ASSETS[card.assetKey]
    ) {
      return window.CARD_ASSETS[card.assetKey];
    }
    return card.image;
  }

  function loadCollection() {
    try {
      const raw = localStorage.getItem(COLLECTION_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return [];
      const validIds = new Set(window.GACHA_CARDS.map((c) => c.id));
      return parsed.filter((id) => validIds.has(id));
    } catch {
      return [];
    }
  }

  function saveCollection(ids) {
    try {
      localStorage.setItem(COLLECTION_STORAGE_KEY, JSON.stringify(ids));
    } catch {
      // Ignore storage errors
    }
  }

  function syncCardTotals() {
    const total = window.GACHA_CARDS.length;
    if (packEdition) {
      packEdition.textContent = `CINEMA EDITION / 全${total}種`;
    }
    const owned = loadCollection();
    zukanCount.textContent = `${owned.length}/${total}`;
    zukanModalCount.textContent = `${owned.length}/${total}`;
  }

  function pickUniformCard() {
    const cards = window.GACHA_CARDS;
    const index = Math.floor(Math.random() * cards.length);
    return cards[index];
  }

  function spawnSparks() {
    packSparks.innerHTML = '';
    for (let i = 0; i < 16; i++) {
      const spark = document.createElement('span');
      spark.className = 'spark';
      const angle = (Math.PI * 2 * i) / 16 + Math.random() * 0.2;
      const dist = 90 + Math.random() * 90;
      spark.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
      spark.style.setProperty('--ty', `${Math.sin(angle) * dist}px`);
      spark.style.background = i % 2 === 0 ? '#ffd166' : '#ff3b5c';
      packSparks.appendChild(spark);
    }
  }

  function applyCardTheme(card) {
    tradingCard.style.setProperty('--card-accent', card.theme.accent);
    tradingCard.style.setProperty('--card-accent-soft', card.theme.accentSoft);
    tradingCard.style.setProperty('--card-bg-top', card.theme.bgTop);
    tradingCard.style.setProperty('--card-bg-bottom', card.theme.bgBottom);
  }

  function showResultScreen(card, options = {}) {
    const { isNew = false, alreadyDrawn = false, skipAnimation = false } = options;
    currentCard = card;
    currentPngDataUrl = null;

    applyCardTheme(card);
    revealVerdict.textContent = alreadyDrawn
      ? '今日のあなたの隣の席は（抽選済み）'
      : '今日のあなたの隣の席は……';

    cardNo.textContent = card.no;
    cardRating.textContent = `快適度 ${card.stars}`;
    cardBadgeNew.hidden = !isNew;
    cardArt.src = getCardImageSrc(card);
    cardArt.alt = card.name;
    cardTitle.textContent = card.name;
    cardFlavor.textContent = card.desc;

    if (card.youtube) {
      btnYoutube.href = card.youtube;
      youtubeBox.hidden = false;
    } else {
      youtubeBox.hidden = true;
    }

    stagePack.classList.remove('is-active');
    stagePack.hidden = true;
    stageReveal.hidden = false;
    stageReveal.classList.add('is-active');

    if (skipAnimation) {
      tradingCard.style.animation = 'none';
    } else {
      tradingCard.style.animation = 'none';
      void tradingCard.offsetWidth;
      tradingCard.style.animation = '';
    }
  }

  function openPack() {
    if (isOpening) return;
    isOpening = true;

    window.gachaAudio.playPackTear();
    boosterPack.classList.add('is-opening');

    setTimeout(() => {
      spawnSparks();
      boosterPack.classList.remove('is-opening');
      boosterPack.classList.add('is-burst');
    }, 460);

    setTimeout(() => {
      const drawn = pickUniformCard();
      saveDailyRecord(drawn.id);

      const collection = loadCollection();
      const isNew = !collection.includes(drawn.id);
      if (isNew) {
        collection.push(drawn.id);
        saveCollection(collection);
        syncCardTotals();
      }

      showResultScreen(drawn, { isNew, alreadyDrawn: false, skipAnimation: false });
      window.gachaAudio.playReveal(drawn.rating);

      boosterPack.classList.remove('is-burst');
      packSparks.innerHTML = '';
      isOpening = false;
    }, 800);
  }

  function triggerPngDownload(dataUrl, filename) {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function dataUrlToFile(dataUrl, filename) {
    const parts = dataUrl.split(',');
    const mime = parts[0].match(/:(.*?);/)[1];
    const bstr = atob(parts[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, { type: mime });
  }

  async function ensureCardPng() {
    if (!currentCard) return null;
    if (!currentPngDataUrl) {
      currentPngDataUrl = await window.exportCardPng(currentCard, getCardImageSrc(currentCard));
    }
    return currentPngDataUrl;
  }

  async function handleSaveImage() {
    if (!currentCard) return;
    btnSave.disabled = true;
    try {
      const dataUrl = await ensureCardPng();
      const paddedNo = String(currentCard.id).padStart(2, '0');
      const filename = `tonari-gacha-no${paddedNo}.png`;

      triggerPngDownload(dataUrl, filename);
      savePreviewImg.src = dataUrl;

      let canFileShare = false;
      try {
        const testFile = dataUrlToFile(dataUrl, filename);
        canFileShare = !!(navigator.canShare && navigator.canShare({ files: [testFile] }));
      } catch {
        canFileShare = false;
      }
      btnNativeShare.hidden = !canFileShare;
      modalSave.hidden = false;
      showToast('カード画像を生成しました！');
    } catch (err) {
      console.error(err);
      showToast('画像の生成に失敗しました');
    } finally {
      btnSave.disabled = false;
    }
  }

  async function handleNativeShare() {
    if (!currentCard) return;
    try {
      const dataUrl = await ensureCardPng();
      const paddedNo = String(currentCard.id).padStart(2, '0');
      const filename = `tonari-gacha-no${paddedNo}.png`;
      const file = dataUrlToFile(dataUrl, filename);
      const text = buildShareText(currentCard);

      await navigator.share({
        title: '隣の席ガチャ映画館',
        text,
        files: [file]
      });
    } catch (err) {
      if (err && err.name !== 'AbortError') {
        showToast('この環境では画像付きシェアに対応していません');
      }
    }
  }

  function getShareGameUrl() {
    return window.location.href.startsWith('http')
      ? `${window.location.origin}${window.location.pathname}`
      : '';
  }

  function buildShareText(card) {
    const gameUrl = getShareGameUrl();
    const lines = [
      '今日の隣の席は…',
      `【${card.no} ${card.name}】でした🎬`,
      'あなたの隣は誰?'
    ];
    if (gameUrl) lines.push(gameUrl);
    lines.push('#隣の席ガチャ映画館');
    return lines.join('\n');
  }

  function buildXIntentUrl(card) {
    const text = `今日の隣の席は…\n【${card.no} ${card.name}】でした🎬\nあなたの隣は誰?`;
    const gameUrl = getShareGameUrl();
    const params = new URLSearchParams();
    params.set('text', text);
    if (gameUrl) params.set('url', gameUrl);
    params.set('hashtags', '隣の席ガチャ映画館');
    return `https://x.com/intent/post?${params.toString()}`;
  }

  function isMobileDevice() {
    return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  }

  function openXShareModal(card) {
    xSharePreview.textContent = buildShareText(card);
    btnOpenXWeb.href = buildXIntentUrl(card);
    btnNativeShareFromX.hidden = typeof navigator.share !== 'function';
    modalXShare.hidden = false;
  }

  async function handleShareX() {
    if (!currentCard) return;
    const text = buildShareText(currentCard);

    if (isMobileDevice() && typeof navigator.share === 'function') {
      try {
        const dataUrl = await ensureCardPng();
        const paddedNo = String(currentCard.id).padStart(2, '0');
        const filename = `tonari-gacha-no${paddedNo}.png`;
        const file = dataUrlToFile(dataUrl, filename);
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: '隣の席ガチャ映画館',
            text,
            files: [file]
          });
          return;
        }
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }

      try {
        await navigator.share({
          title: '隣の席ガチャ映画館',
          text
        });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    openXShareModal(currentCard);
  }

  function renderZukanModal() {
    const owned = loadCollection();
    zukanGrid.innerHTML = '';

    window.GACHA_CARDS.forEach((card) => {
      const unlocked = owned.includes(card.id);
      const item = document.createElement('div');
      item.className = `zukan-item${unlocked ? '' : ' is-locked'}`;

      if (unlocked) {
        const img = document.createElement('img');
        img.className = 'zukan-thumb';
        img.src = getCardImageSrc(card);
        img.alt = card.name;
        item.appendChild(img);
      } else {
        const placeholder = document.createElement('div');
        placeholder.className = 'zukan-thumb';
        placeholder.textContent = '🔒';
        item.appendChild(placeholder);
      }

      const info = document.createElement('div');
      info.className = 'zukan-info';

      const meta = document.createElement('div');
      meta.className = 'zukan-meta';
      meta.textContent = `${card.no} • 快適度 ${card.stars}`;

      const name = document.createElement('div');
      name.className = 'zukan-name';
      name.textContent = unlocked ? card.name : '？？？ （未獲得）';

      info.appendChild(meta);
      info.appendChild(name);
      item.appendChild(info);
      zukanGrid.appendChild(item);
    });

    syncCardTotals();
  }

  function setupCardTilt() {
    const handleMove = (clientX, clientY) => {
      const rect = tradingCard.getBoundingClientRect();
      const nx = (clientX - rect.left) / rect.width - 0.5;
      const ny = (clientY - rect.top) / rect.height - 0.5;
      const rotateY = nx * 16;
      const rotateX = -ny * 14;
      tradingCard.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
    };

    tradingCard.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse' || e.buttons > 0) {
        handleMove(e.clientX, e.clientY);
      }
    });

    tradingCard.addEventListener(
      'touchmove',
      (e) => {
        if (e.touches[0]) {
          handleMove(e.touches[0].clientX, e.touches[0].clientY);
        }
      },
      { passive: true }
    );

    const resetTilt = () => {
      tradingCard.style.transform = '';
    };
    tradingCard.addEventListener('pointerleave', resetTilt);
    tradingCard.addEventListener('touchend', resetTilt);
  }

  function restoreDailyStateIfDrawn() {
    const record = loadDailyRecord();
    if (!record || record.date !== getTodayLocalDate()) return;
    const matched = window.GACHA_CARDS.find((c) => c.id === record.cardId);
    if (!matched) return;

    const collection = loadCollection();
    if (!collection.includes(matched.id)) {
      collection.push(matched.id);
      saveCollection(collection);
    }

    showResultScreen(matched, { isNew: false, alreadyDrawn: true, skipAnimation: true });
  }

  boosterPack.addEventListener('click', openPack);
  btnSave.addEventListener('click', handleSaveImage);
  btnShareX.addEventListener('click', handleShareX);

  btnSound.addEventListener('click', () => {
    const enabled = window.gachaAudio.toggle();
    soundIcon.textContent = enabled ? '🔊' : '🔇';
    btnSound.setAttribute('aria-pressed', String(enabled));
    showToast(enabled ? '効果音：ON' : '効果音：OFF');
  });

  btnZukan.addEventListener('click', () => {
    renderZukanModal();
    modalZukan.hidden = false;
  });

  btnCloseZukan.addEventListener('click', () => {
    modalZukan.hidden = true;
  });
  modalZukan.addEventListener('click', (e) => {
    if (e.target === modalZukan) modalZukan.hidden = true;
  });

  btnCloseSave.addEventListener('click', () => {
    modalSave.hidden = true;
  });
  modalSave.addEventListener('click', (e) => {
    if (e.target === modalSave) modalSave.hidden = true;
  });

  btnDownloadAgain.addEventListener('click', () => {
    if (currentPngDataUrl && currentCard) {
      const paddedNo = String(currentCard.id).padStart(2, '0');
      triggerPngDownload(currentPngDataUrl, `tonari-gacha-no${paddedNo}.png`);
      showToast('画像を再ダウンロードしました');
    }
  });
  btnNativeShare.addEventListener('click', handleNativeShare);

  btnCloseXShare.addEventListener('click', () => {
    modalXShare.hidden = true;
  });
  modalXShare.addEventListener('click', (e) => {
    if (e.target === modalXShare) modalXShare.hidden = true;
  });
  btnCopyXText.addEventListener('click', async () => {
    if (!currentCard) return;
    const text = buildShareText(currentCard);
    try {
      await navigator.clipboard.writeText(text);
      showToast('投稿文をコピーしました！Xアプリに貼り付けてね');
    } catch {
      showToast('上のテキストを長押ししてコピーしてください');
    }
  });
  btnNativeShareFromX.addEventListener('click', handleNativeShare);

  restoreDailyStateIfDrawn();
  syncCardTotals();
  setupCardTilt();
})();
