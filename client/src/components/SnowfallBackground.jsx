import { useEffect, useRef } from 'react';

const MOBILE_BREAKPOINT = 640;

const SNOW_PALETTES = {
  theme: ['#00E5FF', '#FF4D8D', '#FFC857', '#14B8A6'],
  pastel: ['#B8E3F2', '#C9C1F4', '#C4EBD8'],
  classic: ['#94A3B8', '#FFFFFF']
};

const toRgba = (hex, opacity) => {
  const normalized = hex.replace('#', '');
  if (normalized.length !== 6) return hex;
  const red = parseInt(normalized.slice(0, 2), 16);
  const green = parseInt(normalized.slice(2, 4), 16);
  const blue = parseInt(normalized.slice(4, 6), 16);
  return `rgba(${red}, ${green}, ${blue}, ${opacity})`;
};

export default function SnowfallBackground({ mode = 'snow', enabled = true, snowPalette = 'theme' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!enabled || mode === 'off') return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const context = canvas.getContext('2d');
    if (!context) return undefined;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let width = window.innerWidth;
    let height = window.innerHeight;
    let particles = [];
    let animationFrame = 0;
    let lastTime = 0;
    let sprites = {};
    const cursor = { x: -1000, y: -1000, active: false };

    const createSprites = () => {
      sprites = {};
      const colors = SNOW_PALETTES[snowPalette] || SNOW_PALETTES.theme;
      colors.forEach((color) => {
        const sprite = document.createElement('canvas');
        sprite.width = 40;
        sprite.height = 40;
        const spriteContext = sprite.getContext('2d');
        if (!spriteContext) return;
        const gradient = spriteContext.createRadialGradient(20, 20, 0, 20, 20, 20);
        gradient.addColorStop(0, toRgba(color, 1));
        gradient.addColorStop(0.18, toRgba(color, 0.96));
        gradient.addColorStop(0.48, toRgba(color, 0.38));
        gradient.addColorStop(1, toRgba(color, 0));
        spriteContext.fillStyle = gradient;
        spriteContext.fillRect(0, 0, 40, 40);
        sprites[color] = sprite;
      });
    };

    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    const hardwareConcurrency = navigator.hardwareConcurrency || 4;

    const particleCount = () => {
      if (width < MOBILE_BREAKPOINT) {
        return isCoarsePointer || hardwareConcurrency <= 4 ? 14 : 20;
      }
      if (width < 1024) return hardwareConcurrency <= 4 ? 28 : 36;
      return hardwareConcurrency <= 4 ? 38 : 48;
    };

    const randomParticle = (startAnywhere = true) => {
      if (mode === 'rain') {
        return {
          x: Math.random() * width,
          y: startAnywhere ? Math.random() * height : -30,
          speed: 420 + Math.random() * 260,
          drift: -18 + Math.random() * 36,
          length: 8 + Math.random() * 12,
          opacity: 0.25 + Math.random() * 0.25,
          width: 0.6 + Math.random() * 0.7
        };
      }

      return {
        x: Math.random() * width,
        y: startAnywhere ? Math.random() * height : -20,
        speed: 18 + Math.random() * 28,
        drift: -8 + Math.random() * 16,
        radius: 1.2 + Math.random() * 2.8,
        baseAlpha: snowPalette === 'theme'
          ? 0.35 + Math.random() * 0.30
          : snowPalette === 'pastel'
            ? 0.35 + Math.random() * 0.25
            : 0.45 + Math.random() * 0.15,
        color: SNOW_PALETTES[snowPalette]?.[Math.floor(Math.random() * SNOW_PALETTES[snowPalette].length)]
          || SNOW_PALETTES.theme[Math.floor(Math.random() * SNOW_PALETTES.theme.length)],
        phase: Math.random() * Math.PI * 2,
        pulseSpeed: 0.55 + Math.random() * 0.55
      };
    };

    const createParticles = () => {
      particles = Array.from({ length: particleCount() }, () => randomParticle(true));
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const devicePixelRatio = window.devicePixelRatio || 1;
      const pixelRatio = width < MOBILE_BREAKPOINT
        ? Math.min(devicePixelRatio, 1.5)
        : Math.min(devicePixelRatio, isCoarsePointer ? 1.5 : 2);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      createParticles();
      if (reduceMotion.matches) draw();
    };

    const drawSnow = (particle, time) => {
      const sprite = sprites[particle.color];
      if (!sprite) return;
      const breathing = Math.sin(time * 0.001 * particle.pulseSpeed + particle.phase);
      const alpha = Math.max(0.18, particle.baseAlpha * (1 + breathing * 0.18));
      const drawSize = particle.radius * 6.5;
      context.globalAlpha = alpha;
      context.drawImage(
        sprite,
        particle.x + Math.sin(time * 0.0004 + particle.phase) * 3 - drawSize / 2,
        particle.y - drawSize / 2,
        drawSize,
        drawSize
      );
      context.globalAlpha = 1;
    };

    const drawRain = (particle) => {
      context.strokeStyle = `rgba(99, 205, 211, ${particle.opacity})`;
      context.lineWidth = particle.width;
      context.beginPath();
      context.moveTo(particle.x, particle.y);
      context.lineTo(particle.x + particle.drift * 0.035, particle.y + particle.length);
      context.stroke();
    };

    const draw = (time = 0) => {
      context.clearRect(0, 0, width, height);
      particles.forEach((particle) => {
        if (mode === 'rain') drawRain(particle);
        else drawSnow(particle, time);
      });
    };

    const animate = (time) => {
      if (document.visibilityState === 'hidden') {
        animationFrame = 0;
        return;
      }
      const deltaSeconds = Math.min((time - (lastTime || time)) / 1000, 0.032);
      lastTime = time;

      particles.forEach((particle) => {
        let cursorDrift = 0;
        if (cursor.active) {
          const dx = particle.x - cursor.x;
          const dy = particle.y - cursor.y;
          const distanceSquared = dx * dx + dy * dy;
          if (distanceSquared < 140 * 140 && distanceSquared > 1) {
            const distance = Math.sqrt(distanceSquared);
            cursorDrift = ((140 - distance) / 140) * 9;
            particle.x += (dx / distance) * cursorDrift * deltaSeconds * 12;
          }
        }

        particle.y += particle.speed * deltaSeconds;
        particle.x += particle.drift * deltaSeconds;

        if (particle.y > height + 30) {
          Object.assign(particle, randomParticle(false));
        }
        if (particle.x > width + 20) particle.x = -20;
        if (particle.x < -20) particle.x = width + 20;
      });

      draw(time);
      animationFrame = window.requestAnimationFrame(animate);
    };

    const handleMouseMove = (event) => {
      cursor.x = event.clientX;
      cursor.y = event.clientY;
      cursor.active = true;
    };

    const handleMouseLeave = () => {
      cursor.active = false;
    };

    const handleVisibilityChange = () => {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
      if (document.visibilityState === 'hidden') return;
      lastTime = 0;
      if (!reduceMotion.matches) {
        animationFrame = window.requestAnimationFrame(animate);
      } else {
        draw();
      }
    };

    createSprites();
    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    if (!reduceMotion.matches) {
      animationFrame = window.requestAnimationFrame(animate);
    } else {
      draw();
    }

    const handleMotionPreference = () => {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
      if (!reduceMotion.matches) {
        lastTime = 0;
        animationFrame = window.requestAnimationFrame(animate);
      } else {
        draw();
      }
    };
    reduceMotion.addEventListener('change', handleMotionPreference);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      context.clearRect(0, 0, width, height);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      document.documentElement.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      reduceMotion.removeEventListener('change', handleMotionPreference);
    };
  }, [enabled, mode, snowPalette]);

  if (!enabled || mode === 'off') return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        zIndex: 10,
        pointerEvents: 'none'
      }}
    />
  );
}
