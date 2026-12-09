/**
 * Hybrid Garment ML Analysis Engine:
 * 1. Gemini Vision ML (/api/analyze-garment) when online for high-accuracy garment, color,
 *    pattern (checked/striped/solid/textured/graphic), fabric, and formality classification.
 * 2. Strictly On-Device Computer Vision & K-Means ML fallback (works 100% offline):
 *    - Border-aware background masking
 *    - K-Means (k=5) color clustering (eliminates RGB-averaging Charcoal Grey bias)
 *    - 2D Directional Sobel + Periodicity pattern detector (Checks vs Stripes vs Solid)
 *    - Collar/Placket & Leg-Split silhouette classifier (Formal Shirt vs Polo vs T-Shirt vs Bottoms)
 */

import {
  AnalysisResult,
  GarmentCategory,
  GarmentSubCategory,
  FormalityLevel,
  OccasionType,
  PatternType,
  GenderType,
} from '../types/wardrobe';

export type AnalysisMode = 'auto' | 'offline';

interface HslColor {
  h: number; // 0 - 360
  s: number; // 0 - 100
  l: number; // 0 - 100
}

interface RgbPixel {
  r: number;
  g: number;
  b: number;
}

interface ColorCluster {
  r: number;
  g: number;
  b: number;
  count: number;
  hsl: HslColor;
  hex: string;
}

function rgbToHsl(r: number, g: number, b: number): HslColor {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

function componentToHex(c: number): string {
  const clamped = Math.max(0, Math.min(255, Math.round(c)));
  const hex = clamped.toString(16);
  return hex.length === 1 ? '0' + hex : hex;
}

function rgbToHex(r: number, g: number, b: number): string {
  return '#' + componentToHex(r) + componentToHex(g) + componentToHex(b);
}

function colorDist(a: RgbPixel, b: RgbPixel): number {
  const dr = a.r - b.r;
  const dg = a.g - b.g;
  const db = a.b - b.b;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

// Maps HSL values to accurate wardrobe & Indian skin-tone color naming
export function categorizeColor(hsl: HslColor, hex: string): { name: string; hex: string } {
  const { h, s, l } = hsl;

  if (l >= 86 && s <= 22) {
    return { name: 'White', hex: '#f8fafc' };
  }
  if (l >= 78 && s <= 38 && h >= 28 && h <= 65) {
    return { name: 'Off-White / Ivory', hex: '#fefce8' };
  }
  if (l >= 83 && s <= 28) {
    return { name: 'White', hex: '#f8fafc' };
  }
  if (l <= 16) {
    return { name: 'Black', hex: '#0f172a' };
  }
  if (s <= 13) {
    if (l >= 64) return { name: 'Light Grey', hex: '#cbd5e1' };
    if (l >= 38) return { name: 'Charcoal Grey', hex: '#475569' };
    return { name: 'Dark Slate', hex: '#1e293b' };
  }

  if ((h >= 195 && h <= 255) || (h >= 185 && h < 195 && s > 20)) {
    if (l < 23 && s > 22) return { name: 'Dark Indigo', hex: '#1e1b4b' };
    if (l < 40 && s > 18) return { name: 'Navy Blue', hex: '#1e3a8a' };
    if (l >= 62 && s >= 16) return { name: 'Sky Blue', hex: '#93c5fd' };
    return { name: 'Classic Blue', hex: '#2563eb' };
  }

  if (h >= 40 && h <= 58 && s >= 42 && l >= 35 && l <= 68) {
    return { name: 'Mustard', hex: '#ca8a04' };
  }

  if (h >= 24 && h <= 55) {
    if (l >= 55 && s <= 58) return { name: 'Khaki Beige', hex: '#d4b996' };
    if (l < 45 && s >= 28) return { name: 'Brown / Tan', hex: '#78350f' };
    return { name: 'Camel Tan', hex: '#b45309' };
  }

  if (h >= 10 && h < 24) {
    if (l < 35) return { name: 'Dark Brown', hex: '#451a03' };
    if (s >= 50 && l >= 36 && l <= 60) return { name: 'Rust / Terracotta', hex: '#c2410c' };
    return { name: 'Cognac Brown', hex: '#9a3412' };
  }

  if (h >= 65 && h <= 170) {
    if (h >= 132 && l <= 44 && s >= 35) return { name: 'Emerald Green', hex: '#065f46' };
    if (l <= 48 && s <= 54) return { name: 'Olive Green', hex: '#3f6212' };
    return { name: 'Forest Green', hex: '#166534' };
  }

  if (h >= 330 || h < 10) {
    if (l < 38) return { name: 'Burgundy / Maroon', hex: '#831843' };
    if (l >= 54 && s <= 58) return { name: 'Dusty Pink', hex: '#be7c82' };
    return { name: 'Crimson Red', hex: '#dc2626' };
  }

  if (h >= 265 && h < 330) {
    if (l >= 62) return { name: 'Dusty Pink', hex: '#be7c82' };
    return { name: 'Purple / Plum', hex: '#701a75' };
  }

  return { name: 'Neutral', hex };
}

/**
 * K-Means Color Clustering (k=5) to prevent color washout into Charcoal Grey
 */
function clusterForegroundColors(pixels: RgbPixel[], k: number = 5): ColorCluster[] {
  if (pixels.length === 0) return [];

  // Deterministic spread initialization across pixel array
  const centroids: RgbPixel[] = [];
  const step = Math.max(1, Math.floor(pixels.length / k));
  for (let i = 0; i < k; i++) {
    const p = pixels[Math.min(pixels.length - 1, i * step)];
    centroids.push({ r: p.r, g: p.g, b: p.b });
  }

  const assignments = new Int32Array(pixels.length);

  for (let iter = 0; iter < 8; iter++) {
    const sumR = new Float64Array(k);
    const sumG = new Float64Array(k);
    const sumB = new Float64Array(k);
    const counts = new Int32Array(k);

    for (let i = 0; i < pixels.length; i++) {
      const p = pixels[i];
      let bestIdx = 0;
      let bestDist = Infinity;
      for (let c = 0; c < k; c++) {
        const d = colorDist(p, centroids[c]);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = c;
        }
      }
      assignments[i] = bestIdx;
      sumR[bestIdx] += p.r;
      sumG[bestIdx] += p.g;
      sumB[bestIdx] += p.b;
      counts[bestIdx]++;
    }

    for (let c = 0; c < k; c++) {
      if (counts[c] > 0) {
        centroids[c].r = sumR[c] / counts[c];
        centroids[c].g = sumG[c] / counts[c];
        centroids[c].b = sumB[c] / counts[c];
      }
    }
  }

  const finalCounts = new Int32Array(k);
  for (let i = 0; i < pixels.length; i++) {
    finalCounts[assignments[i]]++;
  }

  const clusters: ColorCluster[] = [];
  for (let c = 0; c < k; c++) {
    if (finalCounts[c] === 0) continue;
    const r = Math.round(centroids[c].r);
    const g = Math.round(centroids[c].g);
    const b = Math.round(centroids[c].b);
    clusters.push({
      r,
      g,
      b,
      count: finalCounts[c],
      hsl: rgbToHsl(r, g, b),
      hex: rgbToHex(r, g, b),
    });
  }

  clusters.sort((a, b) => b.count - a.count);
  return clusters;
}

/**
 * Count oscillation crossings around the series mean (detects rhythmic checks/stripes)
 */
function countMeanCrossings(series: number[], minAmplitude: number): number {
  if (series.length < 4) return 0;
  const mean = series.reduce((acc, v) => acc + v, 0) / series.length;
  let crossings = 0;
  let prevState = 0;

  for (let i = 0; i < series.length; i++) {
    const diff = series[i] - mean;
    if (Math.abs(diff) < minAmplitude) continue;
    const state = diff > 0 ? 1 : -1;
    if (prevState !== 0 && state !== prevState) {
      crossings++;
    }
    prevState = state;
  }
  return crossings;
}

/**
 * 2D Directional Edge + Periodicity Pattern Classifier
 */
function detectPatternOnDevice(
  lumGrid: Float32Array,
  size: number,
  fgMask: Uint8Array
): { pattern: PatternType; verticalPlacketScore: number } {
  const start = Math.floor(size * 0.22);
  const end = Math.floor(size * 0.78);

  let sumGx = 0;
  let sumGy = 0;
  let count = 0;

  const colSums = new Float64Array(end - start);
  const colCounts = new Int32Array(end - start);
  const rowSums = new Float64Array(end - start);
  const rowCounts = new Int32Array(end - start);

  let centerChestEnergy = 0;
  let centerChestCount = 0;
  let outerEnergy = 0;
  let outerCount = 0;
  let placketEnergy = 0;
  let placketCount = 0;

  const midX = Math.floor(size * 0.5);

  for (let y = start + 1; y < end - 1; y++) {
    for (let x = start + 1; x < end - 1; x++) {
      const idx = y * size + x;
      if (!fgMask[idx]) continue;

      const gx = Math.abs(lumGrid[idx + 1] - lumGrid[idx - 1]);
      const gy = Math.abs(lumGrid[(y + 1) * size + x] - lumGrid[(y - 1) * size + x]);
      sumGx += gx;
      sumGy += gy;
      count++;

      colSums[x - start] += lumGrid[idx];
      colCounts[x - start]++;
      rowSums[y - start] += lumGrid[idx];
      rowCounts[y - start]++;

      const edgeMag = gx + gy;
      const inChest = x >= size * 0.36 && x <= size * 0.64 && y >= size * 0.28 && y <= size * 0.58;
      if (inChest) {
        centerChestEnergy += edgeMag;
        centerChestCount++;
      } else {
        outerEnergy += edgeMag;
        outerCount++;
      }

      // Check vertical center placket line (button-down shirt cue)
      if (Math.abs(x - midX) <= 3 && y >= size * 0.22 && y <= size * 0.72) {
        placketEnergy += gx;
        placketCount++;
      }
    }
  }

  if (count < 40) {
    return { pattern: 'solid', verticalPlacketScore: 0 };
  }

  const meanGx = sumGx / count;
  const meanGy = sumGy / count;

  const colProfile: number[] = [];
  for (let i = 0; i < colSums.length; i++) {
    if (colCounts[i] > 3) colProfile.push(colSums[i] / colCounts[i]);
  }
  const rowProfile: number[] = [];
  for (let i = 0; i < rowSums.length; i++) {
    if (rowCounts[i] > 3) rowProfile.push(rowSums[i] / rowCounts[i]);
  }

  const xCrossings = countMeanCrossings(colProfile, 4.5);
  const yCrossings = countMeanCrossings(rowProfile, 4.5);

  const avgChest = centerChestCount > 0 ? centerChestEnergy / centerChestCount : 0;
  const avgOuter = outerCount > 0 ? outerEnergy / outerCount : 0;
  const avgPlacket = placketCount > 0 ? placketEnergy / placketCount : 0;
  const verticalPlacketScore = meanGx > 0 ? avgPlacket / (meanGx + 2) : 0;

  // 1. Checked / Plaid / Gingham: oscillations & edge energy in BOTH horizontal and vertical axes
  if (
    (xCrossings >= 4 && yCrossings >= 4 && meanGx > 7 && meanGy > 7) ||
    (meanGx > 11 && meanGy > 11 && Math.min(meanGx, meanGy) / Math.max(meanGx, meanGy) > 0.58 && xCrossings >= 3 && yCrossings >= 3)
  ) {
    return { pattern: 'checked', verticalPlacketScore };
  }

  // 2. Striped: strong directional dominance + periodic crossings along one axis
  if (
    (meanGx > 1.4 * meanGy && xCrossings >= 4 && meanGx > 6) ||
    (meanGy > 1.4 * meanGx && yCrossings >= 4 && meanGy > 6)
  ) {
    return { pattern: 'striped', verticalPlacketScore };
  }

  // 3. Graphic tee / localized print
  if (avgChest > 18 && avgChest > avgOuter * 1.75) {
    return { pattern: 'graphic', verticalPlacketScore };
  }

  // 4. Textured fabric (knit, tweed, linen)
  if (meanGx + meanGy > 17) {
    return { pattern: 'textured', verticalPlacketScore };
  }

  return { pattern: 'solid', verticalPlacketScore };
}

/**
 * Resize image on canvas cleanly (used both for fast on-device CV and optional Vision ML upload)
 */
async function prepareCanvasAnalysis(file: File): Promise<{
  sampleSize: number;
  data: Uint8ClampedArray;
  aspectRatio: number;
  jpegBase64: string;
}> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        try {
          const width = img.naturalWidth || img.width;
          const height = img.naturalHeight || img.height;
          const aspectRatio = width / Math.max(1, height);

          // 192x192 CV analysis canvas
          const sampleSize = 192;
          const cvCanvas = document.createElement('canvas');
          cvCanvas.width = sampleSize;
          cvCanvas.height = sampleSize;
          const cvCtx = cvCanvas.getContext('2d', { willReadFrequently: true });
          if (!cvCtx) throw new Error('Canvas 2D context not available');

          cvCtx.drawImage(img, 0, 0, sampleSize, sampleSize);
          const imageData = cvCtx.getImageData(0, 0, sampleSize, sampleSize);

          // Max 640px JPEG for Vision ML endpoint
          const maxDim = 640;
          const scale = Math.min(1, maxDim / Math.max(width, height));
          const mlW = Math.max(1, Math.round(width * scale));
          const mlH = Math.max(1, Math.round(height * scale));
          const mlCanvas = document.createElement('canvas');
          mlCanvas.width = mlW;
          mlCanvas.height = mlH;
          const mlCtx = mlCanvas.getContext('2d');
          if (mlCtx) {
            mlCtx.drawImage(img, 0, 0, mlW, mlH);
          }
          const jpegBase64 = mlCanvas.toDataURL('image/jpeg', 0.84);

          resolve({
            sampleSize,
            data: imageData.data,
            aspectRatio,
            jpegBase64,
          });
        } catch (err) {
          reject(err);
        }
      };
      img.onerror = () => reject(new Error('Failed to load image file into canvas'));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error('Failed to read file contents'));
    reader.readAsDataURL(file);
  });
}

function runOnDeviceMlEngine(
  fileNameLower: string,
  sampleSize: number,
  data: Uint8ClampedArray,
  aspectRatio: number,
  gender: GenderType = 'male'
): AnalysisResult {
  // 1. Estimate border background colors from outer 8% perimeter
  const borderPixels: RgbPixel[] = [];
  const margin = Math.floor(sampleSize * 0.08);

  for (let y = 0; y < sampleSize; y += 2) {
    for (let x = 0; x < sampleSize; x += 2) {
      if (x < margin || x >= sampleSize - margin || y < margin || y >= sampleSize - margin) {
        const idx = (y * sampleSize + x) * 4;
        if (data[idx + 3] >= 100) {
          borderPixels.push({ r: data[idx], g: data[idx + 1], b: data[idx + 2] });
        }
      }
    }
  }

  const bgClusters = clusterForegroundColors(borderPixels, 3);
  const lumGrid = new Float32Array(sampleSize * sampleSize);
  const fgMask = new Uint8Array(sampleSize * sampleSize);
  const fgPixels: RgbPixel[] = [];

  // Track bounding box & leg-split ratio
  let minFgX = sampleSize;
  let maxFgX = 0;
  let minFgY = sampleSize;
  let maxFgY = 0;
  let lowerCenterTotal = 0;
  let lowerCenterBg = 0;

  const innerMin = Math.floor(sampleSize * 0.1);
  const innerMax = Math.floor(sampleSize * 0.9);

  for (let y = 0; y < sampleSize; y++) {
    for (let x = 0; x < sampleSize; x++) {
      const idx = (y * sampleSize + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const a = data[idx + 3];
      const gridIdx = y * sampleSize + x;

      lumGrid[gridIdx] = 0.299 * r + 0.587 * g + 0.114 * b;

      if (a < 80) continue;
      if (x < innerMin || x >= innerMax || y < innerMin || y >= innerMax) continue;

      const px: RgbPixel = { r, g, b };
      const matchesBg = bgClusters.some((bg) => bg.count > borderPixels.length * 0.25 && colorDist(px, bg) < 34);

      if (y >= sampleSize * 0.58 && y <= sampleSize * 0.86 && x >= sampleSize * 0.44 && x <= sampleSize * 0.56) {
        lowerCenterTotal++;
        if (matchesBg) lowerCenterBg++;
      }

      if (!matchesBg) {
        fgMask[gridIdx] = 1;
        if (x % 2 === 0 && y % 2 === 0) {
          fgPixels.push(px);
        }
        if (x < minFgX) minFgX = x;
        if (x > maxFgX) maxFgX = x;
        if (y < minFgY) minFgY = y;
        if (y > maxFgY) maxFgY = y;
      }
    }
  }

  // Fallback: if garment matches background (e.g. white shirt on white backdrop), sample center 65%
  if (fgPixels.length < 180) {
    fgPixels.length = 0;
    const cMin = Math.floor(sampleSize * 0.18);
    const cMax = Math.floor(sampleSize * 0.82);
    for (let y = cMin; y < cMax; y += 2) {
      for (let x = cMin; x < cMax; x += 2) {
        const idx = (y * sampleSize + x) * 4;
        if (data[idx + 3] < 80) continue;
        fgMask[y * sampleSize + x] = 1;
        fgPixels.push({ r: data[idx], g: data[idx + 1], b: data[idx + 2] });
      }
    }
  }

  // 2. K-Means Color Clustering
  const clusters = clusterForegroundColors(fgPixels, 5);
  const totalFg = fgPixels.length || 1;

  // Prefer vibrant chromatic garment cluster if it has meaningful share (>= 20%) over neutral grey/shadow cluster
  let chosenCluster = clusters[0];
  if (chosenCluster && chosenCluster.hsl.s <= 16) {
    const chromaticCandidate = clusters.find((c) => c.hsl.s >= 22 && c.count / totalFg >= 0.2);
    if (chromaticCandidate) {
      chosenCluster = chromaticCandidate;
    }
  }

  const dominantHsl = chosenCluster ? chosenCluster.hsl : { h: 215, s: 50, l: 45 };
  const rawHex = chosenCluster ? chosenCluster.hex : '#1e3a8a';
  const { name: colorName, hex: cleanHex } = categorizeColor(dominantHsl, rawHex);
  const secondaryCluster = clusters.find((c) => c !== chosenCluster && c.count / totalFg >= 0.12);

  // 3. Directional Pattern Detection
  const { pattern: detectedPattern, verticalPlacketScore } = detectPatternOnDevice(lumGrid, sampleSize, fgMask);

  // 4. Garment & Formality Classification
  const fgHeight = Math.max(1, maxFgY - minFgY);
  const fgWidth = Math.max(1, maxFgX - minFgX);
  const fgRatio = fgWidth / fgHeight;
  const lowerSplitRatio = lowerCenterTotal > 0 ? lowerCenterBg / lowerCenterTotal : 0;

  let detectedCategory: GarmentCategory = 'top';
  let detectedSubCategory: GarmentSubCategory = gender === 'female' ? 'blouse' : 'formal_shirt';
  let detectedFormality: FormalityLevel = 'smart_casual';
  let detectedOccasion: OccasionType = 'smart_casual';
  let confidence = 0.8;

  // Filename keyword hints first
  if (
    fileNameLower.includes('saree') ||
    fileNameLower.includes('sari') ||
    fileNameLower.includes('lehenga') ||
    fileNameLower.includes('anarkali')
  ) {
    detectedCategory = 'top';
    detectedSubCategory = 'saree_lehenga';
    detectedFormality = 'formal';
    detectedOccasion = 'traditional';
    confidence = 0.96;
  } else if (
    fileNameLower.includes('nehru') ||
    fileNameLower.includes('waistcoat') ||
    fileNameLower.includes('modi jacket') ||
    fileNameLower.includes('bandi')
  ) {
    detectedCategory = 'top';
    detectedSubCategory = 'nehru_jacket';
    detectedFormality = 'formal';
    detectedOccasion = 'traditional';
    confidence = 0.96;
  } else if (fileNameLower.includes('sherwani')) {
    detectedCategory = 'top';
    detectedSubCategory = 'sherwani';
    detectedFormality = 'formal';
    detectedOccasion = 'traditional';
    confidence = 0.96;
  } else if (
    fileNameLower.includes('kurta') ||
    fileNameLower.includes('kurti') ||
    fileNameLower.includes('ethnic') ||
    fileNameLower.includes('traditional')
  ) {
    detectedCategory = 'top';
    detectedSubCategory = 'kurta';
    detectedFormality = 'formal';
    detectedOccasion = 'traditional';
    confidence = 0.95;
  } else if (fileNameLower.includes('pyjama') || fileNameLower.includes('pajama') || fileNameLower.includes('churidar') || fileNameLower.includes('dhoti')) {
    detectedCategory = 'bottom';
    detectedSubCategory = 'pyjama_dhoti';
    detectedFormality = 'formal';
    detectedOccasion = 'traditional';
    confidence = 0.95;
  } else if (fileNameLower.includes('mojari') || fileNameLower.includes('jutti')) {
    detectedCategory = 'footwear';
    detectedSubCategory = 'traditional_footwear';
    detectedFormality = 'formal';
    detectedOccasion = 'traditional';
    confidence = 0.95;
  } else if (fileNameLower.includes('tshirt') || fileNameLower.includes('t-shirt') || fileNameLower.includes('tee')) {
    detectedCategory = 'top';
    detectedSubCategory = 'tshirt';
    detectedFormality = 'casual';
    detectedOccasion = 'casual';
    confidence = 0.95;
  } else if (fileNameLower.includes('polo')) {
    detectedCategory = 'top';
    detectedSubCategory = 'polo';
    detectedFormality = 'smart_casual';
    detectedOccasion = 'smart_casual';
    confidence = 0.94;
  } else if (
    fileNameLower.includes('formal_shirt') ||
    fileNameLower.includes('formal shirt') ||
    fileNameLower.includes('dress_shirt') ||
    fileNameLower.includes('oxford') ||
    fileNameLower.includes('shirt')
  ) {
    detectedCategory = 'top';
    detectedSubCategory = gender === 'female' ? 'blouse' : 'formal_shirt';
    detectedFormality = detectedPattern === 'checked' ? 'smart_casual' : 'formal';
    detectedOccasion = detectedPattern === 'checked' ? 'smart_casual' : 'business_formal';
    confidence = 0.93;
  } else if (fileNameLower.includes('blazer') || fileNameLower.includes('suit jacket') || fileNameLower.includes('coat')) {
    detectedCategory = 'top';
    detectedSubCategory = 'blazer';
    detectedFormality = 'formal';
    detectedOccasion = 'business_formal';
    confidence = 0.94;
  } else if (fileNameLower.includes('trouser') || fileNameLower.includes('formal pant') || fileNameLower.includes('slack')) {
    detectedCategory = 'bottom';
    detectedSubCategory = 'trousers';
    detectedFormality = 'formal';
    detectedOccasion = 'business_formal';
    confidence = 0.95;
  } else if (fileNameLower.includes('chino') || fileNameLower.includes('pant')) {
    detectedCategory = 'bottom';
    detectedSubCategory = 'chinos';
    detectedFormality = 'smart_casual';
    detectedOccasion = 'smart_casual';
    confidence = 0.92;
  } else if (fileNameLower.includes('jean') || fileNameLower.includes('denim')) {
    detectedCategory = 'bottom';
    detectedSubCategory = 'jeans';
    detectedFormality = 'casual';
    detectedOccasion = 'casual';
    confidence = 0.94;
  } else if (fileNameLower.includes('dress shoe') || fileNameLower.includes('oxford shoe') || fileNameLower.includes('derby')) {
    detectedCategory = 'footwear';
    detectedSubCategory = 'dress_shoes';
    detectedFormality = 'formal';
    detectedOccasion = 'business_formal';
    confidence = 0.95;
  } else if (fileNameLower.includes('loafer')) {
    detectedCategory = 'footwear';
    detectedSubCategory = 'loafers';
    detectedFormality = 'smart_casual';
    detectedOccasion = 'smart_casual';
    confidence = 0.93;
  } else if (fileNameLower.includes('sneaker') || fileNameLower.includes('trainer')) {
    detectedCategory = 'footwear';
    detectedSubCategory = 'sneakers';
    detectedFormality = 'casual';
    detectedOccasion = 'casual';
    confidence = 0.94;
  } else if (fileNameLower.includes('shoe') || fileNameLower.includes('footwear')) {
    detectedCategory = 'footwear';
    detectedSubCategory = dominantHsl.l < 34 ? (gender === 'female' ? 'heels' : 'dress_shoes') : 'sneakers';
    detectedFormality = dominantHsl.l < 34 ? 'formal' : 'casual';
    detectedOccasion = dominantHsl.l < 34 ? 'business_formal' : 'casual';
    confidence = 0.87;
  } else if (fileNameLower.includes('watch') || fileNameLower.includes('timepiece')) {
    detectedCategory = 'accessory';
    detectedSubCategory = 'watch';
    detectedFormality = 'formal';
    detectedOccasion = 'business_formal';
    confidence = 0.96;
  } else if (fileNameLower.includes('sock')) {
    detectedCategory = 'accessory';
    detectedSubCategory = 'socks';
    detectedFormality = 'formal';
    detectedOccasion = 'business_formal';
    confidence = 0.95;
  } else if (fileNameLower.includes('belt')) {
    detectedCategory = 'accessory';
    detectedSubCategory = 'belt';
    detectedFormality = 'formal';
    detectedOccasion = 'business_formal';
    confidence = 0.96;
  } else if (fileNameLower.includes('blouse')) {
    detectedCategory = 'top';
    detectedSubCategory = 'blouse';
    detectedFormality = 'formal';
    detectedOccasion = 'business_formal';
    confidence = 0.94;
  } else if (fileNameLower.includes('skirt')) {
    detectedCategory = 'bottom';
    detectedSubCategory = 'skirt';
    detectedFormality = 'formal';
    detectedOccasion = 'business_formal';
    confidence = 0.94;
  } else if (fileNameLower.includes('heel') || fileNameLower.includes('pump')) {
    detectedCategory = 'footwear';
    detectedSubCategory = 'heels';
    detectedFormality = 'formal';
    detectedOccasion = 'business_formal';
    confidence = 0.94;
  } else if (fileNameLower.includes('flat') || fileNameLower.includes('belli')) {
    detectedCategory = 'footwear';
    detectedSubCategory = 'flats';
    detectedFormality = 'smart_casual';
    detectedOccasion = 'smart_casual';
    confidence = 0.93;
  } else if (fileNameLower.includes('dress') || fileNameLower.includes('gown')) {
    detectedCategory = 'top';
    detectedSubCategory = 'dress';
    detectedFormality = 'formal';
    detectedOccasion = 'party';
    confidence = 0.93;
  } else {
    // Pure visual ML feature inference (No Charcoal Grey / T-shirt bias!)
    const isBottomSilhouette = aspectRatio < 0.72 || fgRatio < 0.62 || lowerSplitRatio > 0.28;
    const isWideAccessoryOrShoe = aspectRatio >= 1.32 || fgRatio > 1.35;

    if (isBottomSilhouette) {
      detectedCategory = 'bottom';
      if (colorName === 'Navy Blue' || colorName === 'Black' || colorName === 'Charcoal Grey' || colorName === 'Dark Slate') {
        detectedSubCategory = gender === 'female' ? 'skirt' : 'trousers';
        detectedFormality = 'formal';
        detectedOccasion = 'business_formal';
      } else if (colorName === 'Dark Indigo' || colorName === 'Classic Blue') {
        detectedSubCategory = 'jeans';
        detectedFormality = 'casual';
        detectedOccasion = 'casual';
      } else {
        detectedSubCategory = 'chinos';
        detectedFormality = 'smart_casual';
        detectedOccasion = 'smart_casual';
      }
      confidence = 0.82;
    } else if (isWideAccessoryOrShoe) {
      if (fgRatio > 2.1 && dominantHsl.l < 42) {
        detectedCategory = 'accessory';
        detectedSubCategory = 'belt';
        detectedFormality = 'formal';
        detectedOccasion = 'business_formal';
      } else if (dominantHsl.l < 38) {
        detectedCategory = 'footwear';
        detectedSubCategory = gender === 'female' ? 'heels' : 'dress_shoes';
        detectedFormality = 'formal';
        detectedOccasion = 'business_formal';
      } else {
        detectedCategory = 'footwear';
        detectedSubCategory = 'sneakers';
        detectedFormality = 'casual';
        detectedOccasion = 'casual';
      }
      confidence = 0.79;
    } else {
      // Top garment: distinguish Formal Shirt / Blouse vs Polo vs Casual T-shirt
      detectedCategory = 'top';
      if (detectedPattern === 'striped') {
        detectedSubCategory = gender === 'female' ? 'blouse' : 'formal_shirt';
        detectedFormality = 'formal';
        detectedOccasion = 'business_formal';
        confidence = 0.85;
      } else if (detectedPattern === 'checked') {
        detectedSubCategory = gender === 'female' ? 'blouse' : 'formal_shirt';
        detectedFormality = 'smart_casual';
        detectedOccasion = 'smart_casual';
        confidence = 0.85;
      } else if (detectedPattern === 'graphic') {
        detectedSubCategory = 'tshirt';
        detectedFormality = 'casual';
        detectedOccasion = 'casual';
        confidence = 0.86;
      } else if (
        verticalPlacketScore >= 1.05 ||
        colorName === 'White' ||
        colorName === 'Off-White / Ivory' ||
        colorName === 'Sky Blue'
      ) {
        detectedSubCategory = gender === 'female' ? 'blouse' : 'formal_shirt';
        detectedFormality = 'formal';
        detectedOccasion = 'business_formal';
        confidence = 0.83;
      } else if (detectedPattern === 'textured') {
        detectedSubCategory = gender === 'female' ? 'dress' : 'polo';
        detectedFormality = 'smart_casual';
        detectedOccasion = 'smart_casual';
        confidence = 0.8;
      } else {
        detectedSubCategory = 'tshirt';
        detectedFormality = 'casual';
        detectedOccasion = 'casual';
        confidence = 0.78;
      }
    }
  }

  return {
    category: detectedCategory,
    subCategory: detectedSubCategory,
    colorName,
    colorHex: cleanHex,
    secondaryColorHex: secondaryCluster?.hex,
    formality: detectedFormality,
    occasion: detectedOccasion,
    pattern: detectedPattern,
    confidence: Math.round(confidence * 100) / 100,
    aspectRatio: Math.round(aspectRatio * 100) / 100,
    dominantHsl,
    engineUsed: 'on_device_ml',
    reason: `On-device K-Means & directional pattern analysis detected ${colorName} ${detectedPattern} (${detectedFormality.replace('_', ' ')}).`,
  };
}

/**
 * Analyzes an uploaded garment photo.
 * Uses Vision ML (/api/analyze-garment) when online in 'auto' mode, with seamless
 * fallback to the K-Means + Directional Pattern On-Device ML engine when offline.
 */
export async function analyzeGarmentImage(
  file: File,
  options?: { mode?: AnalysisMode; gender?: GenderType }
): Promise<AnalysisResult> {
  const mode = options?.mode ?? 'auto';
  const gender = options?.gender ?? 'male';
  const fileNameLower = file.name.toLowerCase();

  const { sampleSize, data, aspectRatio, jpegBase64 } = await prepareCanvasAnalysis(file);
  const onDeviceResult = runOnDeviceMlEngine(fileNameLower, sampleSize, data, aspectRatio, gender);

  if (mode === 'offline' || !navigator.onLine) {
    return onDeviceResult;
  }

  try {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 14000);

    const response = await fetch('/api/analyze-garment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        imageBase64: jpegBase64,
        mimeType: 'image/jpeg',
        fileName: file.name,
        gender,
      }),
      signal: controller.signal,
    });

    window.clearTimeout(timeoutId);

    if (!response.ok) {
      return onDeviceResult;
    }

    const mlData = (await response.json()) as {
      category?: GarmentCategory;
      subCategory?: GarmentSubCategory;
      colorName?: string;
      colorHex?: string;
      secondaryColorHex?: string;
      pattern?: PatternType;
      formality?: FormalityLevel;
      occasion?: OccasionType;
      fabric?: string;
      confidence?: number;
      reason?: string;
    };

    if (!mlData.subCategory || !mlData.colorName) {
      return onDeviceResult;
    }

    return {
      category: mlData.category || onDeviceResult.category,
      subCategory: mlData.subCategory,
      colorName: mlData.colorName,
      colorHex: mlData.colorHex || onDeviceResult.colorHex,
      secondaryColorHex: mlData.secondaryColorHex || onDeviceResult.secondaryColorHex,
      formality: mlData.formality || onDeviceResult.formality,
      occasion: mlData.occasion || onDeviceResult.occasion,
      pattern: mlData.pattern || onDeviceResult.pattern,
      fabric: mlData.fabric || '',
      confidence: mlData.confidence ?? 0.95,
      aspectRatio: onDeviceResult.aspectRatio,
      dominantHsl: onDeviceResult.dominantHsl,
      engineUsed: 'vision_ml',
      reason: mlData.reason || `Vision ML identified ${mlData.colorName} ${mlData.pattern} ${mlData.subCategory.replace('_', ' ')}.`,
    };
  } catch {
    // Network offline or timeout -> return upgraded on-device result cleanly
    return onDeviceResult;
  }
}
