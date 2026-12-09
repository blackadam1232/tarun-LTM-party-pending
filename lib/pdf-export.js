'use strict';

/**
 * Lightweight static client-side PDF 1.4 generator (no external dependencies).
 * Embeds a high-DPI JPEG canvas stream into an A4 Portrait or Landscape page.
 */
(function (global) {
  function base64ToBytes(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function asciiBytes(str) {
    const out = new Uint8Array(str.length);
    for (let i = 0; i < str.length; i++) out[i] = str.charCodeAt(i) & 0xff;
    return out;
  }

  function concatChunks(chunks) {
    let total = 0;
    for (const c of chunks) total += c.length;
    const out = new Uint8Array(total);
    let pos = 0;
    for (const c of chunks) {
      out.set(c, pos);
      pos += c.length;
    }
    return out;
  }

  /**
   * Builds an A4 PDF Blob containing the rendered canvas scaled to fill the page cleanly.
   * @param {HTMLCanvasElement} canvas Source high-resolution canvas.
   * @param {Object} [opts] Orientation ('portrait' | 'landscape') and metadata title.
   * @returns {Blob} Valid binary PDF 1.4 Blob.
   */
  function buildPdfFromCanvas(canvas, opts) {
    const options = opts || {};
    const landscape = options.orientation === 'landscape';
    const pageW = landscape ? 841.89 : 595.28;
    const pageH = landscape ? 595.28 : 841.89;
    const dataUrl = canvas.toDataURL('image/jpeg', 0.94);
    const b64 = dataUrl.split(',')[1];
    const imgBytes = base64ToBytes(b64);
    const title = String(options.title || 'LTM Party Celebration Document').replace(/[()\\]/g, ' ');

    const header = asciiBytes('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');
    const contentStream = `q\n${pageW.toFixed(2)} 0 0 ${pageH.toFixed(2)} 0 0 cm\n/Im0 Do\nQ\n`;
    const objs = [];
    const offsets = [0];
    let cursor = header.length;

    function pushObj(chunks) {
      offsets.push(cursor);
      const joined = concatChunks(chunks);
      cursor += joined.length;
      objs.push(joined);
    }

    pushObj([asciiBytes('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n')]);
    pushObj([asciiBytes('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n')]);
    pushObj([
      asciiBytes(
        `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW.toFixed(2)} ${pageH.toFixed(2)}] /Resources << /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>\nendobj\n`
      )
    ]);
    pushObj([
      asciiBytes(
        `4 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`
      )
    ]);
    pushObj([
      asciiBytes(
        `5 0 obj\n<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imgBytes.length} >>\nstream\n`
      ),
      imgBytes,
      asciiBytes('\nendstream\nendobj\n')
    ]);
    pushObj([
      asciiBytes(`6 0 obj\n<< /Title (${title}) /Producer (tarun-LTM-party-pending Static Export) >>\nendobj\n`)
    ]);

    const xrefStart = cursor;
    let xref = `xref\n0 ${offsets.length}\n0000000000 65535 f \n`;
    for (let i = 1; i < offsets.length; i++) {
      xref += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
    }
    const trailer = `trailer\n<< /Size ${offsets.length} /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;

    const bytes = concatChunks([header, ...objs, asciiBytes(xref + trailer)]);
    return new Blob([bytes], { type: 'application/pdf' });
  }

  global.StaticPdfExport = { buildPdfFromCanvas };
})(typeof window !== 'undefined' ? window : globalThis);
