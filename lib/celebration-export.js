'use strict';

/**
 * High-resolution client-side Canvas renderers (300 DPI A4 dimensions) for:
 * 1) Landscape Certificate PNG/PDF (3508 x 2480 px)
 * 2) Portrait Party Invoice PDF (2480 x 3508 px)
 */
(function (global) {
  function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    const lines = [];
    let line = '';
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = w;
        if (maxLines && lines.length >= maxLines) break;
      } else {
        line = test;
      }
    }
    if (line && (!maxLines || lines.length < maxLines)) lines.push(line);
    if (maxLines && lines.length === maxLines && words.length) {
      let last = lines[maxLines - 1];
      while (ctx.measureText(last + '…').width > maxWidth && last.length > 3) {
        last = last.slice(0, -1);
      }
      if (lines.join(' ').length < String(text).length) lines[maxLines - 1] = last + '…';
    }
    let curY = y;
    for (const l of lines) {
      ctx.fillText(l, x, curY);
      curY += lineHeight;
    }
    return curY;
  }

  function makeQrMatrix(url) {
    if (typeof global.qrcode !== 'function') return null;
    if (global.qrcode.stringToBytesFuncs && global.qrcode.stringToBytesFuncs['UTF-8']) {
      global.qrcode.stringToBytes = global.qrcode.stringToBytesFuncs['UTF-8'];
    }
    const qr = global.qrcode(0, 'M');
    qr.addData(String(url || 'https://www.google.com/maps/'));
    qr.make();
    return qr;
  }

  function createQrSvg(url, cellSize) {
    const qr = makeQrMatrix(url);
    if (!qr) return '';
    return qr.createSvgTag(cellSize || 4, 2);
  }

  function drawQrToCanvas(ctx, url, x, y, size) {
    const qr = makeQrMatrix(url);
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, y, size, size);
    ctx.strokeStyle = '#b9934b';
    ctx.lineWidth = 4;
    ctx.strokeRect(x, y, size, size);
    if (!qr) {
      ctx.restore();
      return;
    }
    const count = qr.getModuleCount();
    const margin = size * 0.08;
    const modSize = (size - margin * 2) / count;
    ctx.fillStyle = '#111820';
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.isDark(r, c)) {
          ctx.fillRect(
            x + margin + c * modSize,
            y + margin + r * modSize,
            Math.ceil(modSize),
            Math.ceil(modSize)
          );
        }
      }
    }
    ctx.restore();
  }

  function drawCircleText(ctx, text, cx, cy, radius, startAngle, arcSpan, upward) {
    ctx.save();
    const chars = String(text).split('');
    const step = arcSpan / Math.max(1, chars.length - 1);
    for (let i = 0; i < chars.length; i++) {
      const a = startAngle + i * step * (upward ? 1 : -1);
      ctx.save();
      ctx.translate(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
      ctx.rotate(a + (upward ? Math.PI / 2 : -Math.PI / 2));
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(chars[i], 0, 0);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawLaurelWreath(ctx, cx, cy, radius, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side * scale, scale);
      ctx.strokeStyle = '#9c6e18';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, 0, radius / scale + 18, 0.58 * Math.PI, 1.32 * Math.PI);
      ctx.stroke();

      for (let i = 0; i < 11; i++) {
        const a = 0.62 * Math.PI + (i / 10) * (0.68 * Math.PI);
        const lx = Math.cos(a) * (radius / scale + 18);
        const ly = Math.sin(a) * (radius / scale + 18);
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(a + 0.55);
        const g = ctx.createLinearGradient(-16, -34, 16, 12);
        g.addColorStop(0, '#f8dc81');
        g.addColorStop(0.55, '#c6932b');
        g.addColorStop(1, '#7e5510');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(0, -18, 12, 26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function drawGoldMedal(ctx, cx, cy, r) {
    ctx.save();
    // Red ribbons beneath
    ctx.fillStyle = '#9e1925';
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.48, cy + r * 0.5);
    ctx.lineTo(cx - r * 0.72, cy + r * 1.95);
    ctx.lineTo(cx - r * 0.34, cy + r * 1.62);
    ctx.lineTo(cx - r * 0.04, cy + r * 1.98);
    ctx.lineTo(cx + r * 0.1, cy + r * 0.5);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#7e121b';
    ctx.beginPath();
    ctx.moveTo(cx + r * 0.02, cy + r * 0.5);
    ctx.lineTo(cx + r * 0.25, cy + r * 1.95);
    ctx.lineTo(cx + r * 0.52, cy + r * 1.62);
    ctx.lineTo(cx + r * 0.8, cy + r * 1.92);
    ctx.lineTo(cx + r * 0.52, cy + r * 0.5);
    ctx.closePath();
    ctx.fill();

    // Scalloped starburst edge
    ctx.fillStyle = '#b47f1e';
    ctx.beginPath();
    const spikes = 28;
    for (let i = 0; i < spikes * 2; i++) {
      const ang = (i * Math.PI) / spikes;
      const rr = i % 2 === 0 ? r * 1.08 : r * 0.94;
      const px = cx + Math.cos(ang) * rr;
      const py = cy + Math.sin(ang) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();

    const grad = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.25, r * 0.1, cx, cy, r * 0.88);
    grad.addColorStop(0, '#fff2b2');
    grad.addColorStop(0.5, '#d9a43c');
    grad.addColorStop(1, '#8a5d11');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.86, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6f480a';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#4e2f05';
    ctx.font = `bold ${Math.round(r * 0.29)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('LTM', cx, cy - r * 0.16);
    ctx.font = `bold ${Math.round(r * 0.2)}px Georgia, serif`;
    ctx.fillText('★ OFFER ★', cx, cy + r * 0.18);
    ctx.restore();
  }

  function drawRubberStamp(ctx, cx, cy, radius) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.14);
    ctx.globalAlpha = 0.9;

    const ink = '#b41b29';
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;

    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, radius - 14, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.62, 0, Math.PI * 2);
    ctx.stroke();

    ctx.font = `bold ${Math.round(radius * 0.12)}px Georgia, serif`;
    drawCircleText(ctx, 'LTM PLACEMENT ACHIEVEMENT', 0, 0, radius * 0.77, -Math.PI * 0.84, Math.PI * 0.68, true);
    drawCircleText(ctx, '★ FRIENDS ASSOCIATION ★', 0, 0, radius * 0.79, Math.PI * 0.80, Math.PI * 0.60, false);

    // Centre stacked text + green celebration checkmark
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 ${Math.round(radius * 0.15)}px Impact, Arial, sans-serif`;
    ctx.fillText('OFFER SECURED', 0, -radius * 0.24);
    ctx.font = `bold ${Math.round(radius * 0.10)}px Georgia, serif`;
    ctx.fillText('PLACEMENT', 0, -radius * 0.04);
    ctx.fillText('SUCCESSFUL', 0, radius * 0.12);

    ctx.fillStyle = '#147a43';
    ctx.beginPath();
    ctx.arc(0, radius * 0.36, radius * 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(4, radius * 0.045);
    ctx.beginPath();
    ctx.moveTo(-radius * 0.07, radius * 0.36);
    ctx.lineTo(-radius * 0.01, radius * 0.42);
    ctx.lineTo(radius * 0.08, radius * 0.29);
    ctx.stroke();

    // Subtle distress speckles
    ctx.fillStyle = 'rgba(247, 234, 200, 0.24)';
    for (let i = 0; i < 36; i++) {
      const a = (i * 137.5 * Math.PI) / 180;
      const d = ((i * 29) % 85) * 0.01 * radius;
      ctx.fillRect(Math.cos(a) * d, Math.sin(a) * d, 5, 3);
    }
    ctx.restore();
  }

  function drawStatusPill(ctx, text, x, y, w, h, tone) {
    const palette = {
      red: { bg: '#fde8ea', bd: '#bd1e2c', fg: '#9e1421' },
      amber: { bg: '#fef3d6', bd: '#b76e00', fg: '#8f5200' },
      gold: { bg: '#fff4d4', bd: '#9c6e18', fg: '#714d0c' },
      green: { bg: '#e3f7eb', bd: '#157f47', fg: '#0f5e34' }
    }[tone] || { bg: '#fde8ea', bd: '#bd1e2c', fg: '#9e1421' };

    ctx.save();
    ctx.fillStyle = palette.bg;
    ctx.strokeStyle = palette.bd;
    ctx.lineWidth = 4;
    ctx.fillRect(x, y, w, h);
    ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = palette.fg;
    ctx.font = 'bold 26px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + w / 2, y + h / 2);
    ctx.restore();
  }

  function drawParchmentBackground(ctx, w, h) {
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.1, w * 0.5, h * 0.5, w * 0.72);
    grad.addColorStop(0, '#fdf5e2');
    grad.addColorStop(0.58, '#f1daaa');
    grad.addColorStop(1, '#d7b272');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Ornamental outer & inner golden borders
    ctx.strokeStyle = '#9a6d20';
    ctx.lineWidth = 14;
    ctx.strokeRect(42, 42, w - 84, h - 84);
    ctx.strokeStyle = '#c89b3c';
    ctx.lineWidth = 5;
    ctx.strokeRect(66, 66, w - 132, h - 132);
    ctx.strokeStyle = '#7e5614';
    ctx.lineWidth = 3;
    ctx.strokeRect(84, 84, w - 168, h - 168);

    // Corner gold medallions
    for (const [cx, cy] of [
      [84, 84],
      [w - 84, 84],
      [84, h - 84],
      [w - 84, h - 84]
    ]) {
      ctx.fillStyle = '#c6932b';
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#6f480a';
      ctx.lineWidth = 4;
      ctx.stroke();
    }
  }

  function loadImage(src) {
    return new Promise((resolve) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = () => resolve(null);
      im.src = src;
    });
  }

  /**
   * Renders a 300-DPI A4 Landscape Certificate (3508 x 2480 px) to a Canvas.
   * @param {Object} data Complete certificate, venue, billing, stamp and Maps data.
   * @returns {Promise<HTMLCanvasElement>} Rendered canvas.
   */
  async function renderCertificateCanvas(data) {
    const W = 3508;
    const H = 2480;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');

    drawParchmentBackground(ctx, W, H);

    // Left column (Certificate Core) & Right column (Billing Commitment Ledger)
    const leftX = 145;
    const leftW = 1660;
    const leftMid = leftX + leftW / 2;
    const rightX = 1875;
    const rightW = 1485;

    // Divider line between Certificate Showcase and Party Billing Ledger
    ctx.strokeStyle = '#b98d3c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(1835, 135);
    ctx.lineTo(1835, H - 220);
    ctx.stroke();

    // Header band inside left column
    ctx.textAlign = 'center';
    ctx.fillStyle = '#7c2019';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillText('CASE LTM-001 · UNOFFICIAL FRIENDS ASSOCIATION KEEPSAKE', leftMid, 165);

    ctx.fillStyle = '#2c170b';
    ctx.font = 'bold 56px Georgia, serif';
    ctx.fillText('CERTIFICATE OF PLACEMENT', leftMid, 245);
    ctx.fillText('& PARTY COMMITMENT', leftMid, 312);

    // Tarun Circular Photo + Laurel Wreath
    const pCx = leftMid;
    const pCy = 550;
    const pR = 160;
    drawLaurelWreath(ctx, pCx, pCy, pR + 18, 1.0);

    const tarunImg = await loadImage('assets/tarun.webp');
    ctx.save();
    ctx.beginPath();
    ctx.arc(pCx, pCy, pR, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    if (tarunImg) {
      const aspect = tarunImg.width / tarunImg.height;
      const drawW = pR * 2;
      const drawH = drawW / aspect;
      ctx.drawImage(tarunImg, pCx - drawW / 2, pCy - drawH * 0.42, drawW, drawH);
    } else {
      ctx.fillStyle = '#e6c98e';
      ctx.fillRect(pCx - pR, pCy - pR, pR * 2, pR * 2);
    }
    ctx.restore();

    ctx.strokeStyle = '#b7811f';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(pCx, pCy, pR + 4, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#5c3c1b';
    ctx.font = 'italic 34px Georgia, serif';
    ctx.fillText('Presented with pride to', leftMid, 785);

    // Deep Crimson Ribbon with Host Name
    const ribW = 1320;
    const ribH = 112;
    const ribX = leftMid - ribW / 2;
    const ribY = 820;
    ctx.fillStyle = '#6d0e18';
    ctx.beginPath();
    ctx.moveTo(ribX - 55, ribY + 18);
    ctx.lineTo(ribX + 20, ribY + 18);
    ctx.lineTo(ribX + 20, ribY + ribH + 18);
    ctx.lineTo(ribX - 55, ribY + ribH + 18);
    ctx.lineTo(ribX - 24, ribY + ribH / 2 + 18);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(ribX + ribW + 55, ribY + 18);
    ctx.lineTo(ribX + ribW - 20, ribY + 18);
    ctx.lineTo(ribX + ribW - 20, ribY + ribH + 18);
    ctx.lineTo(ribX + ribW + 55, ribY + ribH + 18);
    ctx.lineTo(ribX + ribW + 24, ribY + ribH / 2 + 18);
    ctx.closePath();
    ctx.fill();

    const rGrad = ctx.createLinearGradient(ribX, ribY, ribX, ribY + ribH);
    rGrad.addColorStop(0, '#ab1e2b');
    rGrad.addColorStop(0.5, '#86111c');
    rGrad.addColorStop(1, '#5e0a12');
    ctx.fillStyle = rGrad;
    ctx.fillRect(ribX, ribY, ribW, ribH);
    ctx.strokeStyle = '#e5b85c';
    ctx.lineWidth = 3;
    ctx.strokeRect(ribX + 10, ribY + 10, ribW - 20, ribH - 20);

    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 54px Georgia, serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('RAMAGIRI TARUN SIDDHRATHA', leftMid, ribY + ribH / 2);

    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#183754';
    ctx.font = 'bold 46px Georgia, serif';
    ctx.fillText('Successfully Secured a Job Offer at LTM', leftMid, 1020);

    // Main message
    ctx.fillStyle = '#332013';
    ctx.font = '36px Georgia, serif';
    drawWrappedText(
      ctx,
      'Congratulations on your placement! Your hard work has paid off. Your friends are proud of your achievement and eagerly await the placement celebration.',
      leftMid,
      1098,
      1420,
      50,
      4
    );

    // Seals Row: Gold Medal + Red Rubber Stamp + QR Destination Box
    drawGoldMedal(ctx, leftX + 215, 1495, 118);
    drawRubberStamp(ctx, leftMid + 10, 1525, 225);

    // QR box on bottom-left inside Showcase
    const qrSize = 270;
    const qrX = leftX + leftW - qrSize - 40;
    const qrY = 1380;
    drawQrToCanvas(ctx, data.mapsUrl, qrX, qrY, qrSize);
    ctx.fillStyle = '#3c2512';
    ctx.font = 'bold 24px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SCAN FOR GOOGLE MAPS', qrX + qrSize / 2, qrY + qrSize + 36);
    ctx.font = '22px Arial, sans-serif';
    drawWrappedText(ctx, data.venueName, qrX + qrSize / 2, qrY + qrSize + 70, 320, 28, 2);

    // Dynamic stamps row under left section
    drawStatusPill(ctx, 'LTM OFFER SECURED', leftX + 20, 1890, 480, 68, 'green');
    drawStatusPill(ctx, data.paymentStamp.label, leftX + 540, 1890, 560, 68, data.paymentStamp.tone);
    drawStatusPill(ctx, data.celebrationStamp.label, leftX + 1140, 1890, 500, 68, data.celebrationStamp.tone);

    // Selected Venue Highlight Box bottom-left (with venue photo/representative thumb)
    ctx.fillStyle = '#fcf3dc';
    ctx.strokeStyle = '#b48a40';
    ctx.lineWidth = 3;
    ctx.fillRect(leftX + 20, 1995, leftW - 40, 195);
    ctx.strokeRect(leftX + 20, 1995, leftW - 40, 195);
    const vImg = data.venueImage ? await loadImage(data.venueImage) : null;
    const textMaxW = vImg ? leftW - 350 : leftW - 120;
    if (vImg) {
      ctx.save();
      ctx.fillStyle = '#18222d';
      ctx.fillRect(leftX + leftW - 300, 2020, 250, 142);
      ctx.beginPath();
      ctx.rect(leftX + leftW - 300, 2020, 250, 142);
      ctx.clip();
      const ia = vImg.width / Math.max(1, vImg.height);
      const ba = 250 / 142;
      const dw = ia > ba ? 142 * ia : 250;
      const dh = ia > ba ? 142 : 250 / ia;
      ctx.drawImage(vImg, leftX + leftW - 300 + (250 - dw) / 2, 2020 + (142 - dh) / 2, dw, dh);
      ctx.restore();
      ctx.strokeStyle = '#9c6e18';
      ctx.lineWidth = 3;
      ctx.strokeRect(leftX + leftW - 300, 2020, 250, 142);
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = '#7c2019';
    ctx.font = 'bold 25px Arial, sans-serif';
    ctx.fillText('SELECTED CELEBRATION DESTINATION · ' + data.venueType.toUpperCase(), leftX + 48, 2040);
    ctx.fillStyle = '#23160d';
    ctx.font = 'bold 33px Georgia, serif';
    drawWrappedText(ctx, `${data.venueName} — ${data.venueArea}`, leftX + 48, 2088, textMaxW, 38, 1);
    ctx.fillStyle = '#4e3722';
    ctx.font = '24px Arial, sans-serif';
    drawWrappedText(ctx, `${data.venueAddress} · ${data.imageNote}`, leftX + 48, 2132, textMaxW, 31, 2);

    // Right Column: Professional Party Billing Ledger
    ctx.fillStyle = '#fbf1d7';
    ctx.strokeStyle = '#9c6e18';
    ctx.lineWidth = 5;
    ctx.fillRect(rightX, 145, rightW, 2045);
    ctx.strokeRect(rightX, 145, rightW, 2045);

    ctx.fillStyle = '#8b1621';
    ctx.fillRect(rightX, 145, rightW, 105);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fff5dc';
    ctx.font = 'bold 40px Georgia, serif';
    ctx.fillText('PARTY BILLING & VENUE COMMITMENT', rightX + 42, 212);

    const rows = [
      ['Invoice Reference', 'LTM-PARTY-001'],
      ['Party Host', 'Ramagiri Tarun Siddhratha'],
      ['Company', 'LTM'],
      ['Occasion', 'Placement Celebration'],
      ['Selected Restaurant', data.venueName],
      ['Restaurant Category', data.venueType],
      ['Restaurant Locality', data.venueArea],
      ['Full Address', data.venueAddress],
      ['Proposed Date', data.proposedDate],
      ['Proposed Time', data.proposedTime],
      ['Number of Friends', String(data.billing.guests)],
      ['Food Cost / Person', data.fmtMoney(data.billing.price)],
      ['Food Subtotal', data.fmtMoney(data.billing.foodSubtotal)],
      ['Additional Expenses', `${data.fmtMoney(data.billing.additionalExpenses)}${data.additionalBreakdown ? ' (' + data.additionalBreakdown + ')' : ''}`],
      ['Subtotal', data.fmtMoney(data.billing.subtotal)],
      ['Discount', data.billing.discountPct > 0 ? `- ${data.fmtMoney(data.billing.discountAmount)} (${data.billing.discountPct}%)` : 'None (0%)'],
      ['Taxable Amount', data.fmtMoney(data.billing.taxable)],
      ['Estimated Tax', data.billing.taxPct > 0 ? `${data.fmtMoney(data.billing.taxAmount)} (${data.billing.taxPct}%)` : '₹0 (0%)'],
      ['Payment Responsibility', data.responsibilityLabel],
      ['Party Payment Status', data.paymentStatusLabel]
    ];

    let ry = 295;
    for (let i = 0; i < rows.length; i++) {
      const [k, val] = rows[i];
      if (i % 2 === 0) {
        ctx.fillStyle = '#f3e3bd';
        ctx.fillRect(rightX + 24, ry - 32, rightW - 48, 72);
      }
      ctx.fillStyle = '#5c4128';
      ctx.font = 'bold 26px Arial, sans-serif';
      ctx.fillText(k, rightX + 42, ry + 12);

      ctx.fillStyle = '#1e140c';
      ctx.font = 'bold 27px Arial, sans-serif';
      drawWrappedText(ctx, val, rightX + 510, ry + 8, rightW - 555, 31, 2);
      ry += 76;
    }

    // Highlighted Grand Total + Balance box inside right ledger
    ctx.fillStyle = '#1e2833';
    ctx.fillRect(rightX + 28, 1835, rightW - 56, 315);
    ctx.strokeStyle = '#d4a348';
    ctx.lineWidth = 4;
    ctx.strokeRect(rightX + 28, 1835, rightW - 56, 315);

    ctx.fillStyle = '#ffcf70';
    ctx.font = 'bold 30px Arial, sans-serif';
    ctx.fillText('ESTIMATED GRAND TOTAL', rightX + 62, 1898);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 68px Georgia, serif';
    ctx.fillText(data.fmtMoney(data.billing.grandTotal), rightX + 62, 1978);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 28px Arial, sans-serif';
    ctx.fillText(`Amount Already Paid: ${data.fmtMoney(data.billing.amountPaid)}`, rightX + 62, 2046);
    ctx.fillStyle = data.billing.balance === 0 ? '#6ee7b7' : '#fda4af';
    ctx.font = 'bold 34px Arial, sans-serif';
    ctx.fillText(`Remaining Balance: ${data.fmtMoney(data.billing.balance)}`, rightX + 62, 2106);

    // One humorous Telugu tagline + official disclaimer in footer
    ctx.textAlign = 'center';
    ctx.fillStyle = '#8b1621';
    ctx.font = 'italic bold 34px Georgia, serif';
    ctx.fillText('“Location fix ayyindi. Bill kuda ready!”', W / 2, H - 180);

    ctx.fillStyle = '#4e3824';
    ctx.font = '25px Arial, sans-serif';
    ctx.fillText(
      "Unofficial friends' celebration certificate. Not issued by LTM. Billing amounts are illustrative party estimates, not an official restaurant invoice or payment demand.",
      W / 2,
      H - 122
    );

    return c;
  }

  /**
   * Renders a 300-DPI A4 Portrait Party Invoice (2480 x 3508 px) ready for PDF conversion.
   * @param {Object} data Complete venue, billing, responsibility, stamps and QR data.
   * @returns {Promise<HTMLCanvasElement>} Rendered portrait canvas.
   */
  async function renderInvoicePdfCanvas(data) {
    const W = 2480;
    const H = 3508;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#fdf8ec';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#9a6d20';
    ctx.lineWidth = 10;
    ctx.strokeRect(48, 48, W - 96, H - 96);

    // Dark Detective Invoice Header
    ctx.fillStyle = '#111a24';
    ctx.fillRect(48, 48, W - 96, 360);

    const tarunImg = await loadImage('assets/tarun.webp');
    ctx.save();
    ctx.beginPath();
    ctx.arc(215, 228, 115, 0, Math.PI * 2);
    ctx.clip();
    if (tarunImg) {
      const a = tarunImg.width / tarunImg.height;
      ctx.drawImage(tarunImg, 100, 120, 230, 230 / a);
    }
    ctx.restore();
    ctx.strokeStyle = '#ffc857';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(215, 228, 118, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#ffc857';
    ctx.font = 'bold 30px Arial, sans-serif';
    ctx.fillText('CASE LTM-001 · UNOFFICIAL PLACEMENT CELEBRATION LEDGER', 380, 145);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 64px Georgia, serif';
    ctx.fillText('PARTY INVOICE · LTM-PARTY-001', 380, 225);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '32px Arial, sans-serif';
    ctx.fillText('Host: Ramagiri Tarun Siddhratha · Company: LTM · Placement Celebration', 380, 290);
    ctx.fillText(`Payment Responsibility: ${data.responsibilityLabel}`, 380, 345);

    // Status stamps
    drawStatusPill(ctx, 'LTM OFFER SECURED', 110, 460, 620, 80, 'green');
    drawStatusPill(ctx, data.paymentStamp.label, 780, 460, 760, 80, data.paymentStamp.tone);
    drawStatusPill(ctx, data.celebrationStamp.label, 1590, 460, 780, 80, data.celebrationStamp.tone);

    // Restaurant Card + QR Code
    ctx.fillStyle = '#f5e7c7';
    ctx.strokeStyle = '#b48a40';
    ctx.lineWidth = 4;
    ctx.fillRect(110, 595, W - 220, 420);
    ctx.strokeRect(110, 595, W - 220, 420);

    ctx.fillStyle = '#8b1621';
    ctx.font = 'bold 30px Arial, sans-serif';
    ctx.fillText('SELECTED PARTY VENUE', 160, 660);
    ctx.fillStyle = '#24160d';
    ctx.font = 'bold 50px Georgia, serif';
    drawWrappedText(ctx, `${data.venueName} (${data.venueArea})`, 160, 725, 1650, 56, 2);
    ctx.fillStyle = '#42301f';
    ctx.font = '31px Arial, sans-serif';
    ctx.fillText(`Category: ${data.venueType} · Schedule: ${data.proposedDate} ${data.proposedTime}`, 160, 815);
    drawWrappedText(ctx, `Address: ${data.venueAddress}`, 160, 875, 1640, 40, 2);
    ctx.fillStyle = '#6b4f32';
    ctx.font = '26px Arial, sans-serif';
    drawWrappedText(ctx, data.imageNote, 160, 968, 1640, 32, 1);

    drawQrToCanvas(ctx, data.mapsUrl, W - 460, 640, 290);
    ctx.fillStyle = '#24160d';
    ctx.font = 'bold 24px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SCAN FOR MAPS', W - 315, 968);
    ctx.textAlign = 'left';

    // Detailed Billing Table
    ctx.fillStyle = '#8b1621';
    ctx.fillRect(110, 1080, W - 220, 96);
    ctx.fillStyle = '#fff5dc';
    ctx.font = 'bold 36px Arial, sans-serif';
    ctx.fillText('ITEMIZED PARTY ESTIMATE', 155, 1142);
    ctx.textAlign = 'right';
    ctx.fillText('AMOUNT (INR)', W - 155, 1142);
    ctx.textAlign = 'left';

    const items = [
      [`Number of Guests × Food Cost / Guest (${data.billing.guests} × ${data.fmtMoney(data.billing.price)})`, data.fmtMoney(data.billing.foodSubtotal)],
      ['Starters (Additional Expense)', data.fmtMoney(data.billing.starters)],
      ['Beverages (Additional Expense)', data.fmtMoney(data.billing.beverages)],
      ['Desserts (Additional Expense)', data.fmtMoney(data.billing.desserts)],
      ['Other Expenses', data.fmtMoney(data.billing.extras)],
      ['Total Additional Expenses', data.fmtMoney(data.billing.additionalExpenses)],
      ['Gross Subtotal (Food + Additional Expenses)', data.fmtMoney(data.billing.subtotal)],
      [`Discount (${data.billing.discountPct}%)`, `- ${data.fmtMoney(data.billing.discountAmount)}`],
      ['Taxable Amount', data.fmtMoney(data.billing.taxable)],
      [`Estimated Tax (${data.billing.taxPct}% — illustrative user estimate)`, data.fmtMoney(data.billing.taxAmount)],
      ['Estimated Grand Total', data.fmtMoney(data.billing.grandTotal)],
      ['Amount Already Paid (Manual Entry)', data.fmtMoney(data.billing.amountPaid)],
      ['Remaining Estimated Balance', data.fmtMoney(data.billing.balance)]
    ];

    let y = 1235;
    for (let i = 0; i < items.length; i++) {
      const [label, amt] = items[i];
      const highlight = i >= 10;
      ctx.fillStyle = highlight ? '#ebdab3' : i % 2 === 0 ? '#f8efd9' : '#fdf8ec';
      ctx.fillRect(110, y - 48, W - 220, 105);
      ctx.strokeStyle = '#d3b885';
      ctx.lineWidth = 2;
      ctx.strokeRect(110, y - 48, W - 220, 105);

      ctx.fillStyle = highlight ? '#1b1108' : '#3a291a';
      ctx.font = `${highlight ? 'bold ' : ''}34px Arial, sans-serif`;
      ctx.fillText(label, 155, y + 14);
      ctx.textAlign = 'right';
      ctx.font = 'bold 36px Arial, sans-serif';
      ctx.fillText(amt, W - 155, y + 14);
      ctx.textAlign = 'left';
      y += 105;
    }

    // Responsibility & Rubber Stamp block
    ctx.fillStyle = '#111a24';
    ctx.fillRect(110, 2655, 1460, 440);
    ctx.fillStyle = '#ffcf70';
    ctx.font = 'bold 32px Arial, sans-serif';
    ctx.fillText('RESPONSIBILITY & PARTY STATUS SUMMARY', 155, 2725);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 38px Georgia, serif';
    ctx.fillText(`Responsibility: ${data.responsibilityLabel}`, 155, 2800);
    ctx.fillText(`Payment Status: ${data.paymentStatusLabel}`, 155, 2870);
    ctx.fillText(`Celebration Status: ${data.celebrationStamp.label}`, 155, 2940);
    ctx.fillStyle = '#6ee7b7';
    ctx.font = 'bold 42px Arial, sans-serif';
    ctx.fillText(`Balance: ${data.fmtMoney(data.billing.balance)}`, 155, 3030);

    drawRubberStamp(ctx, 2020, 2870, 235);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#8b1621';
    ctx.font = 'italic bold 38px Georgia, serif';
    ctx.fillText('“Placement success, party next!”', W / 2, 3235);

    ctx.fillStyle = '#4e3824';
    ctx.font = '28px Arial, sans-serif';
    drawWrappedText(
      ctx,
      "Unofficial friends' celebration certificate. Not issued by LTM. Billing amounts are illustrative party estimates, not an official restaurant invoice or payment demand.",
      W / 2,
      3315,
      W - 260,
      40,
      3
    );

    return c;
  }

  global.CelebrationExports = {
    createQrSvg,
    renderCertificateCanvas,
    renderInvoicePdfCanvas
  };
})(typeof window !== 'undefined' ? window : globalThis);
