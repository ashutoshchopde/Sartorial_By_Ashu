import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

dotenv.config();
process.env.DISABLE_HMR = process.env.DISABLE_HMR || 'true';

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

const VALID_CATEGORIES = new Set(['top', 'bottom', 'footwear', 'accessory']);
const VALID_SUBCATEGORIES = new Set([
  'formal_shirt',
  'tshirt',
  'polo',
  'blouse',
  'kurta',
  'nehru_jacket',
  'sherwani',
  'saree_lehenga',
  'blazer',
  'dress',
  'trousers',
  'chinos',
  'jeans',
  'skirt',
  'pyjama_dhoti',
  'dress_shoes',
  'loafers',
  'heels',
  'flats',
  'sneakers',
  'traditional_footwear',
  'boots',
  'belt',
  'watch',
  'socks',
]);
const VALID_PATTERNS = new Set(['solid', 'striped', 'checked', 'textured', 'graphic']);
const VALID_FORMALITY = new Set(['formal', 'smart_casual', 'casual']);
const VALID_OCCASIONS = new Set([
  'business_formal',
  'traditional',
  'casual',
  'party',
  'smart_casual',
  'date_night',
]);

function inferCategoryFromSubCategory(subCategory: string): string {
  if (['trousers', 'chinos', 'jeans', 'skirt', 'pyjama_dhoti'].includes(subCategory)) return 'bottom';
  if (['dress_shoes', 'loafers', 'heels', 'flats', 'sneakers', 'boots', 'traditional_footwear'].includes(subCategory)) {
    return 'footwear';
  }
  if (['belt', 'watch', 'socks'].includes(subCategory)) return 'accessory';
  return 'top';
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const hasKey = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY');
    res.json({ ok: true, mlAvailable: hasKey });
  });

  app.post('/api/analyze-garment', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Vision ML model key is not configured on the server. Using on-device fallback.',
      });
      return;
    }

    try {
      const body = req.body as {
        imageBase64?: string;
        mimeType?: string;
        fileName?: string;
        gender?: string;
      };

      const rawBase64 = body?.imageBase64;
      if (!rawBase64 || typeof rawBase64 !== 'string') {
        res.status(400).json({ error: 'Missing imageBase64 payload.' });
        return;
      }

      const cleanedBase64 = rawBase64.includes(',') ? rawBase64.split(',')[1] : rawBase64;
      const mimeType = body.mimeType || 'image/jpeg';
      const userGender = body.gender === 'female' ? 'female' : 'male';

      const prompt = [
        `You are an expert menswear/womenswear garment & accessory vision classifier for a ${userGender} user's wardrobe.`,
        'Analyze the primary garment or accessory in this photo. Completely IGNORE the background (walls, floor, bedsheet, hanger, mannequin, studio backdrop).',
        '',
        'Carefully classify:',
        '1. subCategory (must be one of: formal_shirt, tshirt, polo, blouse, kurta, nehru_jacket, sherwani, saree_lehenga, blazer, dress, trousers, chinos, jeans, skirt, pyjama_dhoti, dress_shoes, loafers, heels, flats, sneakers, traditional_footwear, boots, belt, watch, socks):',
        '   - Collared button-down woven shirts -> formal_shirt (NOT tshirt!)',
        '   - Collared knitted 2-3 button short-sleeve shirts -> polo',
        '   - Collarless crew-neck or V-neck tees -> tshirt',
        '   - Tailored pleated or crease-front office pants -> trousers',
        '   - Casual cotton twill flat-front pants (khaki, olive, navy, beige) -> chinos',
        '   - Denim pants -> jeans',
        '   - Sleeveless mandarin-collar ethnic waistcoats -> nehru_jacket',
        '   - Sarees, lehengas, anarkali traditional drapes -> saree_lehenga',
        '2. colorName (pick the closest garment color name from: White, Off-White / Ivory, Sky Blue, Navy Blue, Dark Indigo, Classic Blue, Black, Charcoal Grey, Light Grey, Khaki Beige, Brown / Tan, Dark Brown, Olive Green, Emerald Green, Burgundy / Maroon, Mustard, Rust / Terracotta, Dusty Pink, Crimson Red, Purple / Plum) and accurate colorHex (#RRGGBB) of the garment itself (for patterned shirts like blue-and-white checks, identify the dominant visual color).',
        '3. pattern (must be exactly one of: solid, striped, checked, textured, graphic):',
        '   - checked: plaid, gingham, windowpane, tartan, tattersall, micro-checks, or any intersecting grid lines',
        '   - striped: vertical pinstripes, banker stripes, bengal stripes, or horizontal stripes',
        '   - textured: waffle, herringbone, linen slub, tweed, brocade, ribbed knit',
        '   - graphic: printed artwork, large logos, text prints',
        '   - solid: plain uniform fabric without stripes/checks/graphics',
        '4. formality (must be exactly one of: formal, smart_casual, casual):',
        '   - formal: crisp formal shirts, blazers, suits, tailored dress trousers, dress shoes/oxfords, sherwanis, formal watches/leather belts',
        '   - smart_casual: patterned/checked casual shirts, polos, chinos, loafers, unstructured blazers, kurthas/nehru jackets',
        '   - casual: crew-neck t-shirts, jeans, sneakers',
        '5. occasion (must be one of: business_formal, traditional, smart_casual, casual, party, date_night).',
        '6. fabric (choose closest or empty string: "Medium-Weight Cotton / Poplin", "Twill / Wool Blend", "Textured Linen / Tweed", "Chanderi / Raw Silk / Brocade", "Structured Knit / Heavy Denim", "Suede / Full-Grain Leather", or "").',
      ].join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: cleanedBase64,
              },
            },
            {
              text: prompt,
            },
          ],
        },
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              category: {
                type: Type.STRING,
                description: 'One of: top, bottom, footwear, accessory',
              },
              subCategory: {
                type: Type.STRING,
                description: 'Specific garment subcategory',
              },
              colorName: {
                type: Type.STRING,
                description: 'Human-readable garment color name',
              },
              colorHex: {
                type: Type.STRING,
                description: '6-digit hex color code (#RRGGBB) of the garment',
              },
              secondaryColorHex: {
                type: Type.STRING,
                description: 'Secondary color hex if striped/checked, otherwise empty string',
              },
              pattern: {
                type: Type.STRING,
                description: 'One of: solid, striped, checked, textured, graphic',
              },
              formality: {
                type: Type.STRING,
                description: 'One of: formal, smart_casual, casual',
              },
              occasion: {
                type: Type.STRING,
                description: 'One of: business_formal, traditional, casual, party, smart_casual, date_night',
              },
              fabric: {
                type: Type.STRING,
                description: 'Fabric type or empty string',
              },
              confidence: {
                type: Type.NUMBER,
                description: 'Confidence score between 0 and 1',
              },
              reason: {
                type: Type.STRING,
                description: 'Short description of visual cues observed (collar, checks/stripes, color, formality)',
              },
            },
            required: [
              'category',
              'subCategory',
              'colorName',
              'colorHex',
              'pattern',
              'formality',
              'occasion',
              'confidence',
              'reason',
            ],
          },
        },
      });

      const jsonStr = (response.text ?? '{}').trim();
      const parsed = JSON.parse(jsonStr) as Record<string, unknown>;

      const subCategory =
        typeof parsed.subCategory === 'string' && VALID_SUBCATEGORIES.has(parsed.subCategory)
          ? parsed.subCategory
          : 'formal_shirt';

      const category =
        typeof parsed.category === 'string' && VALID_CATEGORIES.has(parsed.category)
          ? parsed.category
          : inferCategoryFromSubCategory(subCategory);

      const pattern =
        typeof parsed.pattern === 'string' && VALID_PATTERNS.has(parsed.pattern)
          ? parsed.pattern
          : 'solid';

      const formality =
        typeof parsed.formality === 'string' && VALID_FORMALITY.has(parsed.formality)
          ? parsed.formality
          : 'smart_casual';

      const occasion =
        typeof parsed.occasion === 'string' && VALID_OCCASIONS.has(parsed.occasion)
          ? parsed.occasion
          : formality === 'formal'
          ? 'business_formal'
          : formality === 'casual'
          ? 'casual'
          : 'smart_casual';

      const colorHex =
        typeof parsed.colorHex === 'string' && /^#[0-9a-fA-F]{6}$/.test(parsed.colorHex)
          ? parsed.colorHex
          : '#1e3a8a';

      const colorName =
        typeof parsed.colorName === 'string' && parsed.colorName.trim().length > 0
          ? parsed.colorName.trim()
          : 'Classic Blue';

      const secondaryColorHex =
        typeof parsed.secondaryColorHex === 'string' && /^#[0-9a-fA-F]{6}$/.test(parsed.secondaryColorHex)
          ? parsed.secondaryColorHex
          : undefined;

      const confidence =
        typeof parsed.confidence === 'number' && parsed.confidence >= 0 && parsed.confidence <= 1
          ? Math.round(parsed.confidence * 100) / 100
          : 0.94;

      res.json({
        category,
        subCategory,
        colorName,
        colorHex,
        secondaryColorHex,
        pattern,
        formality,
        occasion,
        fabric: typeof parsed.fabric === 'string' ? parsed.fabric : '',
        confidence,
        reason: typeof parsed.reason === 'string' ? parsed.reason : '',
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Vision ML analysis failed';
      console.error('Error in /api/analyze-garment:', message);
      res.status(502).json({ error: message });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      plugins: [
        {
          name: 'disable-hmr-client-ws',
          enforce: 'post',
          transform(code, id) {
            const cleanId = id.split('?')[0].replace(/\\/g, '/');
            if (cleanId.endsWith('/vite/dist/client/client.mjs')) {
              return {
                code: code
                  .replace(
                    /let wsTransport = createWebSocketModuleRunnerTransport\(\{[\s\S]*?pingInterval: hmrTimeout\s*\}\);/,
                    'let wsTransport = { async connect() {}, async disconnect() {}, send() {} };',
                  )
                  .replace(
                    /createConnection:\s*\(\)\s*=>\s*new WebSocket\([^)]*\)/g,
                    'createConnection: () => ({ OPEN: 1, readyState: 1, addEventListener() {}, removeEventListener() {}, send() {}, close() {} })',
                  ),
                map: null,
              };
            }
            return null;
          },
        },
      ],
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
        watch: null,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sartorial server listening on http://0.0.0.0:${PORT} (${isProduction ? 'production' : 'development'})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Sartorial server:', err);
  process.exit(1);
});
