/**
 * 隣の席ガチャ 〜映画館〜 メインロジック
 */
(function () {
  const STORAGE_KEY = 'tonari_seki_gacha_collection_v1';

  const stagePack = document.getElementById('stage-pack');
  const stageReveal = document.getElementById('stage-reveal');
  const boosterPack = document.getElementById('booster-pack');
  const packSparks = document.getElementById('pack-sparks');
  const packEdition = document.getElementById('pack-edition');

  const tradingCard = document.getElementById('trading-card');
  const cardRarity = document.getElementById('card-rarity');
  const cardNo = document.getElementById('card-no');
  const cardBadgeNew = document.getElementById('card-badge-new');
  const cardArt = document.getElementById('card-art');
  const cardTrait = document.getElementById('card-trait');
  const cardTitle = document.getElementById('card-title');
  const statStress = document.getElementById('stat-stress');
  const statSubLabel = document.getElementById('stat-sub-label');
  const statSubValue = document.getElementById('stat-sub-value');
  const cardFlavor = document.getElementById('card-flavor');
  const revealRarityTag = document.getElementById('reveal-rarity-tag');
  const revealVerdict = document.getElementById('reveal-verdict');

  const btnSave = document.getElementById('btn-save');
  const btnShareX = document.getElementById('btn-share-x');
  const btnRetry = document.getElementById('btn-retry');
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
  const btnOpenXApp = document.getElementById('btn-open-x-app');
  const btnCopyXText = document.getElementById('btn-copy-x-text');
  const btnNativeShareFromX = document.getElementById('btn-native-share-from-x');
  const btnOpenXWeb = document.getElementById('btn-open-x-web');

  const toastEl = document.getElementById('toast');

  let isOpening = false;
  let currentCard = null;
  let currentPngDataUrl = null;
  let toastTimer = null;

  // file:// 直開き時のみ Canvas 汚染回避のため埋め込み画像データを遅延読み込み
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

  function getCardImageSrc(card) {
    if (window.location.protocol === 'file:' && window.CARD_ASSETS && window.CARD_ASSETS[card.id]) {
      return window.CARD_ASSETS[card.id];
    }
    return card.imagePath;
  }

  function loadCollection() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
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
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch {
      // Ignore storage quota errors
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

  function pickWeightedCard() {
    const cards = window.GACHA_CARDS;
    const totalWeight = cards.reduce((acc, c) => acc + c.weight, 0);
    let r = Math.random() * totalWeight;
    for (const card of cards) {
      r -= card.weight;
      if (r <= 0) return card;
    }
    return cards[0];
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
    tradingCard.dataset.rarity = card.rarity;
    tradingCard.style.setProperty('--card-accent', card.theme.accent);
    tradingCard.style.setProperty('--card-accent-soft', card.theme.accentSoft);
    tradingCard.style.setProperty('--card-bg-top', card.theme.bgTop);
    tradingCard.style.setProperty('--card-bg-bottom', card.theme.bgBottom);

    revealRarityTag.textContent = card.rarity;
    revealRarityTag.style.background = card.theme.accent;
    revealVerdict.textContent = card.verdict;
  }

  function renderCard(card, isNew) {
    applyCardTheme(card);
    cardRarity.textContent = card.rarity;
    cardNo.textContent = card.no;
    cardBadgeNew.hidden = !isNew;
    cardArt.src = getCardImageSrc(card);
    cardArt.alt = card.title;
    cardTrait.textContent = card.trait;
    cardTitle.textContent = card.title;
    statStress.textContent = card.stress;
    statSubLabel.textContent = card.subLabel;
    statSubValue.textContent = card.subValue;
    cardFlavor.textContent = card.flavor;

    // Re-trigger entry animation cleanly
    tradingCard.style.animation = 'none';
    void tradingCard.offsetWidth;
    tradingCard.style.animation = '';
  }

  function openPack() {
    if (isOpening) return;
    isOpening = true;
    currentPngDataUrl = null;

    window.gachaAudio.playPackTear();
    boosterPack.classList.add('is-opening');

    setTimeout(() => {
      spawnSparks();
      boosterPack.classList.remove('is-opening');
      boosterPack.classList.add('is-burst');
    }, 460);

    setTimeout(() => {
      const drawn = pickWeightedCard();
      currentCard = drawn;

      const collection = loadCollection();
      const isNew = !collection.includes(drawn.id);
      if (isNew) {
        collection.push(drawn.id);
        saveCollection(collection);
        syncCardTotals();
      }

      stagePack.classList.remove('is-active');
      stagePack.hidden = true;
      stageReveal.hidden = false;
      stageReveal.classList.add('is-active');

      renderCard(drawn, isNew);
      window.gachaAudio.playReveal(drawn.rarity);

      boosterPack.classList.remove('is-burst');
      packSparks.innerHTML = '';
      isOpening = false;
    }, 800);
  }

  function resetToPack() {
    tradingCard.style.transform = '';
    stageReveal.classList.remove('is-active');
    stageReveal.hidden = true;
    stagePack.hidden = false;
    stagePack.classList.add('is-active');
    currentCard = null;
    currentPngDataUrl = null;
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
      const filename = `tonari-seki-${currentCard.id}.png`;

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
      const filename = `tonari-seki-${currentCard.id}.png`;
      const file = dataUrlToFile(dataUrl, filename);
      const text = buildShareText(currentCard);

      await navigator.share({
        title: '隣の席ガチャ 〜映画館〜',
        text,
        files: [file]
      });
    } catch (err) {
      if (err && err.name !== 'AbortError') {
        showToast('この環境では画像付きシェアに対応していません');
      }
    }
  }

  function buildShareText(card) {
    const cleanUrl = window.location.href.startsWith('http')
      ? `\n${window.location.origin}${window.location.pathname}`
      : '';
    return (
      `🎬 隣の席ガチャ 〜映画館〜\n` +
      `引いたカード：【${card.rarity}】${card.title}\n` +
      `（ストレス度：${card.stress}）\n` +
      `${card.xComment}\n` +
      `#隣の席ガチャ #映画館${cleanUrl}`
    );
  }

  function isMobileDevice() {
    return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  }

  function openXShareModal(text) {
    const encoded = encodeURIComponent(text);
    xSharePreview.textContent = text;
    btnOpenXApp.href = `twitter://post?message=${encoded}`;
    btnOpenXApp.hidden = !isMobileDevice();
    btnOpenXWeb.href = `https://x.com/intent/post?text=${encoded}`;
    btnNativeShareFromX.hidden = typeof navigator.share !== 'function';
    modalXShare.hidden = false;
  }

  async function handleShareX() {
    if (!currentCard) return;
    const text = buildShareText(currentCard);

    // スマホかつ HTTPS 環境では OS 標準の共有シート（Xアプリアイコン経由でログイン不要でアプリ起動）を優先
    if (isMobileDevice() && typeof navigator.share === 'function') {
      try {
        const dataUrl = await ensureCardPng();
        const filename = `tonari-seki-${currentCard.id}.png`;
        const file = dataUrlToFile(dataUrl, filename);
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: '隣の席ガチャ 〜映画館〜',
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
          title: '隣の席ガチャ 〜映画館〜',
          text
        });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    openXShareModal(text);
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
        img.alt = card.title;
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
      meta.textContent = `${card.no} • ${card.rarity} • ストレス度 ${card.stress}`;

      const name = document.createElement('div');
      name.className = 'zukan-name';
      name.textContent = unlocked ? card.title : '？？？ （未獲得）';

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

  boosterPack.addEventListener('click', openPack);
  btnRetry.addEventListener('click', resetToPack);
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
      triggerPngDownload(currentPngDataUrl, `tonari-seki-${currentCard.id}.png`);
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

  syncCardTotals();
  setupCardTilt();
})();
