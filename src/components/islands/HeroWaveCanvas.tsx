import { useEffect, useRef } from 'preact/hooks';

export default function HeroWaveCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const region = canvas?.parentElement;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !region || !ctx) return;

    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReducedMotion = motionPreference.matches;
    let isInView = !('IntersectionObserver' in window);
    let isPageVisible = !document.hidden;
    let animationFrame = 0;
    let width = 0;
    let height = 0;
    let rectLeft = 0;
    let rectWidth = 0;
    let pointerX = 0.52;
    let targetPointerX = 0.52;
    let time = 0;
    let lastDrawTime = 0;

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

    const drawFrame = () => {
      if (width === 0 || height === 0) return;
      const colors = getPalette();
      ctx.clearRect(0, 0, width, height);
      pointerX += (targetPointerX - pointerX) * 0.04;

      const baseY = height * 0.78;
      const meanX = width * pointerX;
      const sigma = Math.max(90, width * 0.14);
      const binCount = 48;
      const binWidth = width / binCount;
      ctx.fillStyle = colors.bars;
      for (let index = 0; index < binCount; index++) {
        const x = index * binWidth;
        const center = x + binWidth * 0.5;
        const distance = (center - meanX) / sigma;
        const bell = Math.exp(-0.5 * distance * distance);
        const ripple = 0.85 + 0.15 * Math.sin(time * 1.4 + index * 0.35);
        const barHeight = bell * height * 0.42 * ripple;
        if (barHeight > 2) ctx.fillRect(x + 2, baseY - barHeight, Math.max(1, binWidth - 4), barHeight);
      }

      ctx.beginPath();
      ctx.moveTo(0, baseY);
      for (let x = 0; x <= width; x += 6) {
        const distance = (x - meanX) / sigma;
        const bell = Math.exp(-0.5 * distance * distance);
        const wave = Math.sin(x * 0.012 - time * 1.3) * 8;
        ctx.lineTo(x, baseY - bell * height * 0.44 + wave * (0.25 + bell * 0.5));
      }
      ctx.strokeStyle = colors.primary;
      ctx.lineWidth = 1.75;
      ctx.stroke();
      ctx.lineTo(width, baseY);
      ctx.closePath();
      ctx.fillStyle = colors.primaryFill;
      ctx.fill();

      ctx.beginPath();
      for (let x = 0; x <= width; x += 6) {
        const normalizedX = x / width;
        const damped =
          Math.exp(-normalizedX * 1.6) * Math.sin(normalizedX * 18 - time * 2.1) * 28 +
          Math.sin(normalizedX * 7 + time * 0.9) * 10;
        const y = height * 0.42 + damped;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = colors.secondary;
      ctx.lineWidth = 1.25;
      ctx.stroke();

      const peakY = baseY - height * 0.44 + Math.sin(meanX * 0.012 - time * 1.3) * 6;
      ctx.beginPath();
      ctx.arc(meanX, peakY, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = colors.dot;
      ctx.fill();
    };

    const resize = () => {
      const rect = region.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      rectLeft = rect.left;
      rectWidth = rect.width;
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      drawFrame();
    };

    const shouldAnimate = () => isInView && isPageVisible && !prefersReducedMotion;
    const animate = (now: number) => {
      animationFrame = 0;
      if (!shouldAnimate()) return;
      if (now - lastDrawTime >= 32) {
        lastDrawTime = now;
        time += 0.032;
        drawFrame();
      }
      animationFrame = window.requestAnimationFrame(animate);
    };
    const updateAnimation = () => {
      if (shouldAnimate()) {
        if (!animationFrame) animationFrame = window.requestAnimationFrame(animate);
      } else {
        if (animationFrame) window.cancelAnimationFrame(animationFrame);
        animationFrame = 0;
        drawFrame();
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      const relativeX = rectWidth > 0 ? (event.clientX - rectLeft) / rectWidth : -1;
      if (relativeX >= 0 && relativeX <= 1) targetPointerX = 0.2 + relativeX * 0.6;
    };
    const onVisibilityChange = () => {
      isPageVisible = !document.hidden;
      updateAnimation();
    };
    const onMotionPreferenceChange = (event: MediaQueryListEvent) => {
      prefersReducedMotion = event.matches;
      updateAnimation();
    };
    const onThemeChange = () => drawFrame();

    const intersectionObserver = 'IntersectionObserver' in window
      ? new IntersectionObserver(([entry]) => {
          isInView = entry.isIntersecting;
          updateAnimation();
        }, { rootMargin: '120px 0px' })
      : null;
    intersectionObserver?.observe(region);

    const resizeObserver = 'ResizeObserver' in window ? new ResizeObserver(resize) : null;
    resizeObserver?.observe(region);
    resize();
    region.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    motionPreference.addEventListener('change', onMotionPreferenceChange);
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('theme-change', onThemeChange);

    return () => {
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      intersectionObserver?.disconnect();
      resizeObserver?.disconnect();
      region.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      motionPreference.removeEventListener('change', onMotionPreferenceChange);
      window.removeEventListener('resize', resize);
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
