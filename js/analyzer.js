/**
 * Real HTML5 Canvas Pixel Analysis Engine for PointlessPixel.
 * Inspects actual pixel RGB/HSL values, geometry, and luminance distribution.
 */

function rgbToHsl(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;
  const l = (max + min) / 2;

  let h = 0;
  let s = 0;

  if (delta !== 0) {
    s = delta / (1 - Math.abs(2 * l - 1));
    switch (max) {
      case rn:
        h = 60 * (((gn - bn) / delta) % 6);
        break;
      case gn:
        h = 60 * ((bn - rn) / delta + 2);
        break;
      default:
        h = 60 * ((rn - gn) / delta + 4);
        break;
    }
  }

  if (h < 0) h += 360;
  return { h, s: s * 100, l: l * 100 };
}

function toHex(n) {
  return Math.round(n).toString(16).padStart(2, '0').toUpperCase();
}

function classifyShape(width, height) {
  const ratio = width / height;
  if (ratio >= 1.85) {
    return {
      verdict: 'Aggressively Wide Panorama',
      note: `At ${ratio.toFixed(2)}:1, this image insists on stretching across your desk.`
    };
  }
  if (ratio > 1.06) {
    return {
      verdict: 'Certified Horizontal Rectangle',
      note: `Wider than it is tall (${ratio.toFixed(2)}:1) — classic landscape posture.`
    };
  }
  if (ratio >= 0.94 && ratio <= 1.06) {
    return {
      verdict: 'Suspiciously Exact Square',
      note: `Ratio is ${ratio.toFixed(2)}:1 — equal on all sides with zero favoritism.`
    };
  }
  if (ratio <= 0.62) {
    return {
      verdict: 'Towering Vertical Skyscraper',
      note: `Tall and dramatic (${ratio.toFixed(2)}:1) — practically a digital giraffe.`
    };
  }
  return {
    verdict: 'Vertically Ambitious Portrait',
    note: `Taller than it is wide (${ratio.toFixed(2)}:1) — prefers standing upright.`
  };
}

function describeYellow(pct) {
  if (pct >= 40) return 'Extreme Lemon Alert — sunglasses advised.';
  if (pct >= 20) return 'Substantially Yellow — certified duck-grade pigment.';
  if (pct >= 5) return 'Mild Yellow Presence — a polite splash of sunshine.';
  if (pct >= 0.5) return 'Trace Yellow Detected — blink and you might miss it.';
  return 'Virtually Yellow-Free — dangerously low potassium vibes.';
}

function describeVibe(avgSat, avgLum, yellowPct, ratio) {
  if (yellowPct >= 25 && avgLum >= 55) return 'Aggressively Cheerful Citrus Energy';
  if (avgLum < 38) return 'Brooding Late-Night Documentary';
  if (avgSat < 22) return 'Tax-Audit Minimalist Calm';
  if (ratio >= 1.85) return 'Epic Desktop Wallpaper Ambition';
  if (ratio < 0.75) return 'Standing Tall at Attention';
  return 'Politely Balanced Everyday Pixels';
}

function describeInkRegret(inkPct) {
  if (inkPct >= 65) return 'Severe — Your printer just hid under the desk.';
  if (inkPct >= 40) return 'Moderate — Cyan cartridge is visibly sweating.';
  if (inkPct >= 20) return 'Low — Economical and paper-friendly.';
  return 'Minimal — Mostly air and optimism.';
}

function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode this image file. Please try a standard PNG, JPG, GIF, WebP, or SVG image.'));
    img.src = src;
  });
}

/**
 * Analyzes an image source URL (data URL or object URL) and returns useless yet
 * mathematically accurate pixel statistics.
 */
export async function analyzeImageSource(src, label) {
  const img = await loadImageElement(src);
  const naturalWidth = img.naturalWidth || img.width || 1;
  const naturalHeight = img.naturalHeight || img.height || 1;

  // Downsample large uploads to keep pixel scanning snappy (< 25ms)
  const maxDim = 240;
  const scale = Math.min(1, maxDim / Math.max(naturalWidth, naturalHeight));
  const sampleW = Math.max(1, Math.round(naturalWidth * scale));
  const sampleH = Math.max(1, Math.round(naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = sampleW;
  canvas.height = sampleH;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, sampleW, sampleH);

  const { data } = ctx.getImageData(0, 0, sampleW, sampleH);
  const totalSampled = sampleW * sampleH;

  let yellowCount = 0;
  let blueCount = 0;
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  let sumSat = 0;
  let sumLum = 0;

  let topDarkSum = 0;
  let topCount = 0;
  let bottomDarkSum = 0;
  let bottomCount = 0;

  let leftDarkSum = 0;
  let leftCount = 0;
  let rightDarkSum = 0;
  let rightCount = 0;

  const midY = Math.floor(sampleH / 2);
  const midX = Math.floor(sampleW / 2);

  for (let y = 0; y < sampleH; y++) {
    for (let x = 0; x < sampleW; x++) {
      const idx = (y * sampleW + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const a = data[idx + 3];

      // Composite transparent pixels over white background for realistic luminance
      const alpha = a / 255;
      const cr = r * alpha + 255 * (1 - alpha);
      const cg = g * alpha + 255 * (1 - alpha);
      const cb = b * alpha + 255 * (1 - alpha);

      sumR += cr;
      sumG += cg;
      sumB += cb;

      const { h, s, l } = rgbToHsl(cr, cg, cb);
      sumSat += s;
      sumLum += l;

      // Yellow hue band: 40° to 68° with noticeable saturation & neither pitch-black nor near-white
      if (h >= 40 && h <= 68 && s >= 30 && l >= 22 && l <= 88) {
        yellowCount++;
      }

      // "Sort of blue" band: 170° to 255°
      if (h >= 170 && h <= 255 && s >= 18 && l >= 12 && l <= 90) {
        blueCount++;
      }

      // Perceived luminance (0..1) and darkness (0..1)
      const relLum = (0.2126 * cr + 0.7152 * cg + 0.0722 * cb) / 255;
      const darkness = 1 - relLum;

      if (y < midY) {
        topDarkSum += darkness;
        topCount++;
      } else {
        bottomDarkSum += darkness;
        bottomCount++;
      }

      if (x < midX) {
        leftDarkSum += darkness;
        leftCount++;
      } else {
        rightDarkSum += darkness;
        rightCount++;
      }
    }
  }

  const avgR = sumR / totalSampled;
  const avgG = sumG / totalSampled;
  const avgB = sumB / totalSampled;
  const avgHex = `#${toHex(avgR)}${toHex(avgG)}${toHex(avgB)}`;
  const avgSat = sumSat / totalSampled;
  const avgLum = sumLum / totalSampled;

  const yellowPct = (yellowCount / totalSampled) * 100;
  const bluePct = (blueCount / totalSampled) * 100;

  // Distance to Corporate Beige (#F5F5DC -> 245, 245, 220)
  const beigeDist = Math.hypot(avgR - 245, avgG - 245, avgB - 220);
  const beigeProximity = Math.max(0, 100 - beigeDist / 4.4167);

  // Geometry
  const shape = classifyShape(naturalWidth, naturalHeight);
  const ratio = naturalWidth / naturalHeight;
  const bananasWide = ratio / 1.75;
  const totalPixels = naturalWidth * naturalHeight;
  const perimeterPixels =
    naturalWidth > 1 && naturalHeight > 1
      ? 2 * naturalWidth + 2 * naturalHeight - 4
      : totalPixels;
  const perimeterPct = (perimeterPixels / totalPixels) * 100;

  // Visual Physics
  const topDark = topCount ? (topDarkSum / topCount) * 100 : 0;
  const bottomDark = bottomCount ? (bottomDarkSum / bottomCount) * 100 : 0;
  const verticalDiff = bottomDark - topDark;
  let gravityText = 'Perfectly balanced vertically — will not tip over.';
  if (verticalDiff > 3) {
    gravityText = `Bottom-heavy by ${verticalDiff.toFixed(1)}% — structurally stable on a shelf.`;
  } else if (verticalDiff < -3) {
    gravityText = `Top-heavy by ${Math.abs(verticalDiff).toFixed(1)}% — handle carefully, mild tip risk.`;
  }

  const leftDark = leftCount ? (leftDarkSum / leftCount) * 100 : 0;
  const rightDark = rightCount ? (rightDarkSum / rightCount) * 100 : 0;
  const horizontalDiff = rightDark - leftDark;
  let leanText = 'Horizontally centered within 3% tolerance.';
  if (horizontalDiff > 3) {
    leanText = `Leans right by ${horizontalDiff.toFixed(1)}% visual weight.`;
  } else if (horizontalDiff < -3) {
    leanText = `Leans left by ${Math.abs(horizontalDiff).toFixed(1)}% visual weight.`;
  }

  const inkRegretPct = ((topDarkSum + bottomDarkSum) / totalSampled) * 100;
  const vibe = describeVibe(avgSat, avgLum, yellowPct, ratio);

  return {
    label,
    naturalWidth,
    naturalHeight,
    totalPixels,
    yellowPct,
    yellowNote: describeYellow(yellowPct),
    bluePct,
    beigeProximity,
    avgHex,
    avgRgbText: `rgb(${Math.round(avgR)}, ${Math.round(avgG)}, ${Math.round(avgB)})`,
    shapeVerdict: shape.verdict,
    shapeNote: shape.note,
    aspectRatio: ratio,
    bananasWide,
    corners: 4,
    perimeterPct,
    gravityText,
    leanText,
    inkRegretPct,
    inkRegretNote: describeInkRegret(inkRegretPct),
    vibe,
    headlineVerdict: `${shape.verdict} with ${yellowPct.toFixed(1)}% certified yellow and 4 confirmed corners.`
  };
}
