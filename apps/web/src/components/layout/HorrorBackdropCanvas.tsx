import { useEffect, useRef } from "react";

interface HorrorBackdropCanvasProps {
  themeId?: string;
}

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
}

interface FogPuff {
  x: number;
  y: number;
  r: number;
  vx: number;
  alpha: number;
}

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
}

/**
 * Full-screen animated horror atmospheric canvas.
 * Immediately switches atmosphere when the host selects between:
 * - The Forgotten Town (misty pine forest silhouette, flickering lantern house, rain, drifting fog)
 * - The Last Lockdown (quarantine corridor perspective ribs, pulsing red emergency alert lights, CCTV scanline)
 */
export function HorrorBackdropCanvas({ themeId }: HorrorBackdropCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isLockdown = themeId === "the-last-lockdown";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };
    resize();
    window.addEventListener("resize", resize);

    // Pre-generate particle pools
    const rain: RainDrop[] = Array.from({ length: 110 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      len: 14 + Math.random() * 20,
      speed: 6.5 + Math.random() * 5.5,
      alpha: 0.08 + Math.random() * 0.16,
    }));

    const fog: FogPuff[] = Array.from({ length: 14 }, (_, i) => ({
      x: (i / 14) * width,
      y: height * (0.58 + Math.random() * 0.36),
      r: 180 + Math.random() * 220,
      vx: (0.18 + Math.random() * 0.35) * (i % 2 === 0 ? 1 : -0.7),
      alpha: 0.035 + Math.random() * 0.04,
    }));

    const motes: DustMote[] = Array.from({ length: 55 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: -0.25 - Math.random() * 0.45,
      size: 1 + Math.random() * 2.2,
      alpha: 0.12 + Math.random() * 0.25,
    }));

    let lightningFlash = 0;
    let startTime = performance.now();

    const drawForgottenTown = (t: number) => {
      // Deep stormy slate-night sky
      const sky = ctx.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, "#05070d");
      sky.addColorStop(0.55, "#0b111c");
      sky.addColorStop(1, "#07090e");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);

      // Occasional subtle distant lightning shimmer
      if (lightningFlash <= 0 && Math.random() < 0.0022) {
        lightningFlash = 0.22;
      }
      if (lightningFlash > 0) {
        ctx.fillStyle = `rgba(147, 197, 253, ${lightningFlash})`;
        ctx.fillRect(0, 0, width, height);
        lightningFlash = Math.max(0, lightningFlash - 0.015);
      }

      // Eerie amber moon / fog halo
      const moonX = width * 0.78;
      const moonY = height * 0.22;
      const halo = ctx.createRadialGradient(moonX, moonY, 10, moonX, moonY, 260);
      halo.addColorStop(0, "rgba(217, 155, 67, 0.20)");
      halo.addColorStop(0.45, "rgba(59, 130, 246, 0.07)");
      halo.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, width, height);

      // Silhouetted pine forest ridge along bottom horizon
      const horizonY = height * 0.82;
      ctx.fillStyle = "#06080d";
      ctx.beginPath();
      ctx.moveTo(0, height);
      ctx.lineTo(0, horizonY);
      const treeCount = Math.max(18, Math.floor(width / 52));
      for (let i = 0; i <= treeCount; i++) {
        const tx = (i / treeCount) * width;
        const treeH = 38 + ((i * 37) % 58);
        ctx.lineTo(tx + 12, horizonY - treeH);
        ctx.lineTo(tx + 28, horizonY - treeH * 0.35);
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();

      // Distant Archivist House silhouette + flickering lantern window
      const houseX = width * 0.16;
      const houseY = horizonY - 46;
      ctx.fillStyle = "#070a10";
      ctx.fillRect(houseX, houseY, 64, 52);
      ctx.beginPath();
      ctx.moveTo(houseX - 8, houseY);
      ctx.lineTo(houseX + 32, houseY - 30);
      ctx.lineTo(houseX + 72, houseY);
      ctx.closePath();
      ctx.fill();

      const flicker = 0.65 + Math.sin(t * 7.5) * 0.18 + Math.sin(t * 17.2) * 0.12;
      ctx.fillStyle = `rgba(251, 191, 36, ${flicker})`;
      ctx.fillRect(houseX + 14, houseY + 14, 10, 14);
      ctx.fillRect(houseX + 40, houseY + 14, 10, 14);

      const winGlow = ctx.createRadialGradient(
        houseX + 32,
        houseY + 20,
        4,
        houseX + 32,
        houseY + 20,
        95,
      );
      winGlow.addColorStop(0, `rgba(245, 158, 11, ${flicker * 0.24})`);
      winGlow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = winGlow;
      ctx.fillRect(houseX - 80, houseY - 70, 220, 200);

      // Drifting layered fog banks
      for (const puff of fog) {
        puff.x += puff.vx;
        if (puff.x - puff.r > width) puff.x = -puff.r;
        if (puff.x + puff.r < 0) puff.x = width + puff.r;

        const g = ctx.createRadialGradient(puff.x, puff.y, 10, puff.x, puff.y, puff.r);
        g.addColorStop(0, `rgba(148, 163, 184, ${puff.alpha})`);
        g.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(puff.x, puff.y, puff.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Diagonal falling night rain
      ctx.strokeStyle = "rgba(186, 210, 240, 0.22)";
      ctx.lineWidth = 1;
      for (const drop of rain) {
        drop.x -= drop.speed * 0.24;
        drop.y += drop.speed;
        if (drop.y > height) {
          drop.y = -drop.len;
          drop.x = Math.random() * (width + 120);
        }
        ctx.globalAlpha = drop.alpha;
        ctx.beginPath();
        ctx.moveTo(drop.x, drop.y);
        ctx.lineTo(drop.x - drop.len * 0.24, drop.y + drop.len);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    const drawLastLockdown = (t: number) => {
      // Cold dark clinical quarantine backdrop
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, "#07070c");
      bg.addColorStop(0.5, "#0d090d");
      bg.addColorStop(1, "#05070a");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Pulsing emergency crimson quarantine beacon
      const alertPulse = 0.55 + Math.sin(t * 2.4) * 0.45;
      const redGlow = ctx.createRadialGradient(
        width * 0.5,
        height * 0.14,
        15,
        width * 0.5,
        height * 0.18,
        Math.max(width, height) * 0.65,
      );
      redGlow.addColorStop(0, `rgba(239, 68, 68, ${0.18 * alertPulse})`);
      redGlow.addColorStop(0.45, `rgba(185, 28, 28, ${0.07 * alertPulse})`);
      redGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = redGlow;
      ctx.fillRect(0, 0, width, height);

      // Cool bio-lab teal underglow
      const tealGlow = ctx.createRadialGradient(
        width * 0.84,
        height * 0.82,
        10,
        width * 0.84,
        height * 0.82,
        340,
      );
      tealGlow.addColorStop(0, "rgba(20, 184, 166, 0.11)");
      tealGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = tealGlow;
      ctx.fillRect(0, 0, width, height);

      // Perspective corridor steel ribs converging toward center vanishing point
      const cx = width * 0.5;
      const cy = height * 0.46;
      ctx.strokeStyle = "rgba(148, 163, 184, 0.065)";
      ctx.lineWidth = 1;
      for (let i = 1; i <= 6; i++) {
        const scale = i / 6;
        const rw = width * scale * 0.92;
        const rh = height * scale * 0.88;
        ctx.strokeRect(cx - rw / 2, cy - rh / 2, rw, rh);
      }

      // Corner perspective lines
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(cx, cy);
      ctx.moveTo(width, 0);
      ctx.lineTo(cx, cy);
      ctx.moveTo(0, height);
      ctx.lineTo(cx, cy);
      ctx.moveTo(width, height);
      ctx.lineTo(cx, cy);
      ctx.stroke();

      // Slow CCTV horizontal scanline sweep
      const scanY = ((t * 58) % (height + 120)) - 60;
      const scanGrad = ctx.createLinearGradient(0, scanY - 35, 0, scanY + 35);
      scanGrad.addColorStop(0, "rgba(239, 68, 68, 0)");
      scanGrad.addColorStop(0.5, "rgba(239, 68, 68, 0.065)");
      scanGrad.addColorStop(1, "rgba(239, 68, 68, 0)");
      ctx.fillStyle = scanGrad;
      ctx.fillRect(0, scanY - 35, width, 70);

      // Floating airborne quarantine dust motes
      for (const m of motes) {
        m.x += m.vx;
        m.y += m.vy;
        if (m.y < -10) {
          m.y = height + 10;
          m.x = Math.random() * width;
        }
        ctx.fillStyle = `rgba(248, 113, 113, ${m.alpha * 0.7})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const render = (now: number) => {
      const t = (now - startTime) / 1000;
      if (isLockdown) {
        drawLastLockdown(t);
      } else {
        drawForgottenTown(t);
      }
      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, [isLockdown]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
