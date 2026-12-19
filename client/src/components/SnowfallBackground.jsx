import { useEffect, useRef, useState } from 'react';

const SNOW_ENABLED_KEY = 'careerforge_snow_enabled';
const SNOW_PALETTE_KEY = 'careerforge_snow_palette';

const PALETTES = {
  theme: {
    label: 'Glow',
    colors: ['#00E5FF', '#FF4D8D', '#FFC857', '#14B8A6'],
    baseAlpha: [0.35, 0.65],
  },
  pastel: {
    label: 'Pastel',
    colors: ['#A9D6F5', '#C8B8F4', '#BFE8D5', '#F4C6D7'],
    baseAlpha: [0.32, 0.58],
  },
  classic: {
    label: 'Classic',
    colors: ['rgba(148, 163, 184, 0.5)', '#FFFFFF'],
    baseAlpha: [0.38, 0.62],
  },
};

function readStoredEnabled() {
  try {
    const stored = localStorage.getItem(SNOW_ENABLED_KEY);
    if (stored === 'true') return true;
    if (stored === 'false') return false;
  } catch {
    // localStorage may be unavailable in privacy-restricted contexts.
  }
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function readStoredPalette() {
  try {
    const stored = localStorage.getItem(SNOW_PALETTE_KEY);
    if (stored && PALETTES[stored]) return stored;
  } catch {
    // Fall back to the theme palette.
  }
  return 'theme';
}

function rgbaFromColor(color, alpha) {
  if (color.startsWith('#')) {
    const hex = color.slice(1);
    const value = hex.length === 3
      ? hex.split('').map((part) => part + part).join('')
      : hex;
    const red = parseInt(value.slice(0, 2), 16);
    const green = parseInt(value.slice(2, 4), 16);
    const blue = parseInt(value.slice(4, 6), 16);
    return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
  }
  if (color.startsWith('rgba(')) {
    const values = color.slice(5, -1).split(',').map((part) => part.trim());
    return `rgba(${values[0]}, ${values[1]}, ${values[2]}, ${alpha})`;
  }
  return `rgba(255, 255, 255, ${alpha})`;
}

function createGlowSprite(color) {
  const canvas = document.createElement('canvas');
  canvas.width = 48;
  canvas.height = 48;
  const context = canvas.getContext('2d');
  if (!context) return canvas;

  const gradient = context.createRadialGradient(24, 24, 1, 24, 24, 24);
  gradient.addColorStop(0, rgbaFromColor(color, 0.72));
  gradient.addColorStop(0.18, rgbaFromColor(color, 0.28));
  gradient.addColorStop(0.5, rgbaFromColor(color, 0.10));
  gradient.addColorStop(1, rgbaFromColor(color, 0));
  context.fillStyle = gradient;
  context.fillRect(0, 0, 48, 48);
  return canvas;
}

export default function SnowfallBackground() {
  const canvasRef = useRef(null);
  const frameRef = useRef(null);
  const particlesRef = useRef([]);
  const spritesRef = useRef([]);
  const [snowEnabled, setSnowEnabled] = useState(readStoredEnabled);
  const [snowPalette, setSnowPalette] = useState(readStoredPalette);

  useEffect(() => {
    const syncEnabled = () => setSnowEnabled(readStoredEnabled());
    const syncPalette = () => setSnowPalette(readStoredPalette());
    window.addEventListener('storage', syncEnabled);
    window.addEventListener('storage', syncPalette);
    window.addEventListener('careerforge-snow-change', syncEnabled);
    window.addEventListener('careerforge-snow-palette-change', syncPalette);
    return () => {
      window.removeEventListener('storage', syncEnabled);
      window.removeEventListener('storage', syncPalette);
      window.removeEventListener('careerforge-snow-change', syncEnabled);
      window.removeEventListener('careerforge-snow-palette-change', syncPalette);
    };
  }, []);

  useEffect(() => {
    if (!snowEnabled) {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
      particlesRef.current = [];
      if (canvasRef.current) {
        const context = canvasRef.current.getContext('2d');
        context?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      }
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    const palette = PALETTES[snowPalette];
    spritesRef.current = palette.colors.map(createGlowSprite);

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarseQuery = window.matchMedia('(pointer: coarse)');
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = 1;

    const buildParticles = () => {
      const hardwareConcurrency = navigator.hardwareConcurrency || 4;
      const mobile = width < 768 || coarseQuery.matches;
      dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);

      let count;
      if (mobile) {
        count = hardwareConcurrency <= 4 ? 18 : 28;
      } else {
        count = hardwareConcurrency <= 4 ? 38 : 58;
      }
      if (motionQuery.matches) count = Math.max(10, Math.floor(count * 0.55));
      count = Math.min(count, width * height > 1600000 ? 72 : 64);

      particlesRef.current = Array.from({ length: count }, (_, index) => {
        const colorIndex = index % palette.colors.length;
        const minAlpha = palette.baseAlpha[0];
        const maxAlpha = palette.baseAlpha[1];
        const baseAlpha = minAlpha + Math.random() * (maxAlpha - minAlpha);
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          radius: 1.25 + Math.random() * 2.15,
          speedY: 0.035 + Math.random() * 0.055,
          drift: (Math.random() - 0.5) * 0.035,
          phase: Math.random() * Math.PI * 2,
          pulseSpeed: (0.00045 + Math.random() * 0.00045),
          rotation: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.00035,
          baseAlpha,
          colorIndex,
        };
      });
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, width < 768 || coarseQuery.matches ? 1.5 : 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildParticles();
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(document.documentElement);
    window.addEventListener('resize', resize);

    let previousTime = performance.now();
    const draw = (time) => {
      if (document.visibilityState === 'hidden') {
        frameRef.current = null;
        return;
      }

      const elapsed = Math.min(32, time - previousTime);
      previousTime = time;
      context.clearRect(0, 0, width, height);

      particlesRef.current.forEach((particle) => {
        particle.y += particle.speedY * elapsed * (motionQuery.matches ? 0.35 : 1);
        particle.x += (
          particle.drift
          + Math.sin(particle.phase + time * 0.00055) * 0.018
          + Math.sin(particle.phase * 1.7 + time * 0.00019) * 0.012
        ) * elapsed;
        particle.rotation += particle.spin * elapsed;
        if (particle.y > height + 8) {
          particle.y = -8;
          particle.x = Math.random() * width;
        }
        if (particle.x > width + 8) particle.x = -8;
        if (particle.x < -8) particle.x = width + 8;

        const pulse = motionQuery.matches
          ? 1
          : 1 + 0.18 * Math.sin(time * particle.pulseSpeed + particle.phase);
        const alpha = Math.max(0.12, Math.min(0.68, particle.baseAlpha * pulse));
        const sprite = spritesRef.current[particle.colorIndex];

        if (sprite) {
          const spriteSize = particle.radius * 7.5;
          context.globalAlpha = alpha * 0.72;
          context.drawImage(
            sprite,
            particle.x - spriteSize / 2,
            particle.y - spriteSize / 2,
            spriteSize,
            spriteSize,
          );
        }

        context.globalAlpha = alpha;
        context.fillStyle = palette.colors[particle.colorIndex];
        context.beginPath();
        context.arc(particle.x, particle.y, particle.radius * 0.62, 0, Math.PI * 2);
        context.fill();

        if (particle.radius > 2.25) {
          context.save();
          context.translate(particle.x, particle.y);
          context.rotate(particle.rotation);
          context.globalAlpha = alpha * 0.72;
          context.strokeStyle = palette.colors[particle.colorIndex];
          context.lineWidth = 0.55;
          for (let arm = 0; arm < 6; arm += 1) {
            context.rotate(Math.PI / 3);
            context.beginPath();
            context.moveTo(0, 0);
            context.lineTo(particle.radius * 1.05, 0);
            context.stroke();
          }
          context.restore();
        }
      });
      context.globalAlpha = 1;

      frameRef.current = requestAnimationFrame(draw);
    };

    const startLoop = () => {
      if (frameRef.current === null && document.visibilityState !== 'hidden') {
        previousTime = performance.now();
        frameRef.current = requestAnimationFrame(draw);
      }
    };
    const stopLoop = () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
      if (document.visibilityState === 'hidden') context.clearRect(0, 0, width, height);
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') stopLoop();
      else startLoop();
    };

    document.addEventListener('visibilitychange', handleVisibility);
    if (document.visibilityState !== 'hidden') startLoop();

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('resize', resize);
      resizeObserver.disconnect();
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
      context.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [snowEnabled, snowPalette]);

  return (
    snowEnabled ? (
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1]"
      />
    ) : null
  );
}
