/**
 * Sartorial Athletic Fit, Pune Banker Edition, and Indian Skin Tone Color Guide.
 * Provides category-specific dressing rules, silhouette optimization, and 5 foolproof formulas.
 */

import { OccasionType } from '../types/wardrobe';

export interface FitRule {
  id: string;
  title: string;
  rule: string;
  tip: string;
}

export interface CategoryStyleGuide {
  occasion: OccasionType;
  title: string;
  subtitle: string;
  formulaSummary: string;
  topsRule: string;
  bottomsRule: string;
  footwearRule: string;
  signatureRule: string;
}

export interface ColorSwatch {
  name: string;
  hex: string;
  role: 'neutral' | 'accent';
}

export interface FoolproofFormula {
  id: string;
  name: string;
  occasion: OccasionType;
  occasionLabel: string;
  items: string[];
  swatches: { label: string; hex: string }[];
  whyItWorks: string;
}

export const ATHLETIC_FIT_RULES: FitRule[] = [
  {
    id: 'skim_dont_squeeze',
    title: 'The "Skim, Don\'t Squeeze" Rule',
    rule: 'Clothes should follow the line of your body without pulling at the buttons.',
    tip: 'If shirt buttons strain or form an "X" crease over the chest/midsection, size up or choose a tailored athletic cut.',
  },
  {
    id: 'structured_fabrics',
    title: 'Structured Fabrics Are Your Friend',
    rule: 'Choose medium-weight cotton, poplin, twill, or wool blends that hold their own shape.',
    tip: 'Avoid thin, clingy fabrics like cheap rayon or thin synthetics that drape tightly over the midsection.',
  },
  {
    id: 'nehru_jacket_secret',
    title: 'The Waistcoat / Nehru Jacket Secret',
    rule: 'For traditional or smart-casual wear, layer with a structured waistcoat or Nehru jacket.',
    tip: 'Smooths the midsection, creates a sharp vertical framing panel, and instantly elevates your posture.',
  },
  {
    id: 'trouser_rise',
    title: 'Mid-to-High Trouser Rise',
    rule: 'Wear mid-to-high rise trousers sitting at your natural waist (just above the belly).',
    tip: 'Avoid low-rise hip waistbands—natural waist rise eliminates the "muffin top" effect and elongates legs.',
  },
  {
    id: 'vertical_lines',
    title: 'Vertical Lines Elongate',
    rule: 'Open blazers, vertical pinstripes, and long straight-cut kurtas draw the eye up and down.',
    tip: 'Creates an unbroken vertical column that slims and lengthens your torso silhouette.',
  },
];

export const PUNE_CATEGORY_GUIDES: Record<OccasionType, CategoryStyleGuide> = {
  business_formal: {
    occasion: 'business_formal',
    title: 'Office (Pune Banker Edition)',
    subtitle: 'Breathability & executive sharpness calibrated for Pune’s moderate-to-warm climate.',
    formulaSummary: 'Navy/Charcoal Suit or Blazer + Crisp White/Light Blue Spread-Collar Shirt + Dark Brown/Black Oxfords',
    topsRule: 'Mandatory crisp white & light blue shirts (or fine stripes/micro-checks) with semi-spread or spread collar. Suits in Navy & Charcoal, plus Light/Mid-Grey for hot summer daytime meetings.',
    bottomsRule: 'Mid-to-high rise navy or charcoal wool-blend trousers sitting at the natural waist; pair with contrasting blazer if not wearing a full suit.',
    footwearRule: 'Dark Brown or Black Oxfords / Derbies. Dark brown looks slightly more modern than black and pairs effortlessly with navy and grey.',
    signatureRule: 'Banker Rule: Zero visible logos. Classic watch (leather strap or simple metal bracelet) with matching belt and shoe leather.',
  },
  casual: {
    occasion: 'casual',
    title: 'Casuals (Weekends in Pune)',
    subtitle: 'Intentional, breathable weekend polish without sloppy or clingy athletic fabrics.',
    formulaSummary: 'Structured Cotton Polo or OCBD (Tucked In) + Olive/Khaki/Navy Chinos + White Leather Sneakers',
    topsRule: 'Structured medium-weight cotton polos (avoid shiny synthetic athletic polos) in solids or subtle tonal stripes, or casual white/light-blue Oxford Cloth Button-Downs (OCBDs).',
    bottomsRule: 'Tailored mid-rise chinos in olive, khaki, or navy—or dark-wash straight-leg jeans (strictly no rips or heavy fading).',
    footwearRule: 'Clean minimalist white leather sneakers or brown suede chukka boots.',
    signatureRule: 'Tuck-In Rule: Tuck in your polo or OCBD. It makes a casual outfit look intentional and structured while managing the midsection.',
  },
  smart_casual: {
    occasion: 'smart_casual',
    title: 'Smart Casual (Viman Nagar / Koregaon Park)',
    subtitle: 'Texture-rich evening elegance for dinners, lounges, and upscale meetups.',
    formulaSummary: 'Unstructured Navy/Textured Blazer + Solid Crew-Neck Tee or Casual Shirt + Dark Denim/Chinos + Suede Loafers',
    topsRule: 'Navy or textured (linen-blend or tweed) unstructured blazer worn open for vertical lines over a solid black, white, or navy crew-neck tee or casual button-down.',
    bottomsRule: 'Dark indigo jeans or tailored corduroy / chino trousers at natural waist.',
    footwearRule: 'Dark brown suede loafers or sleek Chelsea boots.',
    signatureRule: 'Texture Rule: Suede shoes, a knit/linen blazer, or corduroy trousers add visual depth without needing loud colors.',
  },
  date_night: {
    occasion: 'date_night',
    title: 'Date Night (Koregaon Park / Evening)',
    subtitle: 'High-contrast textures and effortless confidence without looking overdressed.',
    formulaSummary: 'Open Unstructured Blazer + Monochrome Black/Navy Tee or Shirt + Dark Tailored Trousers/Denim + Chelsea Boots',
    topsRule: 'Structured yet relaxed navy or black blazer over a crisp dark or white shirt or heavyweight crew-neck tee.',
    bottomsRule: 'Dark grey jeans, dark indigo denim, or tailored camel/navy chinos.',
    footwearRule: 'Dark brown suede loafers or black Chelsea boots with matched leather belt & watch.',
    signatureRule: 'Keep the blazer unbuttoned when standing to create slimming vertical lines and let textured fabrics stand out.',
  },
  traditional: {
    occasion: 'traditional',
    title: 'Traditional (Kurta / Sherwani)',
    subtitle: 'Regal, streamlined Indian ethnic wear designed for clean proportions.',
    formulaSummary: 'Straight-Cut Solid Kurta (Mid-Thigh) + Contrasting Nehru Jacket + Well-Fitted Churidar + Leather Mojaris',
    topsRule: 'Straight-cut or slightly A-line kurta ending mid-thigh or just above the knee (never ending at widest hip/belly). Cotton, linen, or Chanderi for day; light silk blends for evening. Sherwanis in structured raw silk, brocade, or jacquard with minimalist embroidery.',
    bottomsRule: 'Well-fitted churidars or straight-cut pyjamas (avoid overly baggy salwars).',
    footwearRule: 'Handcrafted leather Juttis or Mojaris in tan, dark brown, or black.',
    signatureRule: 'The Upgrade: Pair a solid kurta with a contrasting, structured Nehru jacket or waistcoat—creates a dark vertical panel that conceals the midsection.',
  },
  party: {
    occasion: 'party',
    title: 'Party / Evening Celebration',
    subtitle: 'Rich accent hues and structured dark tailoring for Indian skin tones.',
    formulaSummary: 'Deep Burgundy/Black Statement Shirt or Textured Blazer + Charcoal/Dark Trousers + Sleek Loafers/Boots',
    topsRule: 'Rich accent shirts (Burgundy/Maroon, Emerald, Midnight Black) in structured poplin or light silk blend, optionally topped with an open blazer or Nehru jacket.',
    bottomsRule: 'Sharp charcoal trousers, dark indigo denim, or black tailored pants.',
    footwearRule: 'Polished leather loafers, Chelsea boots, or dress derbies with matching watch & belt.',
    signatureRule: 'Pair jewel-toned accents (burgundy, emerald) against neutral charcoal or navy to complement warm Indian undertones.',
  },
};

export const INDIAN_SKIN_TONE_PALETTE: ColorSwatch[] = [
  // Core Neutrals
  { name: 'Navy Blue', hex: '#1e3a8a', role: 'neutral' },
  { name: 'Charcoal Grey', hex: '#475569', role: 'neutral' },
  { name: 'Olive Green', hex: '#3f6212', role: 'neutral' },
  { name: 'Beige / Khaki', hex: '#d4b996', role: 'neutral' },
  { name: 'Crisp White', hex: '#f8fafc', role: 'neutral' },
  { name: 'Off-White / Ivory', hex: '#fefce8', role: 'neutral' },
  // Accent Palette
  { name: 'Burgundy / Maroon', hex: '#831843', role: 'accent' },
  { name: 'Emerald Green', hex: '#065f46', role: 'accent' },
  { name: 'Mustard', hex: '#ca8a04', role: 'accent' },
  { name: 'Rust / Terracotta', hex: '#c2410c', role: 'accent' },
  { name: 'Dusty Pink', hex: '#be7c82', role: 'accent' },
];

export const FOOLPROOF_FORMULAS: FoolproofFormula[] = [
  {
    id: 'authoritative_banker',
    name: 'The Authoritative Banker',
    occasion: 'business_formal',
    occasionLabel: 'Office Formal',
    items: ['Charcoal Grey Suit/Trousers', 'Crisp White Shirt', 'Burgundy/Maroon Tie', 'Black Oxfords & Belt'],
    swatches: [
      { label: 'Charcoal', hex: '#475569' },
      { label: 'White', hex: '#f8fafc' },
      { label: 'Burgundy', hex: '#831843' },
      { label: 'Black', hex: '#0f172a' },
    ],
    whyItWorks: 'High-authority contrast softened by warm burgundy accent ideal for Indian complexions.',
  },
  {
    id: 'pune_summer_pro',
    name: 'The Pune Summer Professional',
    occasion: 'business_formal',
    occasionLabel: 'Summer Office',
    items: ['Navy Blazer', 'Light Blue Shirt', 'Beige/Khaki Chinos', 'Dark Brown Shoes & Belt'],
    swatches: [
      { label: 'Navy', hex: '#1e3a8a' },
      { label: 'Sky Blue', hex: '#93c5fd' },
      { label: 'Khaki', hex: '#d4b996' },
      { label: 'Dark Brown', hex: '#451a03' },
    ],
    whyItWorks: 'Breathable Pune daytime palette where rich dark brown leather elevates navy & khaki.',
  },
  {
    id: 'elevated_casual',
    name: 'The Elevated Casual',
    occasion: 'casual',
    occasionLabel: 'Pune Weekend',
    items: ['White Structured Polo (Tucked)', 'Olive Green Chinos', 'Brown Suede Loafers'],
    swatches: [
      { label: 'White', hex: '#f8fafc' },
      { label: 'Olive', hex: '#3f6212' },
      { label: 'Brown', hex: '#78350f' },
    ],
    whyItWorks: 'Earthy olive & crisp white highlight warm wheatish-to-dusky undertones cleanly.',
  },
  {
    id: 'traditional_masterpiece',
    name: 'The Traditional Masterpiece',
    occasion: 'traditional',
    occasionLabel: 'Festive / Ethnic',
    items: ['Off-White/Ivory Cotton Kurta', 'Emerald Green or Navy Nehru Jacket', 'Beige Churidar', 'Brown Juttis'],
    swatches: [
      { label: 'Ivory', hex: '#fefce8' },
      { label: 'Emerald', hex: '#065f46' },
      { label: 'Beige', hex: '#d4b996' },
      { label: 'Tan/Brown', hex: '#78350f' },
    ],
    whyItWorks: 'The dark Nehru jacket creates a vertical framing panel that slims the torso beautifully.',
  },
  {
    id: 'smart_casual_evening',
    name: 'The Smart Casual Evening',
    occasion: 'smart_casual',
    occasionLabel: 'KP / Viman Nagar Dinner',
    items: ['Black or Navy Unstructured Blazer', 'Black Crew-Neck T-Shirt', 'Dark Grey Jeans', 'Black Chelsea Boots'],
    swatches: [
      { label: 'Navy/Black', hex: '#0f172a' },
      { label: 'Black', hex: '#1e293b' },
      { label: 'Charcoal', hex: '#475569' },
      { label: 'Black Boots', hex: '#020617' },
    ],
    whyItWorks: 'Monochromatic dark layers create an uninterrupted vertical silhouette.',
  },
];

export const WOMENS_CATEGORY_GUIDES: Record<OccasionType, CategoryStyleGuide> = {
  business_formal: {
    occasion: 'business_formal',
    title: 'Executive Womenswear (Office Formal)',
    subtitle: 'Crisp tailoring, breathable silks/cottons, and structured proportions.',
    formulaSummary: 'Ivory/Sky Silk Blouse + Navy/Charcoal Pencil Skirt or Tailored Trousers + Pointed Heels/Flats',
    topsRule: 'Crisp ivory, white, or pastel blue silk/poplin blouses and tailored blazers that hold clean shoulder structure.',
    bottomsRule: 'High-waisted pencil skirts or straight-cut tailored navy/charcoal trousers.',
    footwearRule: 'Classic black or nude/tan pointed heels, block pumps, or structured leather flats.',
    signatureRule: 'Anchor the look with a classic timepiece and matching slim leather belt when wearing trousers.',
  },
  casual: {
    occasion: 'casual',
    title: 'Weekend Casual (Relaxed Chic)',
    subtitle: 'Effortless breathable fabrics paired with crisp structured bottoms.',
    formulaSummary: 'Breathable Linen Top/Tee + Khaki/Olive Chinos or Clean Denim + White Sneakers/Flats',
    topsRule: 'Structured cotton tees, linen button-downs, or relaxed kurtis in crisp neutrals or soft pastels.',
    bottomsRule: 'High-rise ankle chinos, A-line skirts, or clean dark-wash denim.',
    footwearRule: 'Minimalist white leather sneakers or tan leather flats.',
    signatureRule: 'A subtle French-tuck at the waist defines proportion while keeping the look relaxed.',
  },
  smart_casual: {
    occasion: 'smart_casual',
    title: 'Smart Casual (Brunch & Dinner)',
    subtitle: 'Polished silhouettes blending comfort and refined texture.',
    formulaSummary: 'Silk/Linen Blouse or Midi Dress + Tailored Beige Chinos/Skirt + Loafers or Block Heels',
    topsRule: 'Wrap dresses, structured blouses, or a lightweight blazer over a solid camisole/tee.',
    bottomsRule: 'Tailored camel/beige chinos, pleated midi skirts, or clean dark indigo denim.',
    footwearRule: 'Leather loafers, tan flats, or low block heels.',
    signatureRule: 'Use rich textures (silk, linen, suede) rather than loud prints for timeless refinement.',
  },
  date_night: {
    occasion: 'date_night',
    title: 'Date Night (Evening Elegance)',
    subtitle: 'Monochromatic depth or rich jewel tones for dinner & cocktails.',
    formulaSummary: 'Navy/Black Wrap Dress or Silk Blouse + Dark Tailored Bottom + Heels + Minimal Watch',
    topsRule: 'Rich navy, emerald, burgundy, or black midi dress or sleek drape blouse.',
    bottomsRule: 'Dark tailored trousers or fitted midi skirt if wearing separates.',
    footwearRule: 'Sleek heels, dressy flats, or refined ankle boots.',
    signatureRule: 'Monochromatic dark palettes elongate the silhouette and pair effortlessly with metallic/leather watches.',
  },
  traditional: {
    occasion: 'traditional',
    title: 'Traditional / Festive (Indian Ethnic)',
    subtitle: 'Regal drapes and breathable silks tailored for warm Indian skin tones.',
    formulaSummary: 'Burgundy/Emerald Silk Saree or Ivory Chanderi Kurti + Gold/Tan Mojaris or Heels',
    topsRule: 'Kanjeevaram/Banarasi sarees, structured lehengas, or Chanderi/cotton straight kurtis with contrast borders.',
    bottomsRule: 'Fitted churidars, flared palazzos, or matching ethnic skirts when wearing a kurti.',
    footwearRule: 'Embroidered leather juttis/mojaris in tan/gold or classic block heels.',
    signatureRule: 'Gold zari borders and jewel tones (burgundy, emerald, mustard) illuminate wheatish-to-dusky skin tones.',
  },
  party: {
    occasion: 'party',
    title: 'Party / Evening Celebration',
    subtitle: 'Statement jewel tones or sleek cocktail silhouettes.',
    formulaSummary: 'Burgundy/Black Cocktail Dress or Silk Saree + Statement Heels + Classic Watch',
    topsRule: 'Statement cocktail dress, festive saree, or shimmering/silk blouse.',
    bottomsRule: 'Tailored dark trousers or statement skirt if wearing a blouse.',
    footwearRule: 'Pointed heels, metallic flats, or embroidered mojaris.',
    signatureRule: 'Keep accessories cohesive—let one jewel tone shine while neutrals ground the outfit.',
  },
};

export interface CoupleCoordinationRule {
  id: string;
  title: string;
  description: string;
}

export const COUPLE_COORDINATION_RULES: CoupleCoordinationRule[] = [
  {
    id: 'accent_echo',
    title: 'Accent-to-Base Echo (Designer Secret)',
    description: 'Instead of wearing identical outfits head-to-toe, echo one partner’s main color in the other’s accent or secondary piece (e.g., his Maroon kurta + her Ivory & Maroon border saree).',
  },
  {
    id: 'formality_sync',
    title: 'Matched Formality Tier',
    description: 'Both outfits should always occupy the same formality tier—never pair cocktail heels/suit with casual sneakers & graphic tees.',
  },
  {
    id: 'palette_bridge',
    title: 'Shared Neutral Bridge',
    description: 'Anchor both outfits around a shared neutral (Navy, Ivory, Charcoal, or Khaki Beige) so you look unified in photos.',
  },
  {
    id: 'leather_metal_harmony',
    title: 'Footwear & Leather Alignment',
    description: 'Coordinate shoe & watch strap tones (both wearing warm tan/brown leather or both wearing sleek black/silver) for seamless polish.',
  },
];
