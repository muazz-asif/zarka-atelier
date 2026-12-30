import React, { useEffect, useRef, useState } from 'react';
import { Flame } from 'lucide-react';

interface PaperBurnDividerProps {
  topColor?: string;
  bottomColor?: string;
  label?: string;
  onIgnite?: () => void;
}

/**
 * Scroll- and interaction-responsive organic burnt-paper section transition
 * linking the dark 3D Atelier hero into the ivory catalog gallery below.
 */
export const PaperBurnDivider: React.FC<PaperBurnDividerProps> = ({
  topColor = '#111110',
  bottomColor = '#F6F5F1',
  label,
  onIgnite,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sparkCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [emberIntensity, setEmberIntensity] = useState(0.55);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const handleScroll = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const centerDist = Math.abs(rect.top + rect.height / 2 - vh * 0.55);
      const normalized = Math.max(0.25, Math.min(1, 1 - centerDist / (vh * 0.75)));
      setEmberIntensity(normalized);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = sparkCanvasRef.current;
    if (prefersReduced || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const resize = () => {
      const w = canvas.clientWidth || 1000;
      const h = canvas.clientHeight || 90;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };
    resize();

    const sparks = Array.from({ length: 24 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.9,
      vy: 0.14 + Math.random() * 0.25,
      vx: (Math.random() - 0.5) * 0.04,
      r: 1 + Math.random() * 2.2,
      phase: Math.random() * Math.PI * 2,
    }));

    let rafId = 0;
    let last = performance.now();
    const render = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      for (const s of sparks) {
        s.y -= s.vy * dt;
        s.x += s.vx * dt;
        if (s.y < -0.1) {
          s.y = 0.88 + Math.random() * 0.15;
          s.x = Math.random();
        }
        const flicker = 0.5 + 0.5 * Math.sin(now * 0.008 + s.phase);
        const alpha = Math.max(0, Math.min(1, (1 - Math.abs(s.y - 0.45) * 1.8) * flicker));
        ctx.fillStyle = `rgba(255, ${145 + Math.round(flicker * 80)}, 50, ${alpha * 0.72})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);

    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full select-none overflow-hidden"
      style={{ backgroundColor: bottomColor, height: '92px' }}
    >
      {/* Top obsidian burnt sheet carved with organic ragged SVG tear */}
      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="emberEdgeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#9E2D0A" />
            <stop offset="22%" stopColor="#F07A1C" />
            <stop offset="48%" stopColor="#FFE58F" />
            <stop offset="74%" stopColor="#E85A14" />
            <stop offset="100%" stopColor="#8F2809" />
          </linearGradient>
          <filter id="emberGlow" x="-5%" y="-40%" width="110%" height="180%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Scorched sepia backing edge */}
        <path
          d="M0,0 L1440,0 L1440,56 C1390,68 1345,42 1280,62 C1215,82 1170,48 1110,64 C1045,82 990,38 925,58 C865,76 815,44 745,68 C680,90 620,42 555,60 C490,78 430,36 365,58 C305,78 245,46 185,68 C125,90 60,44 0,66 Z"
          fill="#2B1D14"
          transform="translate(0, 7)"
        />

        {/* Glowing ember combustion seam */}
        <path
          d="M0,62 C60,40 125,86 185,64 C245,42 305,74 365,54 C430,32 490,74 555,56 C620,38 680,86 745,64 C815,40 865,72 925,54 C990,34 1045,78 1110,60 C1170,44 1215,78 1280,58 C1345,38 1390,64 1440,52"
          fill="none"
          stroke="url(#emberEdgeGrad)"
          strokeWidth="4.5"
          filter="url(#emberGlow)"
          style={{ opacity: emberIntensity }}
        />

        {/* Main dark obsidian top layer */}
        <path
          d="M0,0 L1440,0 L1440,50 C1390,62 1345,36 1280,56 C1215,76 1170,42 1110,58 C1045,76 990,32 925,52 C865,70 815,38 745,62 C680,84 620,36 555,54 C490,72 430,30 365,52 C305,72 245,40 185,62 C125,84 60,38 0,60 Z"
          fill={topColor}
        />
      </svg>

      {/* Rising spark dust particles */}
      <canvas
        ref={sparkCanvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      />

      {label && onIgnite && (
        <div className="relative z-10 flex h-full items-center justify-center pt-5">
          <button
            type="button"
            onClick={onIgnite}
            className="inline-flex items-center gap-1.5 rounded border border-[#2B1D14]/25 bg-[#F6F5F1] px-3 py-1 text-xs font-medium text-[#1A1918] transition-colors hover:bg-[#1A1918] hover:text-[#F6F5F1] whitespace-nowrap"
          >
            <Flame className="h-3.5 w-3.5 text-[#D96518]" />
            <span>{label}</span>
          </button>
        </div>
      )}
    </div>
  );
};
