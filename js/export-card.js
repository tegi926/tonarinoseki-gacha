/**
 * 表示されたカードを 1080x1620 の高解像度PNG画像として書き出すモジュール
 */
(function () {
  function drawRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function wrapJapaneseText(ctx, text, maxWidth) {
    const lines = [];
    let current = '';
    for (const ch of text) {
      const test = current + ch;
      if (ctx.measureText(test).width > maxWidth && current.length > 0) {
        lines.push(current);
        current = ch;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = (err) => reject(err);
      img.src = src;
    });
  }

  function drawCoverImage(ctx, img, x, y, w, h) {
    const iw = img.naturalWidth || img.width || 720;
    const ih = img.naturalHeight || img.height || 720;
    const imgRatio = iw / ih;
    const boxRatio = w / h;
    let sx = 0;
    let sy = 0;
    let sw = iw;
    let sh = ih;

    if (imgRatio > boxRatio) {
      sw = ih * boxRatio;
      sx = (iw - sw) / 2;
    } else {
      sh = iw / boxRatio;
      sy = (ih - sh) * 0.25;
    }

    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }

  async function renderCardPngDataUrl(card, imageSrc) {
    const W = 1080;
    const H = 1620;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    const fontStack = '"Noto Sans JP", "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
    const titleFont = '"Dela Gothic One", "Noto Sans JP", "Hiragino Kaku Gothic ProN", sans-serif';

    // 1. Outer Theater Background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#161124');
    bgGrad.addColorStop(1, '#09070f');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    const glow = ctx.createRadialGradient(W / 2, 340, 40, W / 2, 340, 620);
    glow.addColorStop(0, card.theme.accentSoft);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Top Branding
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd166';
    ctx.font = `700 24px ${fontStack}`;
    ctx.fillText('THEATER GACHA  •  映画を見る前の運試し', W / 2, 72);

    ctx.fillStyle = '#ffffff';
    ctx.font = `400 48px ${titleFont}`;
    ctx.fillText('隣の席ガチャ映画館', W / 2, 130);

    ctx.fillStyle = 'rgba(255,255,255,0.58)';
    ctx.font = `700 20px ${fontStack}`;
    ctx.fillText('Created by tegi', W / 2, 166);

    // 2. Card Frame
    const cardX = 86;
    const cardY = 194;
    const cardW = W - cardX * 2;
    const cardH = 1300;
    const borderSize = 10;

    const borderGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
    borderGrad.addColorStop(0, card.theme.accent);
    borderGrad.addColorStop(0.5, '#ffffff');
    borderGrad.addColorStop(1, card.theme.accent);

    ctx.save();
    ctx.shadowColor = card.theme.accentSoft;
    ctx.shadowBlur = 45;
    drawRoundRect(ctx, cardX, cardY, cardW, cardH, 42);
    ctx.fillStyle = borderGrad;
    ctx.fill();
    ctx.restore();

    const ix = cardX + borderSize;
    const iy = cardY + borderSize;
    const iw = cardW - borderSize * 2;
    const ih = cardH - borderSize * 2;

    const innerGrad = ctx.createLinearGradient(ix, iy, ix, iy + ih);
    innerGrad.addColorStop(0, card.theme.bgTop);
    innerGrad.addColorStop(1, card.theme.bgBottom);

    drawRoundRect(ctx, ix, iy, iw, ih, 34);
    ctx.fillStyle = innerGrad;
    ctx.fill();

    const padX = ix + 38;
    const contentW = iw - 76;

    // 3. Card Number Pill + Comfort Rating
    const pillY = iy + 36;
    drawRoundRect(ctx, padX, pillY, 152, 52, 14);
    ctx.fillStyle = card.theme.accent;
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#120d1b';
    ctx.font = `400 28px ${titleFont}`;
    ctx.fillText(card.no, padX + 76, pillY + 27);

    ctx.textAlign = 'right';
    ctx.fillStyle = card.theme.accent;
    ctx.font = `700 28px ${fontStack}`;
    ctx.fillText(`快適度 ${card.stars}`, padX + contentW, pillY + 27);

    // 4. Card Art
    const artX = padX;
    const artY = pillY + 76;
    const artW = contentW;
    const artH = 560;

    ctx.save();
    drawRoundRect(ctx, artX, artY, artW, artH, 26);
    ctx.clip();

    try {
      const img = await loadImage(imageSrc);
      drawCoverImage(ctx, img, artX, artY, artW, artH);
    } catch {
      ctx.fillStyle = '#141020';
      ctx.fillRect(artX, artY, artW, artH);
    }

    const vig = ctx.createLinearGradient(0, artY + artH * 0.55, 0, artY + artH);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(10,8,16,0.75)');
    ctx.fillStyle = vig;
    ctx.fillRect(artX, artY, artW, artH);
    ctx.restore();

    drawRoundRect(ctx, artX, artY, artW, artH, 26);
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.stroke();

    // 5. Card Title Box
    const titleBoxY = artY + artH + 28;
    ctx.font = `900 36px ${fontStack}`;
    const titleLines = wrapJapaneseText(ctx, card.name, contentW - 44);
    const titleBoxH = Math.max(94, titleLines.length * 50 + 32);

    drawRoundRect(ctx, padX, titleBoxY, contentW, titleBoxH, 20);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
    ctx.fill();

    drawRoundRect(ctx, padX, titleBoxY, 10, titleBoxH, 5);
    ctx.fillStyle = card.theme.accent;
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    titleLines.forEach((line, idx) => {
      ctx.fillText(line, padX + 28, titleBoxY + 18 + idx * 50);
    });

    // 6. Flavor Text Box
    const flavorY = titleBoxY + titleBoxH + 24;
    const flavorH = Math.max(150, iy + ih - 80 - flavorY);
    drawRoundRect(ctx, padX, flavorY, contentW, flavorH, 20);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#e6e0f5';
    ctx.font = `500 28px ${fontStack}`;
    const flavorLines = wrapJapaneseText(ctx, card.desc, contentW - 44);
    flavorLines.slice(0, 5).forEach((line, idx) => {
      ctx.fillText(line, padX + 22, flavorY + 26 + idx * 44);
    });

    // 7. Card Footer
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.font = `700 22px ${fontStack}`;
    ctx.fillText('#隣の席ガチャ映画館', padX, iy + ih - 34);

    ctx.textAlign = 'right';
    ctx.fillText('Created by tegi', padX + contentW, iy + ih - 34);

    // 8. Bottom Watermark
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.font = `700 22px ${fontStack}`;
    ctx.fillText('今日のあなたの隣の席は誰？', W / 2, H - 56);

    return canvas.toDataURL('image/png');
  }

  window.exportCardPng = renderCardPngDataUrl;
})();
