/* ------------------------------------------------------------------
   ASCII renderer: smooth pixel mosaic with letters on top.
   Change the look from CONFIG only.
------------------------------------------------------------------- */
const CONFIG = {
  text: "MinaMina",        // letters used in the bright areas
  mode: "mix",             // "mix" | "name" | "ramp"
                           //   mix  = symbols in dark/mid areas, your name in bright areas
                           //   name = only your name letters everywhere
                           //   ramp = only symbols (. : - = + * # % @)
  ramp: ".:-=+*#%@",       // symbols from faint to strong
  nameFrom: 0.5,           // (mix mode) brightness where the name letters start

  cellWidth: 5.3,          // target cell width in px (smaller = finer detail, heavier)
  aspect: 1.65,            // cell height / cell width
  oversample: 3,           // samples per cell side (3 = smooth, 1 = rough)

  brightness: 1.2,         // overall brightness boost
  saturation: 1.1,         // color richness (1 = original)
  gamma: 0.95,             // below 1 = brighter midtones
  tint: 0.12,              // strength of the colored square behind each letter (0 = none)
  glyphAlpha: 0.9,         // how solid the letters are
  bloom: 0.35,             // soft glow over bright areas (0 = none)

  background: "#0d0a05",
};

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const makeCanvas = (w, h) => {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
};

/* Shrink the cropped image gradually (halving), then to the exact size.
   This avoids the jagged, noisy result of one huge jump. */
function sampleImage(image, crop, tw, th) {
  let [sx, sy, sw, sh] = crop;
  let source = image;
  let w = Math.round(sw);
  let h = Math.round(sh);

  while (w / 2 >= tw && h / 2 >= th) {
    const nw = Math.round(w / 2);
    const nh = Math.round(h / 2);
    const step = makeCanvas(nw, nh);
    const sctx = step.getContext("2d");
    sctx.imageSmoothingEnabled = true;
    sctx.imageSmoothingQuality = "high";
    sctx.drawImage(source, sx, sy, sw, sh, 0, 0, nw, nh);
    source = step;
    sx = 0; sy = 0; sw = nw; sh = nh;
    w = nw; h = nh;
  }

  const out = makeCanvas(tw, th);
  const octx = out.getContext("2d", { willReadFrequently: true });
  octx.imageSmoothingEnabled = true;
  octx.imageSmoothingQuality = "high";
  octx.drawImage(source, sx, sy, sw, sh, 0, 0, tw, th);
  return octx.getImageData(0, 0, tw, th).data;
}

export function renderAscii(canvas, image) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height || !image || !image.complete || !image.width) return;

  const cfg = CONFIG;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);

  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = cfg.background;
  ctx.fillRect(0, 0, width, height);

  /* ---------- grid ---------- */
  const columns = Math.max(55, Math.min(300, Math.floor(width / cfg.cellWidth)));
  const cw = width / columns;
  const ch = cw * cfg.aspect;
  const rows = Math.ceil(height / ch);

  /* ---------- crop the image to fill the screen (like object-fit: cover) ---------- */
  const screenRatio = (columns * cw) / (rows * ch);
  const imageRatio = image.width / image.height;
  let sx = 0, sy = 0, sw = image.width, sh = image.height;
  if (imageRatio > screenRatio) {
    sw = image.height * screenRatio;
    sx = (image.width - sw) / 2;
  } else {
    sh = image.width / screenRatio;
    sy = (image.height - sh) / 2;
  }

  /* ---------- sample, then average each cell's block of pixels ---------- */
  const o = Math.max(1, Math.round(cfg.oversample));
  const big = sampleImage(image, [sx, sy, sw, sh], columns * o, rows * o);
  const bigW = columns * o;

  const total = columns * rows;
  const R = new Float32Array(total);
  const G = new Float32Array(total);
  const B = new Float32Array(total);
  const L = new Float32Array(total);
  const hist = new Uint32Array(256);

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < columns; x++) {
      let r = 0, g = 0, b = 0;
      for (let j = 0; j < o; j++) {
        for (let i = 0; i < o; i++) {
          const k = ((y * o + j) * bigW + (x * o + i)) * 4;
          r += big[k]; g += big[k + 1]; b += big[k + 2];
        }
      }
      const n = o * o;
      r /= n; g /= n; b /= n;
      const idx = y * columns + x;
      R[idx] = r; G[idx] = g; B[idx] = b;
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      L[idx] = lum;
      hist[Math.min(255, Math.round(lum))]++;
    }
  }

  /* ---------- contrast range: ignore the extreme 2% on each side ---------- */
  let lo = 0, hi = 255, acc = 0;
  for (let i = 0; i < 256; i++) { acc += hist[i]; if (acc >= total * 0.02) { lo = i; break; } }
  acc = 0;
  for (let i = 255; i >= 0; i--) { acc += hist[i]; if (acc >= total * 0.02) { hi = i; break; } }
  const range = Math.max(24, hi - lo);

  /* ---------- letters ---------- */
  const fontSize = cw / 0.6; // monospace glyphs are about 0.6em wide
  ctx.font = `600 ${fontSize}px "Courier New", Menlo, Consolas, monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const name = cfg.text;
  const ramp = cfg.ramp;

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < columns; x++) {
      const idx = y * columns + x;
      const lum = L[idx];
      const n = Math.pow(clamp01((lum - lo) / range), cfg.gamma);

      // richer, brighter color (keeps the original hues)
      let r = lum + (R[idx] - lum) * cfg.saturation;
      let g = lum + (G[idx] - lum) * cfg.saturation;
      let b = lum + (B[idx] - lum) * cfg.saturation;
      const lift = 10 + n * 24;
      r = Math.min(255, r * cfg.brightness + lift);
      g = Math.min(255, g * cfg.brightness + lift);
      b = Math.min(255, b * cfg.brightness + lift);

      const color = `rgb(${r | 0},${g | 0},${b | 0})`;
      const px = x * cw;
      const py = y * ch;

      // soft colored square behind the letter: makes the picture feel smooth
      if (cfg.tint > 0) {
        ctx.globalAlpha = cfg.tint * (0.35 + n * 0.9);
        ctx.fillStyle = color;
        ctx.fillRect(px, py, cw + 0.6, ch + 0.6);
      }

      if (n < 0.06) continue; // darkest areas: tint only, no letter

      let char;
      if (cfg.mode === "name") {
        char = name[(x + y * 2) % name.length];
      } else if (cfg.mode === "ramp") {
        char = ramp[Math.min(ramp.length - 1, Math.floor(n * ramp.length))];
      } else {
        char =
          n >= cfg.nameFrom
            ? name[(x + y * 2) % name.length]
            : ramp[Math.min(ramp.length - 1, Math.floor((n / cfg.nameFrom) * ramp.length))];
      }

      ctx.globalAlpha = clamp01(cfg.glyphAlpha * (0.45 + n * 0.75));
      ctx.fillStyle = color;
      ctx.fillText(char, px + cw / 2, py + ch * 0.55);
    }
  }

  /* ---------- one soft glow over everything (cheap, works in Safari) ---------- */
  if (cfg.bloom > 0) {
    const bw = Math.max(2, Math.round(width / 7));
    const bh = Math.max(2, Math.round(height / 7));
    const small = makeCanvas(bw, bh);
    const sctx = small.getContext("2d");
    sctx.imageSmoothingEnabled = true;
    sctx.imageSmoothingQuality = "high";
    sctx.drawImage(canvas, 0, 0, canvas.width, canvas.height, 0, 0, bw, bh);

    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = cfg.bloom;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(small, 0, 0, width, height);
  }

  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
}