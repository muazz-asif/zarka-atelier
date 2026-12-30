import * as THREE from 'three';

export interface FabricTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  dispose: () => void;
}

export type FabricWeave = 'raw-silk' | 'velvet' | 'wool-silk' | 'lawn';

function hash2D(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

/**
 * Generates seamless procedural PBR weave textures (albedo, bump, roughness)
 * with zero external network dependencies.
 */
export function createFabricTextures(
  baseHex: string,
  weave: FabricWeave,
  maxAnisotropy: number,
  options?: { zariTrim?: boolean; trimColorHex?: string }
): FabricTextureSet {
  const size = 512;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  const baseColor = new THREE.Color(baseHex);
  const rBase = Math.round(baseColor.r * 255);
  const gBase = Math.round(baseColor.g * 255);
  const bBase = Math.round(baseColor.b * 255);

  const aImg = aCtx.createImageData(size, size);
  const bImg = bCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);

  const step = weave === 'raw-silk' ? 2 : weave === 'wool-silk' ? 3 : 4;
  const baseRough =
    weave === 'raw-silk' ? 148 : weave === 'velvet' ? 215 : weave === 'wool-silk' ? 185 : 205;

  for (let y = 0; y < size; y++) {
    // Raw silk slub variation along horizontal weft
    const slub = weave === 'raw-silk' ? (Math.sin(y * 0.45) * 0.5 + hash2D(3, y * 0.3)) * 14 : 0;
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const checker = ((Math.floor(x / step) + Math.floor(y / step)) & 1) === 0;
      const micro = (hash2D(x * 0.65, y * 0.65) - 0.5) * (weave === 'velvet' ? 22 : 12);

      let wave = 0;
      if (weave === 'wool-silk') {
        wave = Math.sin((x + y) * 0.8) * 10;
      } else if (weave === 'raw-silk') {
        wave = (checker ? 8 : -8) + slub * (hash2D(x * 0.08, y) > 0.6 ? 1 : 0.3);
      } else if (weave === 'velvet') {
        wave = Math.sin(x * 0.04) * Math.cos(y * 0.04) * 10 + (checker ? 3 : -3);
      } else {
        wave = (checker ? 6 : -6) + Math.sin(y * 0.9) * 3;
      }

      const delta = wave + micro;
      aImg.data[idx] = Math.max(0, Math.min(255, rBase + delta * 0.55));
      aImg.data[idx + 1] = Math.max(0, Math.min(255, gBase + delta * 0.52));
      aImg.data[idx + 2] = Math.max(0, Math.min(255, bBase + delta * 0.48));
      aImg.data[idx + 3] = 255;

      const bumpVal = Math.max(0, Math.min(255, 128 + wave * 3.5 + micro * 1.4));
      bImg.data[idx] = bumpVal;
      bImg.data[idx + 1] = bumpVal;
      bImg.data[idx + 2] = bumpVal;
      bImg.data[idx + 3] = 255;

      const rVal = Math.max(70, Math.min(248, baseRough + (checker ? -14 : 14) - slub * 0.8));
      rImg.data[idx] = rVal;
      rImg.data[idx + 1] = rVal;
      rImg.data[idx + 2] = rVal;
      rImg.data[idx + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  // Optional delicate woven Pakistani geometric border along lower hem
  if (options?.zariTrim) {
    const trim = options.trimColorHex || '#C89B5B';
    const drawMotifBand = (yStart: number, bandH: number) => {
      aCtx.save();
      bCtx.save();
      rCtx.save();

      aCtx.strokeStyle = trim;
      aCtx.fillStyle = trim;
      bCtx.strokeStyle = '#ffffff';
      bCtx.fillStyle = '#e6e6e6';
      rCtx.fillStyle = '#585858';

      aCtx.lineWidth = 2.5;
      bCtx.lineWidth = 3;

      // Top & bottom double rails
      for (const offset of [0, 6, bandH - 6, bandH]) {
        aCtx.beginPath();
        aCtx.moveTo(0, yStart + offset);
        aCtx.lineTo(size, yStart + offset);
        aCtx.stroke();

        bCtx.beginPath();
        bCtx.moveTo(0, yStart + offset);
        bCtx.lineTo(size, yStart + offset);
        bCtx.stroke();
      }

      // Mughal jaali diamond & rosette motif repeat
      const cell = 32;
      for (let x = 0; x < size; x += cell) {
        const cx = x + cell / 2;
        const cy = yStart + bandH / 2;
        aCtx.beginPath();
        aCtx.moveTo(cx, cy - bandH * 0.3);
        aCtx.lineTo(cx + cell * 0.38, cy);
        aCtx.lineTo(cx, cy + bandH * 0.3);
        aCtx.lineTo(cx - cell * 0.38, cy);
        aCtx.closePath();
        aCtx.stroke();

        bCtx.beginPath();
        bCtx.moveTo(cx, cy - bandH * 0.3);
        bCtx.lineTo(cx + cell * 0.38, cy);
        bCtx.lineTo(cx, cy + bandH * 0.3);
        bCtx.lineTo(cx - cell * 0.38, cy);
        bCtx.closePath();
        bCtx.stroke();

        // Center rosette dot
        aCtx.beginPath();
        aCtx.arc(cx, cy, 4, 0, Math.PI * 2);
        aCtx.fill();

        bCtx.beginPath();
        bCtx.arc(cx, cy, 4.5, 0, Math.PI * 2);
        bCtx.fill();

        rCtx.beginPath();
        rCtx.arc(cx, cy, 10, 0, Math.PI * 2);
        rCtx.fill();
      }

      aCtx.restore();
      bCtx.restore();
      rCtx.restore();
    };

    drawMotifBand(size - 74, 48);
  }

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(weave === 'raw-silk' ? 2 : 3, weave === 'raw-silk' ? 2 : 3);
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.copy(map.repeat);
  bumpMap.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.copy(map.repeat);
  roughnessMap.anisotropy = maxAnisotropy;

  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Generates an intricate antique gold zardozi embroidery strip texture for collars, plackets & cuffs.
 */
export function createZardoziStripTexture(
  bgHex: string,
  goldHex: string,
  maxAnisotropy: number
): FabricTextureSet {
  const w = 256;
  const h = 512;
  const aCanvas = document.createElement('canvas');
  aCanvas.width = w;
  aCanvas.height = h;
  const aCtx = aCanvas.getContext('2d')!;

  const bCanvas = document.createElement('canvas');
  bCanvas.width = w;
  bCanvas.height = h;
  const bCtx = bCanvas.getContext('2d')!;

  const rCanvas = document.createElement('canvas');
  rCanvas.width = w;
  rCanvas.height = h;
  const rCtx = rCanvas.getContext('2d')!;

  aCtx.fillStyle = bgHex;
  aCtx.fillRect(0, 0, w, h);
  bCtx.fillStyle = '#303030';
  bCtx.fillRect(0, 0, w, h);
  rCtx.fillStyle = '#c8c8c8';
  rCtx.fillRect(0, 0, w, h);

  // Borders
  for (const ctx of [aCtx, bCtx, rCtx]) {
    ctx.strokeStyle = ctx === aCtx ? goldHex : ctx === bCtx ? '#f2f2f2' : '#404040';
    ctx.lineWidth = 6;
    ctx.strokeRect(12, 0, w - 24, h);
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 0, w - 48, h);
  }

  // Vine & paisley filigree repeat down the placket
  const repeats = 6;
  const step = h / repeats;
  for (let i = 0; i < repeats; i++) {
    const cy = i * step + step / 2;
    const cx = w / 2;

    aCtx.strokeStyle = goldHex;
    aCtx.fillStyle = goldHex;
    bCtx.strokeStyle = '#ffffff';
    bCtx.fillStyle = '#f0f0f0';
    rCtx.strokeStyle = '#484848';
    rCtx.fillStyle = '#484848';

    for (const ctx of [aCtx, bCtx, rCtx]) {
      ctx.lineWidth = 3.5;
      // Central scalloped medallion
      ctx.beginPath();
      ctx.moveTo(cx, cy - 28);
      ctx.quadraticCurveTo(cx + 38, cy, cx, cy + 28);
      ctx.quadraticCurveTo(cx - 38, cy, cx, cy - 28);
      ctx.stroke();

      // Side petals
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(cx + dir * 48, cy, 18, 9, dir * 0.45, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx + dir * 64, cy - 18, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx + dir * 64, cy + 18, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Inner jewel dot
      ctx.beginPath();
      ctx.arc(cx, cy, 7.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const map = new THREE.CanvasTexture(aCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.anisotropy = maxAnisotropy;

  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Generates a soft radial contact shadow alpha map to ground the plinth and garment.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(0,0,0,0.68)');
  grad.addColorStop(0.5, 'rgba(0,0,0,0.28)');
  grad.addColorStop(1, 'rgba(0,0,0,0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}
