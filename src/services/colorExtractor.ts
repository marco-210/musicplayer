export interface ColorPalette {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  lightBackground: string;
}

const DEFAULT_PALETTE: ColorPalette = {
  primary: '#FA233B',
  secondary: '#8E2DE2',
  accent: '#4A00E0',
  background: '#0B0914',
  lightBackground: '#F4F5F8',
};

// Preset dynamic palettes for tracks without images or during initial load
export const PRESET_PALETTES: Record<string, ColorPalette> = {
  red: {
    primary: '#FA233B',
    secondary: '#FF6B6B',
    accent: '#845EC2',
    background: '#190A10',
    lightBackground: '#FFF0F3',
  },
  blue: {
    primary: '#007AFF',
    secondary: '#5856D6',
    accent: '#30D158',
    background: '#070D1E',
    lightBackground: '#F0F5FF',
  },
  purple: {
    primary: '#AF52DE',
    secondary: '#5856D6',
    accent: '#FF2D55',
    background: '#120A1F',
    lightBackground: '#F7F0FC',
  },
  green: {
    primary: '#30D158',
    secondary: '#34C759',
    accent: '#00C7BE',
    background: '#06160E',
    lightBackground: '#F0FBF4',
  },
  sunset: {
    primary: '#FF9500',
    secondary: '#FF2D55',
    accent: '#AF52DE',
    background: '#1E0E0A',
    lightBackground: '#FFF5F0',
  },
};

// Cache extracted palettes to prevent duplicate image loading & UI re-renders
const paletteCache = new Map<string, ColorPalette>();

export async function extractPaletteFromImage(imageUrl?: string): Promise<ColorPalette> {
  if (!imageUrl) return DEFAULT_PALETTE;

  if (paletteCache.has(imageUrl)) {
    return paletteCache.get(imageUrl)!;
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.src = imageUrl;

    const timeout = setTimeout(() => {
      resolve(DEFAULT_PALETTE);
    }, 2500);

    img.onload = () => {
      clearTimeout(timeout);
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(DEFAULT_PALETTE);
          return;
        }

        const size = 32;
        canvas.width = size;
        canvas.height = size;
        ctx.drawImage(img, 0, 0, size, size);

        const imgData = ctx.getImageData(0, 0, size, size).data;
        const colorBuckets: Array<{ r: number; g: number; b: number; count: number }> = [];

        for (let i = 0; i < imgData.length; i += 16) {
          const r = imgData[i];
          const g = imgData[i + 1];
          const b = imgData[i + 2];
          const a = imgData[i + 3];

          if (a < 128) continue;
          // Filter out pure black / pure white
          const brightness = (r + g + b) / 3;
          if (brightness < 20 || brightness > 245) continue;

          colorBuckets.push({ r, g, b, count: 1 });
        }

        if (colorBuckets.length < 3) {
          resolve(DEFAULT_PALETTE);
          return;
        }

        // Sort by saturation and brightness
        colorBuckets.sort((c1, c2) => {
          const sat1 = Math.max(c1.r, c1.g, c1.b) - Math.min(c1.r, c1.g, c1.b);
          const sat2 = Math.max(c2.r, c2.g, c2.b) - Math.min(c2.r, c2.g, c2.b);
          return sat2 - sat1;
        });

        const p = colorBuckets[0];
        const s = colorBuckets[Math.floor(colorBuckets.length * 0.3)] || p;
        const a = colorBuckets[Math.floor(colorBuckets.length * 0.6)] || s;

        const toRgb = (c: { r: number; g: number; b: number }) => `rgb(${c.r}, ${c.g}, ${c.b})`;
        const toDarkBg = (c: { r: number; g: number; b: number }) =>
          `rgb(${Math.floor(c.r * 0.15)}, ${Math.floor(c.g * 0.15)}, ${Math.floor(c.b * 0.18)})`;
        const toLightBg = (c: { r: number; g: number; b: number }) =>
          `rgb(${Math.min(255, 242 + Math.floor(c.r * 0.05))}, ${Math.min(255, 242 + Math.floor(c.g * 0.05))}, ${Math.min(255, 245 + Math.floor(c.b * 0.04))})`;

        const result: ColorPalette = {
          primary: toRgb(p),
          secondary: toRgb(s),
          accent: toRgb(a),
          background: toDarkBg(p),
          lightBackground: toLightBg(p),
        };

        paletteCache.set(imageUrl, result);
        resolve(result);
      } catch {
        resolve(DEFAULT_PALETTE);
      }
    };

    img.onerror = () => {
      clearTimeout(timeout);
      resolve(DEFAULT_PALETTE);
    };
  });
}
