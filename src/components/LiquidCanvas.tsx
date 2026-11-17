import React, { useEffect, useRef } from 'react';
import { ColorPalette } from '../services/colorExtractor';

interface LiquidCanvasProps {
  palette: ColorPalette;
  intensity?: number;
}

export const LiquidCanvas: React.FC<LiquidCanvasProps> = ({ palette, intensity = 1.0 }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    // Particle nodes for fluid motion
    const nodes = [
      { x: width * 0.25, y: height * 0.3, vx: 0.3, vy: 0.2, r: 380, color: palette.primary },
      { x: width * 0.75, y: height * 0.4, vx: -0.25, vy: 0.35, r: 420, color: palette.secondary },
      { x: width * 0.5, y: height * 0.75, vx: 0.2, vy: -0.3, r: 460, color: palette.accent },
      { x: width * 0.15, y: height * 0.8, vx: -0.15, vy: -0.2, r: 340, color: palette.primary },
      { x: width * 0.85, y: height * 0.2, vx: 0.2, vy: 0.25, r: 360, color: palette.secondary },
    ];

    let t = 0;

    const render = () => {
      t += 0.005;

      // Fill base background
      ctx.fillStyle = palette.background || '#0D0D11';
      ctx.fillRect(0, 0, width, height);

      // Render floating fluid metaball gradients
      nodes.forEach((node, i) => {
        node.x += node.vx * intensity + Math.sin(t + i) * 0.4;
        node.y += node.vy * intensity + Math.cos(t * 0.8 + i) * 0.4;

        if (node.x < -100) node.x = width + 100;
        if (node.x > width + 100) node.x = -100;
        if (node.y < -100) node.y = height + 100;
        if (node.y > height + 100) node.y = -100;

        const pulse = Math.sin(t * 2 + i) * 30;
        const currentR = Math.max(100, node.r + pulse);

        const grad = ctx.createRadialGradient(
          node.x,
          node.y,
          currentR * 0.05,
          node.x,
          node.y,
          currentR
        );

        const color = i % 2 === 0 ? palette.primary : i % 3 === 0 ? palette.accent : palette.secondary;
        grad.addColorStop(0, color.replace('rgb', 'rgba').replace(')', ', 0.55)'));
        grad.addColorStop(0.5, color.replace('rgb', 'rgba').replace(')', ', 0.25)'));
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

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
  }, [palette, intensity]);

  return (
    <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
      <canvas
        ref={canvasRef}
        className="w-full h-full filter blur-[80px] opacity-85 scale-110 transform-gpu transition-all duration-1000 ease-in-out"
      />
      {/* Liquid glass light highlights & ambient grain */}
      <div className="absolute inset-0 bg-radial-gradient from-white/[0.03] to-transparent pointer-events-none" />
      <div className="absolute inset-0 bg-[#0D0D11]/30 backdrop-blur-[40px] pointer-events-none" />
    </div>
  );
};
