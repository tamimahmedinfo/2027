import { useEffect, useRef, useState } from 'react';

interface CursorEffectsProps {
  reducedMotion: boolean;
}

interface HeartPop {
  id: number;
  x: number;
  y: number;
  drift: number;
  rot: number;
  color: string;
}

const COLORS = ['#f6ced6', '#e6a9a1', '#f2d49d', '#d3bbf4'];

export function CursorEffects({ reducedMotion }: CursorEffectsProps) {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLCanvasElement>(null);
  const [pops, setPops] = useState<HeartPop[]>([]);
  const [isDesktopPointer, setIsDesktopPointer] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setIsDesktopPointer(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!isDesktopPointer || reducedMotion) {
      document.body.classList.remove('custom-cursor-active');
      return;
    }
    document.body.classList.add('custom-cursor-active');

    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx;
    let ry = my;
    let raf = 0;

    const canvas = trailRef.current;
    const ctx = canvas?.getContext('2d');
    const resize = () => {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();

    const particles: { x: number; y: number; vx: number; vy: number; life: number; size: number; color: string }[] = [];

    const onMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
      }
      if (particles.length < 48 && Math.random() < 0.45) {
        particles.push({
          x: mx,
          y: my,
          vx: (Math.random() - 0.5) * 0.8,
          vy: -0.35 - Math.random() * 0.8,
          life: 1,
          size: 1.5 + Math.random() * 2.2,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
        });
      }
    };

    const tick = () => {
      rx += (mx - rx) * 0.14;
      ry += (my - ry) * 0.14;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
      }

      if (ctx && canvas) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.life -= 0.032;
          if (p.life <= 0) {
            particles.splice(i, 1);
            continue;
          }
          ctx.globalAlpha = p.life * 0.72;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('resize', resize);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', resize);
      document.body.classList.remove('custom-cursor-active');
    };
  }, [isDesktopPointer, reducedMotion]);

  // Click-triggered rising heart particles (works on desktop & mobile!)
  useEffect(() => {
    if (reducedMotion) return;
    let nextId = 1;
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    const popCount = isTouch ? 2 : 3;
    const maxKept = isTouch ? 8 : 18;
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('input, textarea')) return;
      const newPops: HeartPop[] = Array.from({ length: popCount }, (_, idx) => ({
        id: nextId++,
        x: e.clientX + (idx - 1) * 10,
        y: e.clientY,
        drift: (Math.random() - 0.5) * 44,
        rot: (Math.random() - 0.5) * 32,
        color: COLORS[(nextId + idx) % COLORS.length],
      }));
      setPops((prev) => [...prev.slice(-maxKept), ...newPops]);
      window.setTimeout(() => {
        setPops((prev) => prev.filter((p) => !newPops.some((n) => n.id === p.id)));
      }, 980);
    };
    window.addEventListener('click', onClick);
    return () => window.removeEventListener('click', onClick);
  }, [reducedMotion]);

  return (
    <div className="pointer-events-none fixed inset-0 z-[70]" aria-hidden="true">
      {isDesktopPointer && !reducedMotion && (
        <>
          <canvas ref={trailRef} className="fixed inset-0 w-full h-full" />
          <div
            ref={ringRef}
            className="fixed top-0 left-0 w-8 h-8 rounded-full border border-[#e6a9a1]/55 will-change-transform"
          />
          <div
            ref={dotRef}
            className="fixed top-0 left-0 w-2 h-2 rounded-full bg-[#f6ced6] will-change-transform shadow-[0_0_12px_rgba(246,206,214,0.85)]"
          />
        </>
      )}

      {pops.map((p) => (
        <span
          key={p.id}
          className="click-heart-pop fixed text-sm select-none"
          style={
            {
              left: `${p.x}px`,
              top: `${p.y}px`,
              color: p.color,
              '--drift': `${p.drift}px`,
              '--rot': `${p.rot}deg`,
              '--rot-end': `${p.rot + 14}deg`,
            } as React.CSSProperties
          }
        >
          ♥
        </span>
      ))}
    </div>
  );
}
