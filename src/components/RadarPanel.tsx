import { useEffect, useRef } from 'react';
import { Panel } from './Panel';
import { useRobot } from '../store/robot';

export function RadarPanel() {
  const lidar = useRobot((s) => s.sensors.lidar);
  const faces = useRobot((s) => s.sensors.faces);
  const objects = useRobot((s) => s.sensors.objects);
  const ref = useRef<HTMLCanvasElement>(null);
  const angleRef = useRef(0);

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const c = ref.current;
      if (!c) return;
      const W = (c.width = c.clientWidth);
      const H = (c.height = c.clientHeight);
      const ctx = c.getContext('2d')!;
      const cx = W / 2;
      const cy = H / 2;
      const R = Math.min(W, H) / 2 - 4;
      ctx.fillStyle = '#05080d';
      ctx.fillRect(0, 0, W, H);
      // grid circles
      ctx.strokeStyle = '#1e3a5f';
      ctx.lineWidth = 1;
      for (let i = 1; i <= 4; i++) {
        ctx.beginPath();
        ctx.arc(cx, cy, (R * i) / 4, 0, Math.PI * 2);
        ctx.stroke();
      }
      // crosshair
      ctx.beginPath();
      ctx.moveTo(cx - R, cy);
      ctx.lineTo(cx + R, cy);
      ctx.moveTo(cx, cy - R);
      ctx.lineTo(cx, cy + R);
      ctx.stroke();

      // lidar points
      ctx.fillStyle = '#00e5ff';
      ctx.shadowColor = '#00e5ff';
      ctx.shadowBlur = 6;
      const step = (Math.PI * 2) / lidar.length;
      for (let i = 0; i < lidar.length; i++) {
        const a = i * step;
        const d = (lidar[i] / 8) * R;
        const x = cx + Math.cos(a) * d;
        const y = cy + Math.sin(a) * d;
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      // sweep
      angleRef.current += 0.04;
      const a = angleRef.current;
      const grad = ctx.createLinearGradient(cx, cy, cx + Math.cos(a) * R, cy + Math.sin(a) * R);
      grad.addColorStop(0, 'rgba(0,255,157,0.4)');
      grad.addColorStop(1, 'rgba(0,255,157,0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
      ctx.stroke();

      // blips
      ctx.fillStyle = '#00ff9d';
      for (let i = 0; i < faces; i++) {
        const ba = ((i + 1) * 0.7 + angleRef.current * 0.5) % (Math.PI * 2);
        const bd = R * 0.3 + i * 18;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(ba) * bd, cy + Math.sin(ba) * bd, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffb300';
      for (let i = 0; i < objects.length; i++) {
        const ba = (i * 0.9 + angleRef.current * 0.3) % (Math.PI * 2);
        const bd = R * 0.6 - i * 8;
        if (bd <= 0) continue;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(ba) * bd, cy + Math.sin(ba) * bd, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [lidar, faces, objects]);

  return (
    <Panel title="Radar perimetral" subtitle="LIDAR 36 + fusión visión" bodyClass="p-1">
      <canvas ref={ref} className="w-full aspect-square" />
    </Panel>
  );
}
