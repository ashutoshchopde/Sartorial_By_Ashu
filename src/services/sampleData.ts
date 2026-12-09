/**
 * Crisp vector SVG wardrobe garments for optional starter preview.
 * Renders high-quality menswear pieces (White Shirt, Blue Trousers, Black Shoes, Black Belt, etc.)
 */

import { WardrobeItem } from '../types/wardrobe';

function svgToDataUrl(svgString: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svgString)}`;
}

// 1. Crisp White Formal Shirt
const whiteShirtSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <rect width="400" height="400" fill="#f8fafc"/>
  <!-- Shirt Torso -->
  <path d="M110 130 L150 90 L250 90 L290 130 L280 340 L120 340 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="3"/>
  <!-- Left Sleeve -->
  <path d="M110 130 L60 210 L95 230 L130 150 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="3"/>
  <!-- Right Sleeve -->
  <path d="M290 130 L340 210 L305 230 L270 150 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="3"/>
  <!-- Crisp Collar -->
  <polygon points="150,90 200,145 185,115 150,90" fill="#ffffff" stroke="#94a3b8" stroke-width="2.5"/>
  <polygon points="250,90 200,145 215,115 250,90" fill="#ffffff" stroke="#94a3b8" stroke-width="2.5"/>
  <!-- Center Placket with Buttons -->
  <line x1="200" y1="145" x2="200" y2="340" stroke="#cbd5e1" stroke-width="2.5"/>
  <circle cx="200" cy="180" r="3" fill="#64748b"/>
  <circle cx="200" cy="220" r="3" fill="#64748b"/>
  <circle cx="200" cy="260" r="3" fill="#64748b"/>
  <circle cx="200" cy="300" r="3" fill="#64748b"/>
  <!-- Chest Pocket -->
  <path d="M145 170 L175 170 L175 205 L160 215 L145 205 Z" fill="none" stroke="#e2e8f0" stroke-width="2"/>
</svg>
`;

// 2. Tailored Deep Navy Blue Trousers
const navyTrousersSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <rect width="400" height="400" fill="#f8fafc"/>
  <!-- Waistband -->
  <rect x="130" y="50" width="140" height="20" rx="3" fill="#1e293b" stroke="#0f172a" stroke-width="2"/>
  <!-- Left Leg -->
  <path d="M130 70 L120 350 L185 350 L195 160 Z" fill="#1e3a8a" stroke="#0f172a" stroke-width="2.5"/>
  <!-- Right Leg -->
  <path d="M270 70 L280 350 L215 350 L205 160 Z" fill="#1e3a8a" stroke="#0f172a" stroke-width="2.5"/>
  <!-- Pleat Creases -->
  <line x1="152" y1="80" x2="152" y2="345" stroke="#3b82f6" stroke-width="1.5" opacity="0.6"/>
  <line x1="248" y1="80" x2="248" y2="345" stroke="#3b82f6" stroke-width="1.5" opacity="0.6"/>
  <!-- Belt Loops & Button -->
  <rect x="195" y="55" width="10" height="10" rx="5" fill="#cbd5e1"/>
</svg>
`;

// 3. Polished Black Formal Oxford Dress Shoes
const blackShoesSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <rect width="400" height="400" fill="#f8fafc"/>
  <!-- Sole & Heel -->
  <path d="M80 270 C100 270 120 275 140 275 L330 275 C340 275 345 265 335 255 L310 240 C280 230 250 200 210 190 L160 190 C130 190 100 220 80 250 Z" fill="#0f172a" stroke="#020617" stroke-width="3"/>
  <path d="M85 275 L125 275 L125 290 L85 290 Z" fill="#020617"/>
  <!-- Polished Cap-toe highlight -->
  <path d="M280 235 C310 245 325 255 330 265" stroke="#475569" stroke-width="2" fill="none"/>
  <!-- Lacing Placket -->
  <path d="M190 195 L220 200 L215 220 L185 215 Z" fill="#1e293b"/>
  <line x1="195" y1="202" x2="210" y2="204" stroke="#94a3b8" stroke-width="2"/>
  <line x1="193" y1="209" x2="208" y2="211" stroke="#94a3b8" stroke-width="2"/>
  <line x1="191" y1="216" x2="206" y2="218" stroke="#94a3b8" stroke-width="2"/>
</svg>
`;

// 4. Classic Black Leather Belt with Silver Buckle
const blackBeltSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <rect width="400" height="400" fill="#f8fafc"/>
  <!-- Coiled Leather Strap -->
  <path d="M70 180 C70 130 130 110 200 110 C270 110 330 140 330 200 C330 260 260 290 190 290 C130 290 85 260 85 210 C85 160 130 150 180 150 C230 150 260 170 260 200" fill="none" stroke="#0f172a" stroke-width="24" stroke-linecap="round"/>
  <!-- Silver Buckle -->
  <rect x="55" y="160" width="30" height="42" rx="4" fill="none" stroke="#cbd5e1" stroke-width="6"/>
  <line x1="60" y1="181" x2="78" y2="181" stroke="#cbd5e1" stroke-width="5"/>
  <!-- Stitch Detail -->
  <path d="M90 120 C150 105 250 115 310 160" fill="none" stroke="#334155" stroke-width="1.5" stroke-dasharray="3,3"/>
</svg>
`;

// 5. Sky Blue Formal Oxford Shirt
const skyBlueShirtSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <rect width="400" height="400" fill="#f8fafc"/>
  <path d="M110 130 L150 90 L250 90 L290 130 L280 340 L120 340 Z" fill="#93c5fd" stroke="#60a5fa" stroke-width="3"/>
  <path d="M110 130 L60 210 L95 230 L130 150 Z" fill="#93c5fd" stroke="#60a5fa" stroke-width="3"/>
  <path d="M290 130 L340 210 L305 230 L270 150 Z" fill="#93c5fd" stroke="#60a5fa" stroke-width="3"/>
  <polygon points="150,90 200,145 185,115 150,90" fill="#bfdbfe" stroke="#3b82f6" stroke-width="2.5"/>
  <polygon points="250,90 200,145 215,115 250,90" fill="#bfdbfe" stroke="#3b82f6" stroke-width="2.5"/>
  <line x1="200" y1="145" x2="200" y2="340" stroke="#60a5fa" stroke-width="2.5"/>
  <circle cx="200" cy="180" r="3" fill="#ffffff"/>
  <circle cx="200" cy="220" r="3" fill="#ffffff"/>
  <circle cx="200" cy="260" r="3" fill="#ffffff"/>
</svg>
`;

// 6. British Khaki Chinos
const khakiChinosSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <rect width="400" height="400" fill="#f8fafc"/>
  <rect x="130" y="50" width="140" height="20" rx="3" fill="#b45309" stroke="#78350f" stroke-width="2"/>
  <path d="M130 70 L120 350 L185 350 L195 160 Z" fill="#d4b996" stroke="#b45309" stroke-width="2.5"/>
  <path d="M270 70 L280 350 L215 350 L205 160 Z" fill="#d4b996" stroke="#b45309" stroke-width="2.5"/>
  <line x1="152" y1="80" x2="152" y2="345" stroke="#fef3c7" stroke-width="1.5" opacity="0.6"/>
  <line x1="248" y1="80" x2="248" y2="345" stroke="#fef3c7" stroke-width="1.5" opacity="0.6"/>
</svg>
`;

// 7. Traditional Silk Kurta
const traditionalKurtaSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <rect width="400" height="400" fill="#f8fafc"/>
  <!-- Kurta Body (Long silhouette) -->
  <path d="M120 100 L160 70 L240 70 L280 100 L275 360 L125 360 Z" fill="#831843" stroke="#500724" stroke-width="3"/>
  <!-- Sleeves -->
  <path d="M120 100 L70 200 L100 220 L135 125 Z" fill="#831843" stroke="#500724" stroke-width="3"/>
  <path d="M280 100 L330 200 L300 220 L265 125 Z" fill="#831843" stroke="#500724" stroke-width="3"/>
  <!-- Mandarin Collar -->
  <path d="M165 70 C165 55 235 55 235 70 L230 90 L170 90 Z" fill="#be185d" stroke="#fbcfe8" stroke-width="2"/>
  <!-- Embroidered Front Placket -->
  <rect x="192" y="90" width="16" height="110" fill="#be185d" stroke="#fbcfe8" stroke-width="2"/>
  <circle cx="200" cy="115" r="3" fill="#fde047"/>
  <circle cx="200" cy="145" r="3" fill="#fde047"/>
  <circle cx="200" cy="175" r="3" fill="#fde047"/>
  <!-- Side Slits -->
  <line x1="125" y1="260" x2="125" y2="360" stroke="#500724" stroke-width="2"/>
  <line x1="275" y1="260" x2="275" y2="360" stroke="#500724" stroke-width="2"/>
</svg>
`;

// 8. Traditional Silk Pyjama
const traditionalPyjamaSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <rect width="400" height="400" fill="#f8fafc"/>
  <path d="M140 60 L130 350 L180 350 L195 180 Z" fill="#fefce8" stroke="#cbd5e1" stroke-width="2.5"/>
  <path d="M260 60 L270 350 L220 350 L205 180 Z" fill="#fefce8" stroke="#cbd5e1" stroke-width="2.5"/>
  <rect x="140" y="50" width="120" height="15" rx="3" fill="#fef08a" stroke="#cbd5e1"/>
</svg>
`;

// 9. Traditional Handcrafted Mojaris / Juttis
const traditionalFootwearSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <rect width="400" height="400" fill="#f8fafc"/>
  <path d="M90 260 C120 260 160 270 210 270 L310 270 C335 270 345 255 330 240 C300 220 260 215 220 205 L150 205 C115 205 90 230 90 260 Z" fill="#78350f" stroke="#451a03" stroke-width="3"/>
  <!-- Up-curled toe (classic mojari silhouette) -->
  <path d="M310 270 C340 270 350 250 345 230 C340 220 330 225 325 235" fill="none" stroke="#d97706" stroke-width="3"/>
  <!-- Gold Brocade Embroidery -->
  <path d="M170 215 C210 215 240 230 270 240" fill="none" stroke="#fbbf24" stroke-width="2.5" stroke-dasharray="4,2"/>
</svg>
`;

// 10. Midnight Black Party Shirt
const partyShirtSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <rect width="400" height="400" fill="#f8fafc"/>
  <path d="M110 130 L150 90 L250 90 L290 130 L280 340 L120 340 Z" fill="#0f172a" stroke="#020617" stroke-width="3"/>
  <path d="M110 130 L60 210 L95 230 L130 150 Z" fill="#0f172a" stroke="#020617" stroke-width="3"/>
  <path d="M290 130 L340 210 L305 230 L270 150 Z" fill="#0f172a" stroke="#020617" stroke-width="3"/>
  <polygon points="150,90 200,145 185,115 150,90" fill="#1e293b" stroke="#334155" stroke-width="2.5"/>
  <polygon points="250,90 200,145 215,115 250,90" fill="#1e293b" stroke="#334155" stroke-width="2.5"/>
  <line x1="200" y1="145" x2="200" y2="340" stroke="#334155" stroke-width="2.5"/>
  <circle cx="200" cy="180" r="3" fill="#f1f5f9"/>
  <circle cx="200" cy="220" r="3" fill="#f1f5f9"/>
  <circle cx="200" cy="260" r="3" fill="#f1f5f9"/>
</svg>
`;

export const SAMPLE_CAPSULE_ITEMS: WardrobeItem[] = [
  {
    id: 'sample_white_shirt',
    imageData: svgToDataUrl(whiteShirtSvg),
    fileName: 'formal_white_shirt.svg',
    category: 'top',
    subCategory: 'formal_shirt',
    colorName: 'White',
    colorHex: '#f8fafc',
    formality: 'formal',
    occasion: 'business_formal',
    pattern: 'solid',
    notes: 'Classic poplin spread collar dress shirt',
    wearCount: 0,
    createdAt: Date.now() - 10000,
  },
  {
    id: 'sample_navy_trousers',
    imageData: svgToDataUrl(navyTrousersSvg),
    fileName: 'navy_wool_trousers.svg',
    category: 'bottom',
    subCategory: 'trousers',
    colorName: 'Navy Blue',
    colorHex: '#1e3a8a',
    formality: 'formal',
    occasion: 'business_formal',
    pattern: 'solid',
    notes: 'Tailored virgin wool formal trousers',
    wearCount: 0,
    createdAt: Date.now() - 9000,
  },
  {
    id: 'sample_black_shoes',
    imageData: svgToDataUrl(blackShoesSvg),
    fileName: 'black_oxford_shoes.svg',
    category: 'footwear',
    subCategory: 'dress_shoes',
    colorName: 'Black',
    colorHex: '#0f172a',
    formality: 'formal',
    occasion: 'business_formal',
    pattern: 'solid',
    notes: 'Handcrafted calfskin oxford formal shoes',
    wearCount: 0,
    createdAt: Date.now() - 8000,
  },
  {
    id: 'sample_black_belt',
    imageData: svgToDataUrl(blackBeltSvg),
    fileName: 'black_leather_belt.svg',
    category: 'accessory',
    subCategory: 'belt',
    colorName: 'Black',
    colorHex: '#0f172a',
    formality: 'formal',
    occasion: 'business_formal',
    pattern: 'solid',
    notes: 'Full-grain black leather belt with silver brushed buckle',
    wearCount: 0,
    createdAt: Date.now() - 7000,
  },
  {
    id: 'sample_sky_blue_shirt',
    imageData: svgToDataUrl(skyBlueShirtSvg),
    fileName: 'sky_blue_shirt.svg',
    category: 'top',
    subCategory: 'formal_shirt',
    colorName: 'Sky Blue',
    colorHex: '#93c5fd',
    formality: 'formal',
    occasion: 'smart_casual',
    pattern: 'solid',
    notes: 'Fine twill light blue button-down shirt',
    wearCount: 0,
    createdAt: Date.now() - 6000,
  },
  {
    id: 'sample_khaki_chinos',
    imageData: svgToDataUrl(khakiChinosSvg),
    fileName: 'khaki_chinos.svg',
    category: 'bottom',
    subCategory: 'chinos',
    colorName: 'Khaki Beige',
    colorHex: '#d4b996',
    formality: 'smart_casual',
    occasion: 'smart_casual',
    pattern: 'solid',
    notes: 'Cotton stretch tailored chinos',
    wearCount: 0,
    createdAt: Date.now() - 5000,
  },
  {
    id: 'sample_traditional_kurta',
    imageData: svgToDataUrl(traditionalKurtaSvg),
    fileName: 'silk_maroon_kurta.svg',
    category: 'top',
    subCategory: 'kurta',
    colorName: 'Burgundy / Maroon',
    colorHex: '#831843',
    formality: 'formal',
    occasion: 'traditional',
    pattern: 'solid',
    notes: 'Festive silk kurta with mandarin collar & gold buttons',
    wearCount: 0,
    createdAt: Date.now() - 4000,
  },
  {
    id: 'sample_traditional_pyjama',
    imageData: svgToDataUrl(traditionalPyjamaSvg),
    fileName: 'silk_churidar_pyjama.svg',
    category: 'bottom',
    subCategory: 'pyjama_dhoti',
    colorName: 'White',
    colorHex: '#fefce8',
    formality: 'formal',
    occasion: 'traditional',
    pattern: 'solid',
    notes: 'Pure raw silk off-white churidar pyjama',
    wearCount: 0,
    createdAt: Date.now() - 3000,
  },
  {
    id: 'sample_traditional_mojari',
    imageData: svgToDataUrl(traditionalFootwearSvg),
    fileName: 'leather_gold_mojari.svg',
    category: 'footwear',
    subCategory: 'traditional_footwear',
    colorName: 'Brown / Tan',
    colorHex: '#78350f',
    formality: 'formal',
    occasion: 'traditional',
    pattern: 'solid',
    notes: 'Handcrafted leather jutti with gold brocade work',
    wearCount: 0,
    createdAt: Date.now() - 2000,
  },
  {
    id: 'sample_party_shirt',
    imageData: svgToDataUrl(partyShirtSvg),
    fileName: 'midnight_black_party_shirt.svg',
    category: 'top',
    subCategory: 'formal_shirt',
    colorName: 'Black',
    colorHex: '#0f172a',
    formality: 'smart_casual',
    occasion: 'party',
    pattern: 'solid',
    notes: 'Sleek satin-finish midnight black party shirt',
    wearCount: 0,
    createdAt: Date.now() - 1000,
  },
  {
    id: 'sample_classic_watch',
    imageData: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
        <rect width="400" height="400" fill="#f8fafc"/>
        <!-- Leather Strap -->
        <rect x="175" y="40" width="50" height="320" rx="4" fill="#0f172a" stroke="#020617" stroke-width="2"/>
        <line x1="180" y1="40" x2="180" y2="360" stroke="#334155" stroke-dasharray="4 4" stroke-width="1.5"/>
        <line x1="220" y1="40" x2="220" y2="360" stroke="#334155" stroke-dasharray="4 4" stroke-width="1.5"/>
        <!-- Case -->
        <circle cx="200" cy="200" r="70" fill="#e2e8f0" stroke="#94a3b8" stroke-width="4"/>
        <circle cx="200" cy="200" r="60" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
        <!-- Bezel & Hour markers -->
        <circle cx="200" cy="148" r="2.5" fill="#0f172a"/>
        <circle cx="200" cy="252" r="2.5" fill="#0f172a"/>
        <circle cx="148" cy="200" r="2.5" fill="#0f172a"/>
        <circle cx="252" cy="200" r="2.5" fill="#0f172a"/>
        <!-- Hands -->
        <line x1="200" y1="200" x2="200" y2="160" stroke="#0f172a" stroke-width="3" stroke-linecap="round"/>
        <line x1="200" y1="200" x2="230" y2="200" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="200" cy="200" r="4" fill="#b45309"/>
        <!-- Crown -->
        <rect x="270" y="194" width="8" height="12" rx="2" fill="#94a3b8"/>
      </svg>
    `),
    fileName: 'classic_black_leather_watch.svg',
    category: 'accessory',
    subCategory: 'watch',
    colorName: 'Black',
    colorHex: '#0f172a',
    formality: 'formal',
    occasion: 'business_formal',
    pattern: 'solid',
    notes: 'Classic black leather strap timepiece with polished silver dial',
    wearCount: 0,
    createdAt: Date.now() - 500,
  },
  {
    id: 'sample_navy_socks',
    imageData: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
        <rect width="400" height="400" fill="#f8fafc"/>
        <!-- Left Sock -->
        <path d="M120 70 L170 70 L170 230 C170 260 190 280 230 280 L250 280 C260 280 265 295 250 305 L200 320 C150 325 120 280 120 230 Z" fill="#1e3a8a" stroke="#0f172a" stroke-width="3"/>
        <!-- Ribbed texture -->
        <line x1="125" y1="95" x2="165" y2="95" stroke="#3b82f6" stroke-width="1.5" opacity="0.6"/>
        <line x1="125" y1="115" x2="165" y2="115" stroke="#3b82f6" stroke-width="1.5" opacity="0.6"/>
        <line x1="125" y1="135" x2="165" y2="135" stroke="#3b82f6" stroke-width="1.5" opacity="0.6"/>
        <line x1="125" y1="155" x2="165" y2="155" stroke="#3b82f6" stroke-width="1.5" opacity="0.6"/>
        <!-- Cuff -->
        <rect x="120" y="70" width="50" height="12" fill="#0f172a"/>
      </svg>
    `),
    fileName: 'navy_ribbed_dress_socks.svg',
    category: 'accessory',
    subCategory: 'socks',
    colorName: 'Navy Blue',
    colorHex: '#1e3a8a',
    formality: 'formal',
    occasion: 'business_formal',
    pattern: 'solid',
    notes: 'Fine combed Egyptian cotton navy ribbed dress socks',
    wearCount: 0,
    createdAt: Date.now() - 200,
  },
  {
    id: 'sample_olive_chinos',
    imageData: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
        <rect width="400" height="400" fill="#f8fafc"/>
        <rect x="130" y="50" width="140" height="20" rx="3" fill="#365314" stroke="#1a2e05" stroke-width="2"/>
        <path d="M130 70 L120 350 L185 350 L195 160 Z" fill="#3f6212" stroke="#1a2e05" stroke-width="2.5"/>
        <path d="M270 70 L280 350 L215 350 L205 160 Z" fill="#3f6212" stroke="#1a2e05" stroke-width="2.5"/>
      </svg>
    `),
    fileName: 'olive_green_chinos.svg',
    category: 'bottom',
    subCategory: 'chinos',
    colorName: 'Olive Green',
    colorHex: '#3f6212',
    formality: 'smart_casual',
    occasion: 'casual',
    pattern: 'solid',
    notes: 'Tailored mid-rise olive cotton twill chinos',
    wearCount: 0,
    createdAt: Date.now() - 180,
  },
  {
    id: 'sample_white_polo',
    imageData: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
        <rect width="400" height="400" fill="#f8fafc"/>
        <path d="M115 125 L155 92 L245 92 L285 125 L275 335 L125 335 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="3"/>
        <path d="M115 125 L70 190 L102 208 L132 148 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="3"/>
        <path d="M285 125 L330 190 L298 208 L268 148 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="3"/>
        <polygon points="155,92 200,130 245,92 225,84 175,84" fill="#f1f5f9" stroke="#94a3b8" stroke-width="2"/>
        <rect x="195" y="130" width="10" height="46" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
      </svg>
    `),
    fileName: 'white_pique_polo.svg',
    category: 'top',
    subCategory: 'polo',
    colorName: 'White',
    colorHex: '#f8fafc',
    formality: 'casual',
    occasion: 'casual',
    pattern: 'textured',
    notes: 'Structured cotton pique polo shirt',
    wearCount: 0,
    createdAt: Date.now() - 160,
  },
  {
    id: 'sample_navy_blazer',
    imageData: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
        <rect width="400" height="400" fill="#f8fafc"/>
        <path d="M105 125 L150 85 L250 85 L295 125 L285 345 L115 345 Z" fill="#1e3a8a" stroke="#0f172a" stroke-width="3"/>
        <path d="M105 125 L55 235 L92 250 L125 155 Z" fill="#1e3a8a" stroke="#0f172a" stroke-width="3"/>
        <path d="M295 125 L345 235 L308 250 L275 155 Z" fill="#1e3a8a" stroke="#0f172a" stroke-width="3"/>
        <polygon points="155,85 200,195 170,155" fill="#172554" stroke="#3b82f6" stroke-width="1.5"/>
        <polygon points="245,85 200,195 230,155" fill="#172554" stroke="#3b82f6" stroke-width="1.5"/>
        <circle cx="200" cy="220" r="4" fill="#94a3b8"/>
        <circle cx="200" cy="260" r="4" fill="#94a3b8"/>
      </svg>
    `),
    fileName: 'navy_unstructured_blazer.svg',
    category: 'top',
    subCategory: 'blazer',
    colorName: 'Navy Blue',
    colorHex: '#1e3a8a',
    formality: 'smart_casual',
    occasion: 'date_night',
    pattern: 'textured',
    notes: 'Breathable unstructured hopsack navy blazer',
    wearCount: 0,
    createdAt: Date.now() - 140,
  },
  {
    id: 'sample_brown_loafers',
    imageData: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
        <rect width="400" height="400" fill="#f8fafc"/>
        <path d="M85 265 C105 265 135 270 160 270 L325 270 C338 270 342 258 332 248 L295 225 C265 215 235 205 185 205 L140 205 C115 210 92 235 85 265 Z" fill="#78350f" stroke="#451a03" stroke-width="3"/>
        <rect x="215" y="210" width="38" height="12" rx="4" fill="#92400e" stroke="#451a03" stroke-width="1.5"/>
      </svg>
    `),
    fileName: 'brown_suede_loafers.svg',
    category: 'footwear',
    subCategory: 'loafers',
    colorName: 'Brown / Tan',
    colorHex: '#78350f',
    formality: 'smart_casual',
    occasion: 'smart_casual',
    pattern: 'textured',
    notes: 'Dark brown suede penny loafers',
    wearCount: 0,
    createdAt: Date.now() - 120,
  },
  {
    id: 'sample_white_sneakers',
    imageData: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
        <rect width="400" height="400" fill="#f8fafc"/>
        <path d="M85 255 L325 255 C340 255 342 278 325 278 L85 278 Z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/>
        <path d="M90 255 L110 190 L165 190 L220 220 L315 235 C330 238 332 255 320 255 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="3"/>
      </svg>
    `),
    fileName: 'white_leather_sneakers.svg',
    category: 'footwear',
    subCategory: 'sneakers',
    colorName: 'White',
    colorHex: '#f8fafc',
    formality: 'casual',
    occasion: 'casual',
    pattern: 'solid',
    notes: 'Minimalist white calfskin low-top sneakers',
    wearCount: 0,
    createdAt: Date.now() - 100,
  },
  {
    id: 'sample_brown_belt',
    imageData: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
        <rect width="400" height="400" fill="#f8fafc"/>
        <path d="M70 180 C70 130 130 110 200 110 C270 110 330 140 330 200 C330 260 260 290 190 290 C130 290 85 260 85 210 C85 160 130 150 180 150 C230 150 260 170 260 200" fill="none" stroke="#78350f" stroke-width="24" stroke-linecap="round"/>
        <rect x="55" y="160" width="30" height="42" rx="4" fill="none" stroke="#d97706" stroke-width="6"/>
      </svg>
    `),
    fileName: 'brown_leather_belt.svg',
    category: 'accessory',
    subCategory: 'belt',
    colorName: 'Brown / Tan',
    colorHex: '#78350f',
    formality: 'smart_casual',
    occasion: 'smart_casual',
    pattern: 'solid',
    notes: 'Full-grain cognac brown belt with brass buckle',
    wearCount: 0,
    createdAt: Date.now() - 80,
  },
];

export function getSampleCapsuleForUser(gender: 'male' | 'female' = 'male', userId: string = 'user_default'): WardrobeItem[] {
  if (gender === 'female') {
    const now = Date.now();
    return [
      {
        id: `sample_silk_blouse_${userId}`,
        userId,
        imageData: svgToDataUrl(`
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
            <rect width="400" height="400" fill="#f8fafc"/>
            <path d="M120 120 L155 85 L245 85 L280 120 L270 330 L130 330 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="3"/>
            <path d="M120 120 L75 190 L105 205 L135 140 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="3"/>
            <path d="M280 120 L325 190 L295 205 L265 140 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="3"/>
            <path d="M155 85 Q200 160 245 85 Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="2.5"/>
            <line x1="200" y1="160" x2="200" y2="330" stroke="#e2e8f0" stroke-width="2"/>
          </svg>
        `),
        fileName: 'ivory_silk_blouse.svg',
        category: 'top',
        subCategory: 'blouse',
        colorName: 'White',
        colorHex: '#f8fafc',
        formality: 'formal',
        occasion: 'business_formal',
        pattern: 'solid',
        notes: 'Refined ivory silk formal blouse with soft drape',
        wearCount: 0,
        createdAt: now - 10000,
      },
      {
        id: `sample_tailored_skirt_${userId}`,
        userId,
        imageData: svgToDataUrl(`
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
            <rect width="400" height="400" fill="#f8fafc"/>
            <rect x="140" y="80" width="120" height="18" rx="2" fill="#0f172a"/>
            <path d="M140 98 L115 320 L285 320 L260 98 Z" fill="#1e3a8a" stroke="#0f172a" stroke-width="2.5"/>
            <line x1="200" y1="98" x2="200" y2="320" stroke="#3b82f6" stroke-width="1.5" opacity="0.6"/>
          </svg>
        `),
        fileName: 'navy_pencil_skirt.svg',
        category: 'bottom',
        subCategory: 'skirt',
        colorName: 'Navy Blue',
        colorHex: '#1e3a8a',
        formality: 'formal',
        occasion: 'business_formal',
        pattern: 'solid',
        notes: 'Tailored navy A-line pencil skirt',
        wearCount: 0,
        createdAt: now - 9000,
      },
      {
        id: `sample_burgundy_saree_${userId}`,
        userId,
        imageData: svgToDataUrl(`
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
            <rect width="400" height="400" fill="#f8fafc"/>
            <!-- Draped Saree / Anarkali Silhouette -->
            <path d="M145 80 L255 80 L295 340 L105 340 Z" fill="#831843" stroke="#500724" stroke-width="3"/>
            <!-- Gold Zari Border -->
            <path d="M105 320 L295 320 L295 340 L105 340 Z" fill="#d97706" opacity="0.85"/>
            <!-- Diagonal Pallu -->
            <path d="M145 80 L265 240 L230 270 L125 110 Z" fill="#9d174d" stroke="#fbbf24" stroke-width="2.5"/>
          </svg>
        `),
        fileName: 'burgundy_silk_saree.svg',
        category: 'top',
        subCategory: 'saree_lehenga',
        colorName: 'Burgundy / Maroon',
        colorHex: '#831843',
        secondaryColorHex: '#d97706',
        formality: 'formal',
        occasion: 'traditional',
        pattern: 'textured',
        notes: 'Festive burgundy Kanjeevaram silk saree with gold zari border',
        wearCount: 0,
        createdAt: now - 8500,
      },
      {
        id: `sample_ivory_kurti_${userId}`,
        userId,
        imageData: svgToDataUrl(`
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
            <rect width="400" height="400" fill="#f8fafc"/>
            <path d="M130 100 L165 72 L235 72 L270 100 L290 345 L110 345 Z" fill="#fefce8" stroke="#cbd5e1" stroke-width="3"/>
            <path d="M130 100 L80 190 L108 205 L142 125 Z" fill="#fefce8" stroke="#cbd5e1" stroke-width="3"/>
            <path d="M270 100 L320 190 L292 205 L258 125 Z" fill="#fefce8" stroke="#cbd5e1" stroke-width="3"/>
            <rect x="193" y="88" width="14" height="90" fill="#065f46" opacity="0.85"/>
          </svg>
        `),
        fileName: 'ivory_emerald_kurti.svg',
        category: 'top',
        subCategory: 'kurta',
        colorName: 'Off-White / Ivory',
        colorHex: '#fefce8',
        secondaryColorHex: '#065f46',
        formality: 'formal',
        occasion: 'traditional',
        pattern: 'solid',
        notes: 'Straight-cut Chanderi ivory kurta with subtle emerald border',
        wearCount: 0,
        createdAt: now - 8200,
      },
      {
        id: `sample_navy_evening_dress_${userId}`,
        userId,
        imageData: svgToDataUrl(`
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
            <rect width="400" height="400" fill="#f8fafc"/>
            <path d="M150 85 L250 85 L240 180 L295 340 L105 340 L160 180 Z" fill="#1e3a8a" stroke="#0f172a" stroke-width="3"/>
            <rect x="155" y="175" width="90" height="12" fill="#0f172a"/>
          </svg>
        `),
        fileName: 'navy_midi_evening_dress.svg',
        category: 'top',
        subCategory: 'dress',
        colorName: 'Navy Blue',
        colorHex: '#1e3a8a',
        formality: 'smart_casual',
        occasion: 'date_night',
        pattern: 'solid',
        notes: 'Tailored navy wrap midi dress for dinner & evening events',
        wearCount: 0,
        createdAt: now - 7800,
      },
      {
        id: `sample_sky_casual_top_${userId}`,
        userId,
        imageData: svgToDataUrl(skyBlueShirtSvg),
        fileName: 'sky_blue_linen_shirt.svg',
        category: 'top',
        subCategory: 'blouse',
        colorName: 'Sky Blue',
        colorHex: '#93c5fd',
        formality: 'smart_casual',
        occasion: 'casual',
        pattern: 'solid',
        notes: 'Relaxed sky blue linen button-down top',
        wearCount: 0,
        createdAt: now - 7500,
      },
      {
        id: `sample_female_khaki_chinos_${userId}`,
        userId,
        imageData: svgToDataUrl(khakiChinosSvg),
        fileName: 'tailored_beige_trousers.svg',
        category: 'bottom',
        subCategory: 'chinos',
        colorName: 'Khaki Beige',
        colorHex: '#d4b996',
        formality: 'smart_casual',
        occasion: 'smart_casual',
        pattern: 'solid',
        notes: 'High-waisted camel beige tailored ankle trousers',
        wearCount: 0,
        createdAt: now - 7200,
      },
      {
        id: `sample_black_heels_${userId}`,
        userId,
        imageData: svgToDataUrl(`
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
            <rect width="400" height="400" fill="#f8fafc"/>
            <path d="M100 240 C130 240 180 230 220 200 L270 200 C300 230 330 240 330 250 L100 250 Z" fill="#0f172a" stroke="#020617" stroke-width="2"/>
            <path d="M110 250 L105 320 L115 320 L125 250 Z" fill="#020617"/>
          </svg>
        `),
        fileName: 'black_pointed_heels.svg',
        category: 'footwear',
        subCategory: 'heels',
        colorName: 'Black',
        colorHex: '#0f172a',
        formality: 'formal',
        occasion: 'business_formal',
        pattern: 'solid',
        notes: 'Classic black pointed toe pumps',
        wearCount: 0,
        createdAt: now - 7000,
      },
      {
        id: `sample_female_tan_mojari_${userId}`,
        userId,
        imageData: svgToDataUrl(traditionalFootwearSvg),
        fileName: 'tan_gold_juttis.svg',
        category: 'footwear',
        subCategory: 'traditional_footwear',
        colorName: 'Brown / Tan',
        colorHex: '#78350f',
        formality: 'formal',
        occasion: 'traditional',
        pattern: 'textured',
        notes: 'Embroidered tan leather juttis for ethnic & smart-casual wear',
        wearCount: 0,
        createdAt: now - 6500,
      },
      {
        id: `sample_female_white_flats_${userId}`,
        userId,
        imageData: svgToDataUrl(`
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
            <rect width="400" height="400" fill="#f8fafc"/>
            <path d="M85 255 L325 255 C340 255 342 278 325 278 L85 278 Z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/>
            <path d="M90 255 L110 190 L165 190 L220 220 L315 235 C330 238 332 255 320 255 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="3"/>
          </svg>
        `),
        fileName: 'minimal_white_sneakers.svg',
        category: 'footwear',
        subCategory: 'sneakers',
        colorName: 'White',
        colorHex: '#f8fafc',
        formality: 'casual',
        occasion: 'casual',
        pattern: 'solid',
        notes: 'Clean white leather sneakers for weekend pairings',
        wearCount: 0,
        createdAt: now - 6200,
      },
      {
        id: `sample_slim_belt_${userId}`,
        userId,
        imageData: SAMPLE_CAPSULE_ITEMS.find((i) => i.id === 'sample_black_belt')!.imageData,
        fileName: 'black_slim_leather_belt.svg',
        category: 'accessory',
        subCategory: 'belt',
        colorName: 'Black',
        colorHex: '#0f172a',
        formality: 'formal',
        occasion: 'business_formal',
        pattern: 'solid',
        notes: 'Fine black leather belt',
        wearCount: 0,
        createdAt: now - 6000,
      },
      {
        id: `sample_gold_watch_${userId}`,
        userId,
        imageData: SAMPLE_CAPSULE_ITEMS.find((i) => i.id === 'sample_classic_watch')!.imageData,
        fileName: 'classic_leather_watch.svg',
        category: 'accessory',
        subCategory: 'watch',
        colorName: 'Black',
        colorHex: '#0f172a',
        formality: 'formal',
        occasion: 'business_formal',
        pattern: 'solid',
        notes: 'Minimalist leather watch with silver dial',
        wearCount: 0,
        createdAt: now - 5000,
      },
      {
        id: `sample_sheer_socks_${userId}`,
        userId,
        imageData: SAMPLE_CAPSULE_ITEMS.find((i) => i.id === 'sample_navy_socks')!.imageData,
        fileName: 'navy_trouser_socks.svg',
        category: 'accessory',
        subCategory: 'socks',
        colorName: 'Navy Blue',
        colorHex: '#1e3a8a',
        formality: 'formal',
        occasion: 'business_formal',
        pattern: 'solid',
        notes: 'Silk-blend trouser socks',
        wearCount: 0,
        createdAt: now - 4000,
      },
    ];
  }

  // Male Capsule
  return SAMPLE_CAPSULE_ITEMS.map((item) => ({
    ...item,
    id: `${item.id}_${userId}`,
    userId,
  }));
}

