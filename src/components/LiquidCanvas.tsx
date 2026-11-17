import React, { useEffect, useRef } from 'react';
import { ColorPalette } from '../services/colorExtractor';

interface LiquidCanvasProps {
  palette: ColorPalette;
  intensity?: number;
  theme?: 'light' | 'dark';
}

interface RGB {
  r: number;
  g: number;
  b: number;
}

function parseToRgb(str: string): RGB {
  if (!str) return { r: 250, g: 35, b: 59 };
  if (str.startsWith('#')) {
    let c = str.replace('#', '');
    if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
    const n = parseInt(c, 16);
    if (!isNaN(n)) {
      return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
    }
  }
  const match = str.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (match) {
    return { r: parseInt(match[1]), g: parseInt(match[2]), b: parseInt(match[3]) };
  }
  return { r: 250, g: 35, b: 59 };
}

function lerpColor(curr: RGB, target: RGB, factor = 0.04): void {
  curr.r += (target.r - curr.r) * factor;
  curr.g += (target.g - curr.g) * factor;
  curr.b += (target.b - curr.b) * factor;
}

export const LiquidCanvas: React.FC<LiquidCanvasProps> = React.memo(({
  palette,
  intensity = 1.0,
  theme = 'dark',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Store mutable refs so animation loop runs smoothly without restarting
  const paletteRef = useRef<ColorPalette>(palette);
  const intensityRef = useRef<number>(intensity);
  const themeRef = useRef<'light' | 'dark'>(theme);

  useEffect(() => {
    paletteRef.current = palette;
  }, [palette]);

  useEffect(() => {
    intensityRef.current = intensity;
  }, [intensity]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Initial smooth RGB state
    const isInitialLight = themeRef.current === 'light';
    const initPalette = paletteRef.current;
    const currentBg = parseToRgb(isInitialLight ? (initPalette.lightBackground || '#F4F5F8') : (initPalette.background || '#0D0D11'));
    const currentPrimary = parseToRgb(initPalette.primary);
    const currentSecondary = parseToRgb(initPalette.secondary);
    const currentAccent = parseToRgb(initPalette.accent);

    // Keep particles in memory across renders so there is never a jump
    const nodes = [
      { x: width * 0.25, y: height * 0.3, vx: 0.3, vy: 0.2, r: 380, colorIndex: 0 },
      { x: width * 0.75, y: height * 0.4, vx: -0.25, vy: 0.35, r: 420, colorIndex: 1 },
      { x: width * 0.5, y: height * 0.75, vx: 0.2, vy: -0.3, r: 460, colorIndex: 2 },
      { x: width * 0.15, y: height * 0.8, vx: -0.15, vy: -0.2, r: 340, colorIndex: 0 },
      { x: width * 0.85, y: height * 0.2, vx: 0.2, vy: 0.25, r: 360, colorIndex: 1 },
    ];

    const handleResize = () => {
      if (!canvas) return;
      if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
      }
    };

    window.addEventListener('resize', handleResize);

    let t = 0;

    const render = () => {
      t += 0.005;

      const p = paletteRef.current;
      const curIntensity = intensityRef.current;
      const isLight = themeRef.current === 'light';

      // Target colors
      const targetBg = parseToRgb(isLight ? (p.lightBackground || '#F4F5F8') : (p.background || '#0D0D11'));
      const targetPrimary = parseToRgb(p.primary);
      const targetSecondary = parseToRgb(p.secondary);
      const targetAccent = parseToRgb(p.accent);

      // Smoothly interpolate current towards target
      lerpColor(currentBg, targetBg, 0.05);
      lerpColor(currentPrimary, targetPrimary, 0.05);
      lerpColor(currentSecondary, targetSecondary, 0.05);
      lerpColor(currentAccent, targetAccent, 0.05);

      // Fill interpolated base background
      ctx.fillStyle = `rgb(${Math.round(currentBg.r)}, ${Math.round(currentBg.g)}, ${Math.round(currentBg.b)})`;
      ctx.fillRect(0, 0, width, height);

      // Render floating fluid metaball gradients
      nodes.forEach((node, i) => {
        node.x += node.vx * curIntensity + Math.sin(t + i) * 0.4;
        node.y += node.vy * curIntensity + Math.cos(t * 0.8 + i) * 0.4;

        if (node.x < -150) node.x = width + 150;
        if (node.x > width + 150) node.x = -150;
        if (node.y < -150) node.y = height + 150;
        if (node.y > height + 150) node.y = -150;

        const pulse = Math.sin(t * 2 + i) * 30;
        const currentR = Math.max(120, node.r + pulse);

        const grad = ctx.createRadialGradient(
          node.x,
          node.y,
          currentR * 0.05,
          node.x,
          node.y,
          currentR
        );

        const nodeColor =
          node.colorIndex === 0
            ? currentPrimary
            : node.colorIndex === 1
            ? currentSecondary
            : currentAccent;

        const nr = Math.round(nodeColor.r);
        const ng = Math.round(nodeColor.g);
        const nb = Math.round(nodeColor.b);

        const alpha1 = isLight ? 0.38 : 0.55;
        const alpha2 = isLight ? 0.16 : 0.25;

        grad.addColorStop(0, `rgba(${nr}, ${ng}, ${nb}, ${alpha1})`);
        grad.addColorStop(0.5, `rgba(${nr}, ${ng}, ${nb}, ${alpha2})`);
        grad.addColorStop(1, isLight ? 'rgba(255, 255, 255, 0)' : 'rgba(0, 0, 0, 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(node.x, node.y, currentR, 0, Math.PI * 2);
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []); // Run on mount only to prevent canvas blinking and resets

  return (
    <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
      <canvas
        ref={canvasRef}
        className="w-full h-full filter blur-[40px] opacity-90 scale-105 transform-gpu"
      />
      {/* Liquid glass light highlights & ambient grain */}
      <div className="absolute inset-0 bg-radial-gradient from-white/[0.05] dark:from-white/[0.03] to-transparent pointer-events-none" />
      <div className="absolute inset-0 bg-white/35 dark:bg-[#0D0D11]/30 backdrop-blur-[16px] pointer-events-none transition-colors duration-500" />
    </div>
  );
});
