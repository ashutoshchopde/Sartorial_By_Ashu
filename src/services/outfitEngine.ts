/**
 * Styling and outfit coordination engine for Men, Women, and Matching Couple Outfits.
 * Combines HSL color-wheel harmony, pattern-pairing rules, cross-piece formality cohesion,
 * leather/watch/socks alignment, and couple coordination strategies.
 */

import {
  WardrobeItem,
  DressCode,
  OutfitRecommendation,
  CoupleOutfitRecommendation,
  GenderType,
  OccasionType,
  PatternType,
} from '../types/wardrobe';
import { PUNE_CATEGORY_GUIDES, WOMENS_CATEGORY_GUIDES } from './stylingGuide';

interface HslColor {
  h: number;
  s: number;
  l: number;
}

export interface CustomOutfitOverrides {
  topId?: string;
  bottomId?: string;
  footwearId?: string;
  beltId?: string;
  watchId?: string;
  socksId?: string;
}

function hexToHsl(hex?: string): HslColor {
  if (!hex || !/^#?[0-9a-fA-F]{6}$/.test(hex)) {
    return { h: 215, s: 25, l: 45 };
  }
  const clean = hex.startsWith('#') ? hex.slice(1) : hex;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;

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

function hueDistance(h1: number, h2: number): number {
  const diff = Math.abs(h1 - h2) % 360;
  return diff > 180 ? 360 - diff : diff;
}

function normalizeColorFamily(colorName: string, hex?: string): string {
  const c = colorName.toLowerCase();
  if (c.includes('ivory') || c.includes('off-white') || c.includes('cream')) return 'ivory';
  if (c.includes('white')) return 'white';
  if (c.includes('black')) return 'black';
  if (c.includes('navy')) return 'navy';
  if (c.includes('indigo')) return 'indigo';
  if (c.includes('sky') || c.includes('light blue')) return 'sky_blue';
  if (c.includes('blue')) return 'blue';
  if (c.includes('charcoal') || c.includes('slate')) return 'charcoal';
  if (c.includes('grey') || c.includes('gray')) return 'grey';
  if (c.includes('khaki') || c.includes('beige')) return 'beige';
  if (c.includes('camel') || c.includes('tan') || c.includes('cognac') || c.includes('brown')) return 'brown';
  if (c.includes('olive')) return 'olive';
  if (c.includes('emerald') || c.includes('forest') || c.includes('green')) return 'emerald';
  if (c.includes('burgundy') || c.includes('maroon') || c.includes('wine')) return 'burgundy';
  if (c.includes('rust') || c.includes('terracotta')) return 'rust';
  if (c.includes('mustard') || c.includes('gold') || c.includes('yellow')) return 'mustard';
  if (c.includes('pink') || c.includes('rose') || c.includes('blush')) return 'dusty_pink';
  if (c.includes('red') || c.includes('crimson')) return 'red';
  if (c.includes('purple') || c.includes('plum')) return 'purple';

  const hsl = hexToHsl(hex);
  if (hsl.l >= 85 && hsl.s <= 20) return 'white';
  if (hsl.l <= 18) return 'black';
  if (hsl.s <= 14) return hsl.l > 55 ? 'grey' : 'charcoal';
  if (hsl.h >= 195 && hsl.h <= 250) return hsl.l < 35 ? 'navy' : 'blue';
  if (hsl.h >= 24 && hsl.h <= 55) return hsl.l > 58 ? 'beige' : 'brown';
  if (hsl.h >= 75 && hsl.h <= 165) return hsl.h < 120 ? 'olive' : 'emerald';
  if (hsl.h >= 325 || hsl.h < 15) return hsl.l < 42 ? 'burgundy' : 'dusty_pink';
  return 'neutral';
}

function isOnePieceGarment(item: WardrobeItem | null): boolean {
  if (!item) return false;
  return item.subCategory === 'dress' || item.subCategory === 'saree_lehenga';
}

function isLeatherMatch(shoeColor: string, beltOrWatchColor: string): boolean {
  const shoeLower = shoeColor.toLowerCase();
  const otherLower = beltOrWatchColor.toLowerCase();

  const isBlackFamily = (c: string) =>
    c.includes('black') || c.includes('dark slate') || c.includes('charcoal');
  const isBrownFamily = (c: string) =>
    c.includes('brown') || c.includes('tan') || c.includes('cognac') || c.includes('camel');

  if (isBlackFamily(shoeLower) && isBlackFamily(otherLower)) return true;
  if (isBrownFamily(shoeLower) && isBrownFamily(otherLower)) return true;

  return false;
}

function isNeutralBase(color: string): boolean {
  const c = color.toLowerCase();
  return (
    c.includes('navy') ||
    c.includes('charcoal') ||
    c.includes('olive') ||
    c.includes('khaki') ||
    c.includes('beige') ||
    c.includes('white') ||
    c.includes('ivory') ||
    c.includes('black') ||
    c.includes('grey') ||
    c.includes('slate') ||
    c.includes('indigo')
  );
}

function isIndianAccent(color: string): boolean {
  const c = color.toLowerCase();
  return (
    c.includes('burgundy') ||
    c.includes('maroon') ||
    c.includes('emerald') ||
    c.includes('mustard') ||
    c.includes('rust') ||
    c.includes('terracotta') ||
    c.includes('dusty pink') ||
    c.includes('plum') ||
    c.includes('crimson')
  );
}

/**
 * Evaluates pattern harmony between top and bottom (and dress code appropriateness)
 */
function evaluatePatternHarmony(
  top: WardrobeItem | null,
  bottom: WardrobeItem | null,
  occasion: OccasionType
): { delta: number; note: string | null } {
  if (!top) return { delta: 0, note: null };

  const topPat: PatternType = top.pattern || 'solid';
  const botPat: PatternType = bottom?.pattern || 'solid';

  // Graphic print in formal / traditional events
  if (topPat === 'graphic' && (occasion === 'business_formal' || occasion === 'traditional')) {
    return {
      delta: -16,
      note: 'Pattern Caution: Graphic prints undermine business formal or traditional refinement—prefer solid or fine-striped pieces.',
    };
  }

  if (!bottom) {
    if (topPat === 'textured') {
      return { delta: 4, note: 'Textured weave adds rich visual dimension to this one-piece silhouette.' };
    }
    return { delta: 2, note: null };
  }

  // Pattern clash checks
  if (topPat === 'checked' && botPat === 'checked') {
    return {
      delta: -18,
      note: 'Pattern Clash: Pairing checked top with checked bottom creates visual noise. Anchor one piece with a solid neutral.',
    };
  }
  if ((topPat === 'checked' && botPat === 'striped') || (topPat === 'striped' && botPat === 'checked')) {
    return {
      delta: -14,
      note: 'Pattern Clash: Mixing checks and stripes competes for attention—ground the look with solid trousers/skirt.',
    };
  }
  if (topPat === 'striped' && botPat === 'striped') {
    return {
      delta: -10,
      note: 'Pattern Caution: Double stripes risk clashing unless scale differs significantly.',
    };
  }
  if (topPat === 'graphic' && botPat !== 'solid') {
    return {
      delta: -10,
      note: 'Pattern Caution: Pair graphic pieces strictly with solid neutrals.',
    };
  }

  // Balanced Pattern + Solid anchoring
  if ((topPat === 'checked' || topPat === 'striped') && botPat === 'solid') {
    return {
      delta: 6,
      note: `Pattern Balance: Solid ${bottom.colorName} bottom cleanly anchors the ${topPat} ${top.subCategory.replace('_', ' ')}.`,
    };
  }
  if (topPat === 'solid' && (botPat === 'checked' || botPat === 'striped')) {
    return {
      delta: 6,
      note: `Pattern Balance: Crisp solid top balances the ${botPat} bottom effortlessly.`,
    };
  }
  if ((topPat === 'textured' && botPat === 'solid') || (topPat === 'solid' && botPat === 'textured')) {
    return {
      delta: 5,
      note: 'Texture Contrast: Combining textured weave with clean solid tailoring creates refined depth.',
    };
  }

  // Solid + Solid
  return { delta: 3, note: null };
}

/**
 * Evaluates color pairing harmony between top and bottom (HSL Color Wheel + Indian Skin Tone Rules)
 */
function evaluateColorHarmony(
  top: WardrobeItem,
  bottom: WardrobeItem,
  shoe?: WardrobeItem | null,
  gender: GenderType = 'male'
): { score: number; note: string; formulaMatch?: string } {
  const topColor = top.colorName.toLowerCase();
  const bottomColor = bottom.colorName.toLowerCase();
  const shoeColor = (shoe?.colorName || '').toLowerCase();

  // Traditional / Ethnic Masterpiece
  if (
    top.subCategory === 'kurta' ||
    top.subCategory === 'nehru_jacket' ||
    top.subCategory === 'sherwani' ||
    top.subCategory === 'saree_lehenga'
  ) {
    if (
      (topColor.includes('ivory') ||
        topColor.includes('white') ||
        topColor.includes('emerald') ||
        topColor.includes('navy') ||
        topColor.includes('burgundy') ||
        topColor.includes('maroon')) &&
      (bottomColor.includes('beige') ||
        bottomColor.includes('khaki') ||
        bottomColor.includes('ivory') ||
        bottomColor.includes('white'))
    ) {
      return {
        score: 100,
        formulaMatch: 'The Traditional Masterpiece',
        note:
          gender === 'female'
            ? 'Festive Ethnic Masterpiece: Rich jewel/ivory ethnic garment paired with neutral drape creates luminous contrast for warm skin tones.'
            : 'Formula Match — The Traditional Masterpiece: Off-white/rich ethnic top paired with neutral churidar & dark jacket framing slims the torso.',
      };
    }
    if (bottom.subCategory === 'pyjama_dhoti' || bottom.subCategory === 'chinos' || bottom.subCategory === 'skirt') {
      return {
        score: 94,
        note: 'Refined ethnic silhouette with clean vertical lines and complementary neutral grounding.',
      };
    }
    return { score: 88, note: 'Traditional ethnic pairing optimized for clean vertical lines.' };
  }

  // Formula 1: The Authoritative Banker
  if (
    (topColor.includes('white') || topColor.includes('ivory')) &&
    (bottomColor.includes('charcoal') || bottomColor.includes('grey') || bottomColor.includes('slate')) &&
    (!shoe || shoeColor.includes('black'))
  ) {
    return {
      score: 100,
      formulaMatch: 'The Authoritative Banker',
      note:
        gender === 'female'
          ? 'Executive Tailoring: Crisp white/ivory top with charcoal bottoms and black footwear creates authoritative clarity.'
          : 'Formula Match — The Authoritative Banker: Crisp white shirt + charcoal trousers (+ burgundy tie & black oxfords for authoritative sharpness).',
    };
  }

  // Formula 2: The Pune Summer Professional
  if (
    (topColor.includes('sky') || topColor.includes('navy') || (topColor.includes('blue') && !topColor.includes('indigo'))) &&
    (bottomColor.includes('khaki') || bottomColor.includes('beige')) &&
    (!shoe || shoeColor.includes('brown') || shoeColor.includes('tan') || shoeColor.includes('cognac'))
  ) {
    return {
      score: 100,
      formulaMatch: 'The Pune Summer Professional',
      note: 'Formula Match — The Pune Summer Professional: Cool blue/navy + warm khaki beige with brown leather delivers breathable daytime polish.',
    };
  }

  // Formula 3: The Elevated Casual
  if ((topColor.includes('white') || topColor.includes('ivory')) && bottomColor.includes('olive')) {
    return {
      score: 98,
      formulaMatch: 'The Elevated Casual',
      note: 'Formula Match — The Elevated Casual: Crisp white top + olive green bottoms flatters warm wheatish-to-dusky skin tones.',
    };
  }

  // Formula 5: The Smart Casual Evening
  if (
    (topColor.includes('black') || topColor.includes('navy')) &&
    (bottomColor.includes('charcoal') ||
      bottomColor.includes('grey') ||
      bottomColor.includes('indigo') ||
      bottomColor.includes('black')) &&
    (!shoe || shoeColor.includes('black') || shoeColor.includes('brown'))
  ) {
    return {
      score: 97,
      formulaMatch: 'The Smart Casual Evening',
      note: 'Formula Match — The Smart Casual Evening: Monochromatic dark layers create an elongating vertical column.',
    };
  }

  // Accent + Core Neutral Combo
  if (
    (isIndianAccent(topColor) && isNeutralBase(bottomColor)) ||
    (isNeutralBase(topColor) && isIndianAccent(bottomColor))
  ) {
    return {
      score: 96,
      note: `Accent-Neutral Harmony: ${top.colorName} paired with ${bottom.colorName} neutral creates balanced contrast without overwhelming the look.`,
    };
  }

  // Crisp White / Ivory top with Dark Navy or Black
  if (topColor.includes('white') || topColor.includes('ivory')) {
    if (bottomColor.includes('navy')) {
      return { score: 100, note: 'High-contrast classic: Crisp white/ivory paired with deep tailored navy.' };
    }
    if (bottomColor.includes('black')) {
      return { score: 98, note: 'Timeless monochrome contrast: Crisp white/ivory top with sharp black bottoms.' };
    }
    if (bottomColor.includes('khaki') || bottomColor.includes('beige')) {
      return { score: 95, note: 'Clean warm classic: White/ivory with warm beige tones.' };
    }
    return { score: 90, note: 'Crisp light top pairs cleanly with structured bottoms.' };
  }

  // Sky blue / Light blue top
  if (topColor.includes('sky') || (topColor.includes('blue') && !topColor.includes('navy'))) {
    if (bottomColor.includes('navy')) {
      return { score: 96, note: 'Tonal blue sophistication: Light blue over deep navy.' };
    }
    if (bottomColor.includes('khaki') || bottomColor.includes('beige') || bottomColor.includes('tan')) {
      return { score: 94, note: 'Breathable warm classic: Sky blue paired with khaki beige.' };
    }
    if (bottomColor.includes('charcoal') || bottomColor.includes('grey')) {
      return { score: 92, note: 'Corporate cool contrast: Light blue paired with charcoal/mid-grey.' };
    }
    if (bottomColor.includes('olive')) {
      return { score: 90, note: 'Earthy smart casual: Soft blue top with olive bottoms.' };
    }
  }

  // Muddy low-contrast dark pairings
  if (
    (topColor.includes('navy') && bottomColor.includes('black')) ||
    (topColor.includes('black') && bottomColor.includes('navy'))
  ) {
    return {
      score: 72,
      note: 'Low-Contrast Caution: Dark navy and black can blur together—separate with a crisp light collar/belt or tan footwear.',
    };
  }

  if (
    (topColor.includes('brown') && bottomColor.includes('black')) ||
    (topColor.includes('black') && bottomColor.includes('brown'))
  ) {
    return {
      score: 74,
      note: 'Contrast Caution: Dark brown and black compete; dark brown pairs best with navy, ivory, olive, or beige.',
    };
  }

  // Fallback: True HSL Color-Wheel + Lightness Contrast Analysis
  const topHsl = hexToHsl(top.colorHex);
  const botHsl = hexToHsl(bottom.colorHex);
  const lightDiff = Math.abs(topHsl.l - botHsl.l);
  const hueDiff = hueDistance(topHsl.h, botHsl.h);

  // One is neutral (low saturation) and other is chromatic -> always clean
  if (topHsl.s <= 18 || botHsl.s <= 18) {
    const score = lightDiff >= 25 ? 92 : 84;
    return {
      score,
      note: `Neutral-Anchored Harmony: ${top.colorName} and ${bottom.colorName} maintain ${
        lightDiff >= 25 ? 'crisp light-dark separation' : 'subtle tonal balance'
      }.`,
    };
  }

  // Complementary hues (~145-215 deg)
  if (hueDiff >= 140 && hueDiff <= 215 && lightDiff >= 15) {
    return {
      score: 91,
      note: `Complementary Color Wheel Pairing: ${top.colorName} and ${bottom.colorName} sit opposite on the color wheel for intentional contrast.`,
    };
  }

  // Analogous tonal pairing (<= 45 deg with lightness separation)
  if (hueDiff <= 45 && lightDiff >= 20) {
    return {
      score: 89,
      note: `Tonal Analogous Pairing: ${top.colorName} and ${bottom.colorName} blend smoothly across neighboring shades.`,
    };
  }

  // Clashing loud saturated hues
  if (topHsl.s > 55 && botHsl.s > 55 && hueDiff > 45 && hueDiff < 135) {
    return {
      score: 68,
      note: `Color Clash Caution: Two saturated tones (${top.colorName} & ${bottom.colorName}) compete—swap one for a core neutral (Navy, Ivory, Charcoal, Beige).`,
    };
  }

  return {
    score: lightDiff >= 20 ? 85 : 79,
    note: `${top.colorName} paired with ${bottom.colorName}.`,
  };
}

/**
 * Generates ranked solo outfit recommendations for a specific dress code & user closet.
 */
export function generateOutfits(
  dressCode?: DressCode,
  allItems: WardrobeItem[] = [],
  customOverrides?: CustomOutfitOverrides,
  activeDayOfWeek?: number,
  gender: GenderType = 'male'
): OutfitRecommendation[] {
  const effectiveDressCode: DressCode = dressCode || {
    id: 'business_formal',
    name: 'Business Formal',
    occasionType: 'business_formal',
    description: 'Formal business attire',
    targetFormality: 'formal',
    allowedTops: ['formal_shirt', 'blouse', 'blazer', 'nehru_jacket', 'dress'],
    allowedBottoms: ['trousers', 'skirt'],
    allowedFootwear: ['dress_shoes', 'loafers', 'heels', 'flats'],
    requireBeltMatch: true,
    recommendedVibe: 'Crisp formal styling',
  };

  const allowedTops = effectiveDressCode.allowedTops || [];
  const allowedBottoms = effectiveDressCode.allowedBottoms || [];
  const allowedFootwear = effectiveDressCode.allowedFootwear || [];

  const validTops = allItems.filter(
    (item) => item.category === 'top' && (allowedTops.length === 0 || allowedTops.includes(item.subCategory))
  );

  const validBottoms = allItems.filter(
    (item) => item.category === 'bottom' && (allowedBottoms.length === 0 || allowedBottoms.includes(item.subCategory))
  );

  const validFootwear = allItems.filter(
    (item) =>
      item.category === 'footwear' &&
      (allowedFootwear.length === 0 || allowedFootwear.includes(item.subCategory))
  );

  const allBelts = allItems.filter((item) => item.category === 'accessory' && item.subCategory === 'belt');
  const allWatches = allItems.filter((item) => item.category === 'accessory' && item.subCategory === 'watch');
  const allSocks = allItems.filter((item) => item.category === 'accessory' && item.subCategory === 'socks');

  const missingElements: string[] = [];
  const hasOnePieceTop = validTops.some((t) => isOnePieceGarment(t));

  if (validTops.length === 0) {
    missingElements.push(`Top matching ${effectiveDressCode.name} (${allowedTops.join(', ') || 'tops'})`);
  }
  if (validBottoms.length === 0 && !hasOnePieceTop) {
    missingElements.push(`Bottom matching ${effectiveDressCode.name} (${allowedBottoms.join(', ') || 'bottoms'})`);
  }
  if (validFootwear.length === 0) {
    missingElements.push(`Footwear matching ${effectiveDressCode.name} (${allowedFootwear.join(', ') || 'shoes'})`);
  }
  if (effectiveDressCode.requireBeltMatch && allBelts.length === 0 && !hasOnePieceTop) {
    missingElements.push('Leather belt matching shoe leather');
  }
  if (allWatches.length === 0) {
    missingElements.push('Classic watch (leather strap or minimal metal bracelet)');
  }

  const overrideTop = customOverrides?.topId ? allItems.find((i) => i.id === customOverrides.topId) : undefined;
  const overrideBottom = customOverrides?.bottomId ? allItems.find((i) => i.id === customOverrides.bottomId) : undefined;
  const overrideFootwear = customOverrides?.footwearId ? allItems.find((i) => i.id === customOverrides.footwearId) : undefined;
  const overrideBelt = customOverrides?.beltId ? allItems.find((i) => i.id === customOverrides.beltId) : undefined;
  const overrideWatch = customOverrides?.watchId ? allItems.find((i) => i.id === customOverrides.watchId) : undefined;
  const overrideSocks = customOverrides?.socksId ? allItems.find((i) => i.id === customOverrides.socksId) : undefined;

  const candidateTops = overrideTop ? [overrideTop] : validTops.length > 0 ? validTops : allItems.filter((i) => i.category === 'top');
  const candidateBottoms = overrideBottom
    ? [overrideBottom]
    : validBottoms.length > 0
    ? validBottoms
    : allItems.filter((i) => i.category === 'bottom');
  const candidateFootwear = overrideFootwear
    ? [overrideFootwear]
    : validFootwear.length > 0
    ? validFootwear
    : allItems.filter((i) => i.category === 'footwear');

  if (candidateTops.length === 0 && candidateBottoms.length === 0 && candidateFootwear.length === 0) {
    return [
      {
        top: null,
        bottom: null,
        footwear: null,
        belt: null,
        matchScore: 0,
        styleNotes: ['Closet is empty. Upload clothing photos or load a starter capsule to generate outfits!'],
        missingElements: ['Wardrobe items'],
      },
    ];
  }

  const recommendations: OutfitRecommendation[] = [];

  const topsToTry = candidateTops.length > 0 ? candidateTops : [null];
  const bottomsToTry = candidateBottoms.length > 0 ? candidateBottoms : [null];
  const shoesToTry = candidateFootwear.length > 0 ? candidateFootwear : [null];

  const guideMap = gender === 'female' ? WOMENS_CATEGORY_GUIDES : PUNE_CATEGORY_GUIDES;
  const categoryGuide = guideMap[effectiveDressCode.occasionType] || guideMap.business_formal;

  for (const top of topsToTry) {
    // For one-piece dresses or sarees without explicit bottom override, skip iterating over bottoms if none needed
    const isOnePiece = isOnePieceGarment(top);
    const effectiveBottoms = isOnePiece && !overrideBottom ? [null] : bottomsToTry;

    for (const bottom of effectiveBottoms) {
      for (const shoe of shoesToTry) {
        let score = 0;
        const notes: string[] = [];

        // 1. Color & Pattern Harmony (up to 40 pts)
        if (top && bottom) {
          const harmony = evaluateColorHarmony(top, bottom, shoe, gender);
          score += (harmony.score / 100) * 32;
          notes.push(harmony.note);

          if (top.formality === bottom.formality) {
            score += 4;
          } else if (
            (top.formality === 'formal' && bottom.formality === 'casual') ||
            (top.formality === 'casual' && bottom.formality === 'formal')
          ) {
            score -= 6;
            notes.push('Formality Gap: Avoid mixing strictly formal and relaxed casual pieces together.');
          }
        } else if (isOnePiece && top) {
          // One-piece Dress or Saree/Lehenga earns full silhouette base
          score += 35;
          notes.push(
            top.subCategory === 'saree_lehenga'
              ? `Regal One-Piece Ethnic Look: ${top.colorName} drape flatters warm undertones cleanly.`
              : `Cohesive One-Piece Silhouette: ${top.colorName} dress creates an uninterrupted vertical line.`
          );
        } else if (top || bottom) {
          score += 15;
        }

        const patternEval = evaluatePatternHarmony(top, bottom, effectiveDressCode.occasionType);
        score += patternEval.delta;
        if (patternEval.note) notes.push(patternEval.note);

        // 2. Occasion & Dress Code Adherence (up to 30 pts)
        let adherencePoints = 0;
        if (top) {
          if (allowedTops.length === 0 || allowedTops.includes(top.subCategory)) {
            adherencePoints += 12;
          } else if (top.formality === effectiveDressCode.targetFormality) {
            adherencePoints += 7;
          }
          if (top.occasion === effectiveDressCode.occasionType) {
            adherencePoints += 3;
          }
          if (activeDayOfWeek !== undefined && top.preferredDay !== undefined && top.preferredDay === activeDayOfWeek) {
            adherencePoints += 2;
            notes.push('Day match: Scheduled specifically for this day.');
          }
        }
        if (bottom) {
          if (allowedBottoms.length === 0 || allowedBottoms.includes(bottom.subCategory)) {
            adherencePoints += 12;
          } else if (bottom.formality === effectiveDressCode.targetFormality) {
            adherencePoints += 7;
          }
          if (bottom.occasion === effectiveDressCode.occasionType) {
            adherencePoints += 2;
          }
          if (activeDayOfWeek !== undefined && bottom.preferredDay !== undefined && bottom.preferredDay === activeDayOfWeek) {
            adherencePoints += 2;
            notes.push('Day match: Bottom scheduled for this day.');
          }
        } else if (isOnePiece && top) {
          adherencePoints += 12;
        }
        score += Math.min(30, adherencePoints);

        // 3. Footwear Cohesion & Cross-Piece Compatibility (up to 16 pts)
        let matchingBelt: WardrobeItem | null = null;
        if (shoe) {
          if (allowedFootwear.length === 0 || allowedFootwear.includes(shoe.subCategory)) {
            score += 14;
            if (effectiveDressCode.targetFormality === 'formal' && shoe.subCategory === 'dress_shoes') {
              notes.push('Polished Oxfords/Derbies complete the executive formal silhouette.');
            } else if (
              effectiveDressCode.occasionType === 'traditional' &&
              shoe.subCategory === 'traditional_footwear'
            ) {
              notes.push('Handcrafted juttis/mojaris elevate authentic ethnic proportion.');
            } else if (gender === 'female' && (shoe.subCategory === 'heels' || shoe.subCategory === 'flats')) {
              notes.push(`Refined ${shoe.colorName} ${shoe.subCategory} anchor the silhouette cleanly.`);
            }
          } else {
            score += 6;
            notes.push(`Footwear Note: ${shoe.subCategory.replace('_', ' ')} is slightly off-code for ${effectiveDressCode.name}.`);
          }

          // Shoe-vs-Bottom Cross Checks
          if (bottom?.subCategory === 'trousers' && shoe.subCategory === 'sneakers' && effectiveDressCode.occasionType === 'business_formal') {
            score -= 10;
            notes.push('Footwear Clash: Sneakers with formal trousers lower executive sharpness—prefer dress shoes or loafers.');
          }
          if (bottom?.subCategory === 'jeans' && shoe.subCategory === 'dress_shoes') {
            score -= 6;
            notes.push('Footwear Tip: Suede loafers, boots, or clean sneakers pair better with denim than formal oxfords.');
          }

          // 4. Belt & Leather Coordination (up to 10 pts)
          if (isOnePiece) {
            score += 10;
          } else if (overrideBelt) {
            matchingBelt = overrideBelt;
            if (isLeatherMatch(shoe.colorName, overrideBelt.colorName)) {
              score += 10;
              notes.push(`Leather Coordinated: ${overrideBelt.colorName} belt matches ${shoe.colorName} footwear.`);
            } else {
              score += 5;
              notes.push(`Belt Note: Wearing ${overrideBelt.colorName} belt with ${shoe.colorName} footwear.`);
            }
          } else if (allBelts.length > 0 && shoe.subCategory !== 'sneakers' && shoe.subCategory !== 'traditional_footwear') {
            const idealBelt = allBelts.find((b) => isLeatherMatch(shoe.colorName, b.colorName));
            if (idealBelt) {
              matchingBelt = idealBelt;
              score += 10;
              notes.push(`Leather Coordinated: ${idealBelt.colorName} belt aligns with ${shoe.colorName} footwear.`);
            } else {
              matchingBelt = allBelts[0];
              score += 5;
              notes.push(`Belt Advisory: Match belt leather to ${shoe.colorName} footwear when possible.`);
            }
          } else if (effectiveDressCode.requireBeltMatch) {
            score += 2;
            notes.push('Belt Advisory: Add a matching leather belt for formal polish.');
          } else {
            score += 10;
          }
        } else if (!effectiveDressCode.requireBeltMatch) {
          score += 8;
        }

        // 5. Watch Coordination (up to 4 pts)
        let matchingWatch: WardrobeItem | null = null;
        if (overrideWatch) {
          matchingWatch = overrideWatch;
          score += 4;
          notes.push(`Timepiece: Classic ${overrideWatch.colorName} watch.`);
        } else if (allWatches.length > 0) {
          if (shoe) {
            const leatherWatch = allWatches.find((w) => isLeatherMatch(shoe.colorName, w.colorName));
            matchingWatch = leatherWatch || allWatches[0];
            score += leatherWatch ? 4 : 3;
          } else {
            matchingWatch = allWatches[0];
            score += 3;
          }
          notes.push(`Timepiece: ${matchingWatch.colorName} classic watch finishes the wrist cleanly.`);
        }

        // 6. Socks Coordination (up to 3 pts; skipped for heels/traditional open footwear/one-piece)
        let matchingSocks: WardrobeItem | null = null;
        const skipSocks =
          shoe?.subCategory === 'heels' ||
          shoe?.subCategory === 'traditional_footwear' ||
          shoe?.subCategory === 'flats' ||
          isOnePiece;

        if (!skipSocks) {
          if (overrideSocks) {
            matchingSocks = overrideSocks;
            score += 3;
          } else if (allSocks.length > 0) {
            if (bottom) {
              const matchingColorSock = allSocks.find(
                (s) => normalizeColorFamily(s.colorName, s.colorHex) === normalizeColorFamily(bottom.colorName, bottom.colorHex)
              );
              matchingSocks = matchingColorSock || allSocks[0];
              score += matchingColorSock ? 3 : 2;
            } else {
              matchingSocks = allSocks[0];
              score += 2;
            }
            notes.push(`Socks: ${matchingSocks.colorName} socks keep the leg line uninterrupted.`);
          }
        }

        notes.push(`${gender === 'female' ? 'Womenswear' : 'Athletic Fit'} Tip: ${categoryGuide.signatureRule}`);

        // Minor rotation penalty for recently worn items
        const now = Date.now();
        const twoDays = 48 * 60 * 60 * 1000;
        if (top?.lastWornAt && now - top.lastWornAt < twoDays) score -= 5;
        if (bottom?.lastWornAt && now - bottom.lastWornAt < twoDays) score -= 5;

        const boundedScore = Math.min(100, Math.max(0, Math.round(score)));

        recommendations.push({
          top,
          bottom,
          footwear: shoe,
          belt: matchingBelt,
          watch: matchingWatch,
          socks: matchingSocks,
          matchScore: boundedScore,
          styleNotes: notes,
          missingElements: [...missingElements],
        });
      }
    }
  }

  recommendations.sort((a, b) => b.matchScore - a.matchScore);
  return recommendations;
}

/**
 * Evaluates how well a Male Outfit and Female Outfit coordinate together for an occasion.
 */
function evaluateCouplePair(
  maleOutfit: OutfitRecommendation,
  femaleOutfit: OutfitRecommendation,
  occasion: OccasionType
): {
  coupleScore: number;
  strategy: string;
  coordinationNotes: string[];
  sharedPalette: { label: string; hex: string }[];
} {
  const maleColors = [
    maleOutfit.top && {
      role: 'His Top',
      name: maleOutfit.top.colorName,
      hex: maleOutfit.top.colorHex,
      secHex: maleOutfit.top.secondaryColorHex,
      family: normalizeColorFamily(maleOutfit.top.colorName, maleOutfit.top.colorHex),
    },
    maleOutfit.bottom && {
      role: 'His Bottom',
      name: maleOutfit.bottom.colorName,
      hex: maleOutfit.bottom.colorHex,
      secHex: maleOutfit.bottom.secondaryColorHex,
      family: normalizeColorFamily(maleOutfit.bottom.colorName, maleOutfit.bottom.colorHex),
    },
  ].filter(Boolean) as Array<{ role: string; name: string; hex: string; secHex?: string; family: string }>;

  const femaleColors = [
    femaleOutfit.top && {
      role: 'Her Top/Dress',
      name: femaleOutfit.top.colorName,
      hex: femaleOutfit.top.colorHex,
      secHex: femaleOutfit.top.secondaryColorHex,
      family: normalizeColorFamily(femaleOutfit.top.colorName, femaleOutfit.top.colorHex),
    },
    femaleOutfit.bottom && {
      role: 'Her Bottom',
      name: femaleOutfit.bottom.colorName,
      hex: femaleOutfit.bottom.colorHex,
      secHex: femaleOutfit.bottom.secondaryColorHex,
      family: normalizeColorFamily(femaleOutfit.bottom.colorName, femaleOutfit.bottom.colorHex),
    },
  ].filter(Boolean) as Array<{ role: string; name: string; hex: string; secHex?: string; family: string }>;

  // Base quality (50% weight)
  const soloAvg = (maleOutfit.matchScore + femaleOutfit.matchScore) / 2;
  let score = soloAvg * 0.5;

  const notes: string[] = [];
  let strategy = 'Balanced Occasion Sync';
  let colorSyncPoints = 22; // baseline out of 35

  // 1. Check direct family / secondary accent echo (Designer Accent-to-Base Echo)
  const directMatches: string[] = [];
  for (const mc of maleColors) {
    for (const fc of femaleColors) {
      if (mc.family === fc.family) {
        directMatches.push(`${mc.role} (${mc.name}) ↔ ${fc.role} (${fc.name})`);
      }
      if (mc.secHex && normalizeColorFamily('', mc.secHex) === fc.family) {
        directMatches.push(`His Accent Trim ↔ ${fc.role} (${fc.name})`);
      }
      if (fc.secHex && normalizeColorFamily('', fc.secHex) === mc.family) {
        directMatches.push(`${mc.role} (${mc.name}) ↔ Her Border/Accent`);
      }
    }
  }

  const mTopFam = maleColors[0]?.family;
  const mBotFam = maleColors[1]?.family;
  const fTopFam = femaleColors[0]?.family;
  const fBotFam = femaleColors[1]?.family;

  // Classic Cross-Mirror (e.g., His shirt = white, his pants = navy; Her blouse = white, her skirt = navy)
  if (mTopFam && mBotFam && fTopFam && fBotFam && ((mTopFam === fTopFam && mBotFam === fBotFam) || (mTopFam === fBotFam && mBotFam === fTopFam))) {
    colorSyncPoints = 35;
    strategy = mTopFam === fBotFam ? 'Cross-Color Mirror' : 'Twin Palette Match';
    notes.push(
      `Signature Couple Echo: ${maleOutfit.top?.colorName} & ${maleOutfit.bottom?.colorName} mirror seamlessly across both outfits.`
    );
  } else if (directMatches.length > 0) {
    colorSyncPoints = 33;
    strategy = 'Accent-to-Base Echo';
    notes.push(`Coordinated Color Anchor: ${directMatches[0]} unifies your look without feeling overly matchy.`);
  } else {
    // Check curated couple complementary palettes & HSL distance
    const allFams = new Set([...maleColors.map((c) => c.family), ...femaleColors.map((c) => c.family)]);

    const isFestiveHarmony =
      (allFams.has('burgundy') || allFams.has('emerald') || allFams.has('mustard')) &&
      (allFams.has('ivory') || allFams.has('white') || allFams.has('beige'));

    const isCoastalNavyHarmony =
      (allFams.has('navy') || allFams.has('sky_blue')) &&
      (allFams.has('beige') || allFams.has('white') || allFams.has('dusty_pink') || allFams.has('olive'));

    const isDarkEveningHarmony =
      (allFams.has('black') || allFams.has('charcoal') || allFams.has('navy')) &&
      (allFams.has('burgundy') || allFams.has('emerald') || allFams.has('white') || allFams.has('ivory'));

    if (isFestiveHarmony) {
      colorSyncPoints = 32;
      strategy = 'Festive Complementary Harmony';
      notes.push(
        'Indian Festive Contrast: Rich jewel tones paired with warm ivory/beige create balanced contrast for couple photos.'
      );
    } else if (isCoastalNavyHarmony) {
      colorSyncPoints = 31;
      strategy = 'Classic Neutral Bridge';
      notes.push(
        'Timeless Couple Bridge: Navy/sky tones anchored by warm beige, olive, or white keep both looks effortlessly cohesive.'
      );
    } else if (isDarkEveningHarmony) {
      colorSyncPoints = 30;
      strategy = 'Evening Luxe Contrast';
      notes.push('Evening Couple Contrast: Deep darks paired with crisp light or jewel highlights look sharp at dinner/parties.');
    } else if (maleColors[0] && femaleColors[0]) {
      const mh = hexToHsl(maleColors[0].hex);
      const fh = hexToHsl(femaleColors[0].hex);
      const dist = hueDistance(mh.h, fh.h);
      if (dist >= 140 && dist <= 215) {
        colorSyncPoints = 28;
        strategy = 'Complementary Contrast';
        notes.push(`Complementary Contrast: ${maleColors[0].name} and ${femaleColors[0].name} sit cleanly opposite on the color wheel.`);
      } else if (dist <= 40) {
        colorSyncPoints = 27;
        strategy = 'Monochrome Tonal';
        notes.push(`Tonal Cohesion: ${maleColors[0].name} and ${femaleColors[0].name} stay in a harmonious color family.`);
      } else {
        colorSyncPoints = 21;
        notes.push('Balanced Couple Pairing: Neutrals keep both outfits looking cohesive together.');
      }
    }
  }
  score += colorSyncPoints;

  // 2. Formality Synchronization (up to 10 pts)
  const mForm = maleOutfit.top?.formality || maleOutfit.bottom?.formality;
  const fForm = femaleOutfit.top?.formality || femaleOutfit.bottom?.formality;
  if (mForm && fForm) {
    if (mForm === fForm) {
      score += 10;
      notes.push(`Formality Synced: Both outfits align cleanly at the ${mForm.replace('_', ' ')} level for ${occasion.replace('_', ' ')}.`);
    } else if (
      (mForm === 'formal' && fForm === 'casual') ||
      (mForm === 'casual' && fForm === 'formal')
    ) {
      score -= 8;
      notes.push('Formality Mismatch: One partner looks strictly formal while the other is casual—swap one outfit to match the dress code.');
    } else {
      score += 6;
      notes.push('Formality Compatible: Smart-casual flexibility keeps both partners balanced.');
    }
  } else {
    score += 5;
  }

  // 3. Pattern & Leather/Accessory Alignment (up to 5 pts)
  const mPat = maleOutfit.top?.pattern || 'solid';
  const fPat = femaleOutfit.top?.pattern || 'solid';
  if (mPat === 'checked' && fPat === 'checked') {
    score -= 6;
    notes.push('Couple Pattern Tip: Avoid both partners wearing checks simultaneously; keep one partner in solid tones.');
  } else if (
    maleOutfit.footwear &&
    femaleOutfit.footwear &&
    isLeatherMatch(maleOutfit.footwear.colorName, femaleOutfit.footwear.colorName)
  ) {
    score += 5;
    notes.push(`Leather & Metal Sync: Matched ${maleOutfit.footwear.colorName.toLowerCase()} footwear/strap tones tie the pair together.`);
  } else {
    score += 3;
  }

  // Build deduplicated shared palette swatches (up to 4)
  const seenFamilies = new Set<string>();
  const sharedPalette: { label: string; hex: string }[] = [];
  for (const c of [...maleColors, ...femaleColors]) {
    if (!seenFamilies.has(c.family)) {
      seenFamilies.add(c.family);
      sharedPalette.push({ label: c.name, hex: c.hex });
    }
    if (sharedPalette.length >= 4) break;
  }

  return {
    coupleScore: Math.min(100, Math.max(0, Math.round(score))),
    strategy,
    coordinationNotes: notes,
    sharedPalette,
  };
}

/**
 * Generates ranked matching Couple Outfits pairing a Male profile and Female profile for a given occasion.
 */
export function generateCoupleOutfits(
  occasion: OccasionType,
  dressCode: DressCode | undefined,
  maleItems: WardrobeItem[],
  femaleItems: WardrobeItem[],
  options?: {
    maleUserId?: string;
    femaleUserId?: string;
    maleOverrides?: CustomOutfitOverrides;
    femaleOverrides?: CustomOutfitOverrides;
  }
): CoupleOutfitRecommendation[] {
  const maleCandidates = generateOutfits(dressCode, maleItems, options?.maleOverrides, undefined, 'male').slice(0, 6);
  const femaleCandidates = generateOutfits(dressCode, femaleItems, options?.femaleOverrides, undefined, 'female').slice(0, 6);

  const pairs: CoupleOutfitRecommendation[] = [];

  for (const mOutfit of maleCandidates) {
    for (const fOutfit of femaleCandidates) {
      const evalResult = evaluateCouplePair(mOutfit, fOutfit, occasion);
      pairs.push({
        maleUserId: options?.maleUserId,
        femaleUserId: options?.femaleUserId,
        maleOutfit: mOutfit,
        femaleOutfit: fOutfit,
        coupleScore: evalResult.coupleScore,
        strategy: evalResult.strategy,
        coordinationNotes: evalResult.coordinationNotes,
        sharedPalette: evalResult.sharedPalette,
      });
    }
  }

  pairs.sort((a, b) => b.coupleScore - a.coupleScore);
  return pairs.slice(0, 12);
}
