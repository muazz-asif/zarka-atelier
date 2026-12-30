import React, { useEffect, useRef, useState } from 'react';

interface PaperBurnRevealProps {
  active: boolean;
  onComplete: () => void;
}

const VERT_SRC = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

const FRAG_SRC = `
  precision highp float;
  varying vec2 v_uv;
  uniform float u_progress;
  uniform float u_time;
  uniform vec2 u_res;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    float aspect = u_res.x / max(u_res.y, 1.0);
    vec2 centered = (v_uv - 0.5) * vec2(aspect, 1.0);
    float dist = length(centered) * 0.72;

    // Multi-octave organic burn tear noise
    float n1 = fbm(v_uv * vec2(4.5 * aspect, 4.5) + vec2(1.2, 0.7));
    float n2 = fbm(v_uv * vec2(14.0 * aspect, 14.0) - vec2(u_time * 0.04, 0.0));
    float burnField = dist + (n1 - 0.45) * 0.52 + (n2 - 0.5) * 0.14;

    // Expand burn threshold beyond screen corners
    float threshold = u_progress * 1.48 - 0.14;
    float diff = burnField - threshold;

    // Discard already-burned interior to reveal the website underneath
    if (diff < 0.0) {
      discard;
    }

    // Aged cotton-rag parchment base color
    float grain = noise(v_uv * vec2(u_res.x * 0.35, u_res.y * 0.35));
    float fiber = noise(vec2(v_uv.x * 160.0, v_uv.y * 16.0));
    vec3 paperLight = vec3(0.945, 0.922, 0.875);
    vec3 paperShade = vec3(0.855, 0.815, 0.745);
    float vignette = smoothstep(0.15, 0.95, length(v_uv - 0.5) * 1.35);
    vec3 col = mix(paperLight, paperShade, vignette * 0.65 + n1 * 0.25);
    col += (grain - 0.5) * 0.032 + (fiber - 0.5) * 0.015;

    // Scorched sepia heat halo approaching the flame
    float scorch = 1.0 - smoothstep(0.02, 0.19, diff);
    col = mix(col, vec3(0.36, 0.24, 0.15), scorch * 0.68);

    // Carbonized dark ash rim
    float charBand = 1.0 - smoothstep(0.008, 0.055, diff);
    col = mix(col, vec3(0.09, 0.065, 0.05), charBand * 0.95);

    // Glowing molten ember + incandescent flame edge
    float flicker = 0.86 + 0.14 * sin(u_time * 18.0 + n2 * 12.0);
    float emberOuter = 1.0 - smoothstep(0.0, 0.038, diff);
    float emberCore = 1.0 - smoothstep(0.0, 0.014, diff);

    vec3 glowColor = mix(vec3(0.92, 0.27, 0.04), vec3(1.0, 0.62, 0.12), emberOuter);
    glowColor = mix(glowColor, vec3(1.0, 0.95, 0.68), emberCore * 0.9);
    col = mix(col, glowColor * (1.15 * flicker), max(emberOuter * 0.92, emberCore));

    float edgeAlpha = smoothstep(0.0, 0.005, diff);
    gl_FragColor = vec4(col, edgeAlpha);
  }
`;

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  isSmoke: boolean;
}

export const PaperBurnReveal: React.FC<PaperBurnRevealProps> = ({ active, onComplete }) => {
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const particleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [visible, setVisible] = useState(active);
  const [reducedFade, setReducedFade] = useState(false);

  useEffect(() => {
    if (!active) {
      setVisible(false);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    setVisible(true);

    if (prefersReduced) {
      setReducedFade(true);
      const t = window.setTimeout(() => {
        setReducedFade(false);
        setVisible(false);
        onComplete();
      }, 360);
      return () => clearTimeout(t);
    }

    const glCanvas = glCanvasRef.current;
    const pCanvas = particleCanvasRef.current;
    if (!glCanvas || !pCanvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = window.innerWidth;
    const h = window.innerHeight;
    glCanvas.width = Math.round(w * dpr);
    glCanvas.height = Math.round(h * dpr);
    pCanvas.width = Math.round(w * dpr);
    pCanvas.height = Math.round(h * dpr);

    const pCtx = pCanvas.getContext('2d');
    const gl = glCanvas.getContext('webgl', { alpha: true, premultipliedAlpha: false });

    let frameId = 0;
    let cancelled = false;
    const startTime = performance.now();
    const duration = 2200; // Cinematic but snappy 2.2s reveal
    const particles: SparkParticle[] = [];

    const compileShader = (type: number, src: string) => {
      if (!gl) return null;
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    let program: WebGLProgram | null = null;
    let uProgress: WebGLUniformLocation | null = null;
    let uTime: WebGLUniformLocation | null = null;
    let uRes: WebGLUniformLocation | null = null;

    if (gl) {
      const vs = compileShader(gl.VERTEX_SHADER, VERT_SRC);
      const fs = compileShader(gl.FRAGMENT_SHADER, FRAG_SRC);
      if (vs && fs) {
        program = gl.createProgram();
        if (program) {
          gl.attachShader(program, vs);
          gl.attachShader(program, fs);
          gl.linkProgram(program);
          gl.useProgram(program);

          const buffer = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
          gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
            gl.STATIC_DRAW
          );
          const posLoc = gl.getAttribLocation(program, 'a_pos');
          gl.enableVertexAttribArray(posLoc);
          gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

          uProgress = gl.getUniformLocation(program, 'u_progress');
          uTime = gl.getUniformLocation(program, 'u_time');
          uRes = gl.getUniformLocation(program, 'u_res');
          gl.viewport(0, 0, glCanvas.width, glCanvas.height);
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        }
      }
    }

    const spawnRingParticles = (progress: number) => {
      const cx = w * 0.5;
      const cy = h * 0.5;
      const radius = progress * Math.hypot(w, h) * 0.56;
      const count = progress < 0.85 ? 4 : 1;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const jitter = (Math.random() - 0.5) * 70;
        const px = cx + Math.cos(angle) * (radius + jitter);
        const py = cy + Math.sin(angle) * (radius + jitter);
        if (px < -20 || px > w + 20 || py < -20 || py > h + 20) continue;
        const isSmoke = Math.random() < 0.38;
        particles.push({
          x: px,
          y: py,
          vx: (Math.random() - 0.5) * (isSmoke ? 24 : 58),
          vy: -(25 + Math.random() * (isSmoke ? 45 : 95)),
          size: isSmoke ? 12 + Math.random() * 22 : 1.5 + Math.random() * 3.5,
          life: 0,
          maxLife: isSmoke ? 1.1 + Math.random() * 0.6 : 0.45 + Math.random() * 0.55,
          isSmoke,
        });
      }
    };

    let lastFrame = startTime;

    const tick = (now: number) => {
      if (cancelled) return;
      const elapsed = now - startTime;
      const dt = Math.min((now - lastFrame) / 1000, 0.05);
      lastFrame = now;
      const t = Math.min(elapsed / duration, 1);
      // Smooth ease-in-out combustion curve
      const progress = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

      if (gl && program) {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(uProgress, progress);
        gl.uniform1f(uTime, elapsed * 0.001);
        gl.uniform2f(uRes, glCanvas.width, glCanvas.height);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }

      if (pCtx) {
        pCtx.save();
        pCtx.scale(dpr, dpr);
        pCtx.clearRect(0, 0, w, h);

        if (t < 0.92) spawnRingParticles(progress);

        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.life += dt;
          if (p.life >= p.maxLife) {
            particles.splice(i, 1);
            continue;
          }
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vx += (Math.random() - 0.5) * 40 * dt;
          const alpha = 1 - p.life / p.maxLife;

          if (p.isSmoke) {
            const g = pCtx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.size);
            g.addColorStop(0, `rgba(42, 34, 28, ${alpha * 0.22})`);
            g.addColorStop(1, 'rgba(42, 34, 28, 0)');
            pCtx.fillStyle = g;
            pCtx.beginPath();
            pCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            pCtx.fill();
          } else {
            pCtx.fillStyle =
              alpha > 0.55
                ? `rgba(255, 232, 140, ${alpha})`
                : `rgba(240, 108, 22, ${alpha * 0.9})`;
            pCtx.beginPath();
            pCtx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
            pCtx.fill();
          }
        }
        pCtx.restore();
      }

      if (t < 1 || particles.length > 0) {
        frameId = requestAnimationFrame(tick);
      } else {
        setVisible(false);
        onComplete();
      }
    };

    frameId = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(frameId);
      if (gl && program) {
        gl.deleteProgram(program);
      }
    };
  }, [active, onComplete]);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-50 pointer-events-none transition-opacity duration-300 ${
        reducedFade ? 'opacity-0' : 'opacity-100'
      }`}
      aria-hidden="true"
    >
      <canvas ref={glCanvasRef} className="absolute inset-0 h-full w-full" />
      <canvas ref={particleCanvasRef} className="absolute inset-0 h-full w-full" />
      <button
        type="button"
        onClick={() => {
          setVisible(false);
          onComplete();
        }}
        className="pointer-events-auto absolute right-6 bottom-6 rounded border border-[#1A1918]/30 bg-[#F6F5F1]/90 px-3.5 py-1.5 text-xs font-medium text-[#1A1918] transition-colors hover:bg-[#1A1918] hover:text-[#F6F5F1]"
      >
        Skip Reveal
      </button>
    </div>
  );
};
