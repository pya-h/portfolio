import { useEffect, useRef } from 'preact/hooks';

export default function HeroWaveCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let width = 0;
    let height = 0;
    let pointerX = 0.52;
    let targetPointerX = 0.52;
    let time = 0;

    const getPalette = () => {
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      return isLight
        ? {
            primary: 'rgba(37, 99, 235, 0.24)',
            primaryFill: 'rgba(37, 99, 235, 0.05)',
            secondary: 'rgba(13, 148, 136, 0.24)',
            bars: 'rgba(37, 99, 235, 0.07)',
            dot: 'rgba(37, 99, 235, 0.55)',
          }
        : {
            primary: 'rgba(96, 165, 250, 0.34)',
            primaryFill: 'rgba(59, 130, 246, 0.07)',
            secondary: 'rgba(45, 212, 191, 0.28)',
            bars: 'rgba(96, 165, 250, 0.08)',
            dot: 'rgba(45, 212, 191, 0.78)',
          };
    };

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (!rect) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0) {
        const rel = (e.clientX - rect.left) / rect.width;
        if (rel >= 0 && rel <= 1) {
          targetPointerX = 0.2 + rel * 0.6;
        }
      }
    };

    const drawFrame = () => {
      if (width === 0 || height === 0) return;
      const colors = getPalette();
      ctx.clearRect(0, 0, width, height);

      // Smoothly interpolate cursor-reactive distribution center
      pointerX += (targetPointerX - pointerX) * 0.04;

      const baseY = height * 0.78;
      const meanX = width * pointerX;
      const sigma = Math.max(90, width * 0.14);

      // 1. Discretized Continuous AMM Sub-Bin Bars (256-bin inspired visual)
      const binCount = 48;
      const binWidth = width / binCount;
      ctx.fillStyle = colors.bars;
      for (let i = 0; i < binCount; i++) {
        const x = i * binWidth;
        const cx = x + binWidth * 0.5;
        const dist = (cx - meanX) / sigma;
        const bell = Math.exp(-0.5 * dist * dist);
        const ripple = 0.85 + 0.15 * Math.sin(time * 1.4 + i * 0.35);
        const barH = bell * height * 0.42 * ripple;
        if (barH > 2) {
          ctx.fillRect(x + 2, baseY - barH, Math.max(1, binWidth - 4), barH);
        }
      }

      // 2. Smooth Continuous Probability Density Curve (Primary Signal)
      ctx.beginPath();
      ctx.moveTo(0, baseY);
      for (let x = 0; x <= width; x += 6) {
        const dist = (x - meanX) / sigma;
        const bell = Math.exp(-0.5 * dist * dist);
        const wave = Math.sin(x * 0.012 - time * 1.3) * 8;
        const y = baseY - bell * height * 0.44 + wave * (0.25 + bell * 0.5);
        ctx.lineTo(x, y);
      }
      ctx.strokeStyle = colors.primary;
      ctx.lineWidth = 1.75;
      ctx.stroke();

      // Soft area fill under density curve
      ctx.lineTo(width, baseY);
      ctx.closePath();
      ctx.fillStyle = colors.primaryFill;
      ctx.fill();

      // 3. Control-Systems Damped Feedback Oscillation Curve (Secondary Teal)
      ctx.beginPath();
      for (let x = 0; x <= width; x += 6) {
        const normX = x / width;
        const damped =
          Math.exp(-normX * 1.6) * Math.sin(normX * 18 - time * 2.1) * 28 +
          Math.sin(normX * 7 + time * 0.9) * 10;
        const y = height * 0.42 + damped;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = colors.secondary;
      ctx.lineWidth = 1.25;
      ctx.stroke();

      // 4. Peak Telemetry Node Dot
      const peakY = baseY - height * 0.44 + Math.sin(meanX * 0.012 - time * 1.3) * 6;
      ctx.beginPath();
      ctx.arc(meanX, peakY, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = colors.dot;
      ctx.fill();
    };

    resize();
    drawFrame();

    const loop = () => {
      if (!document.hidden) {
        time += 0.016;
        drawFrame();
      }
      rafId = requestAnimationFrame(loop);
    };

    const onThemeChange = () => {
      if (prefersReduced) drawFrame();
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('theme-change', onThemeChange);
    if (!prefersReduced) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      rafId = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('theme-change', onThemeChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      class="absolute inset-0 w-full h-full pointer-events-none z-0 opacity-90"
    />
  );
}
