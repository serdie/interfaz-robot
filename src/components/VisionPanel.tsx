import { useEffect, useRef, useState } from 'react';
import { Panel } from './Panel';
import { useRobot } from '../store/robot';
import { detectFaces, motionHeatmap, syntheticDetections } from '../lib/vision';
import { Camera, CameraOff, Eye, Moon, Scan, Sun } from 'lucide-react';
import clsx from 'clsx';

type VisionMode = 'normal' | 'clear' | 'night';

const MODES: { id: VisionMode; label: string; filter: string; badge: string; icon: typeof Eye }[] = [
  { id: 'normal', label: 'Normal', filter: 'none', badge: 'RGB · STANDARD', icon: Eye },
  {
    id: 'clear',
    label: 'Clara',
    filter: 'brightness(1.35) contrast(1.25) saturate(1.1) drop-shadow(0 0 0 transparent)',
    badge: 'LOW-LIGHT BOOST',
    icon: Sun,
  },
  {
    id: 'night',
    label: 'Nocturna',
    filter: 'brightness(1.6) contrast(1.4) saturate(0.15) sepia(0.5) hue-rotate(70deg)',
    badge: 'NIGHT VISION',
    icon: Moon,
  },
];

export function VisionPanel() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [active, setActive] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [facing, setFacing] = useState<'user' | 'environment'>('user');
  const [mode, setMode] = useState<VisionMode>('normal');
  const setSensor = useRobot((s) => s.setSensor);
  const objects = useRobot((s) => s.sensors.objects);
  const faces = useRobot((s) => s.sensors.faces);
  const log = useRobot((s) => s.log);

  const stop = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setActive(false);
    setSensor('camActive', false);
    setSensor('objects', []);
    setSensor('faces', 0);
  };

  const start = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facing, width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = s;
      if (videoRef.current) {
        videoRef.current.srcObject = s;
        await videoRef.current.play();
      }
      setActive(true);
      setSensor('camActive', true);
      setErr(null);
      log('ok', 'VISION', `Cámara activa (${facing}).`);
    } catch (e) {
      setErr((e as Error).message);
      log('err', 'VISION', 'Acceso a cámara denegado: ' + (e as Error).message);
    }
  };

  useEffect(() => () => stop(), []);

  useEffect(() => {
    if (!active) return;
    let raf = 0;
    let prev: ImageData | null = null;
    const loop = async () => {
      const v = videoRef.current;
      const c = canvasRef.current;
      const ov = overlayRef.current;
      if (v && c && ov && v.videoWidth > 0) {
        const w = (c.width = v.videoWidth);
        const h = (c.height = v.videoHeight);
        ov.width = w;
        ov.height = h;
        const ctx = c.getContext('2d', { willReadFrequently: true })!;
        ctx.drawImage(v, 0, 0, w, h);
        const img = ctx.getImageData(0, 0, w, h);
        const { motion, prev: p } = motionHeatmap(prev, img);
        prev = p;
        const fs = await detectFaces(v);
        const dets = syntheticDetections(motion, fs);
        setSensor('objects', dets.map((d, i) => ({ id: String(i), ...d })));
        setSensor('faces', fs.length);
        // overlay
        const octx = ov.getContext('2d')!;
        octx.clearRect(0, 0, w, h);
        octx.lineWidth = 2;
        octx.font = '14px "JetBrains Mono", monospace';
        for (const d of dets) {
          const isFace = d.label.startsWith('face');
          octx.strokeStyle = isFace ? '#00ff9d' : '#00e5ff';
          octx.shadowColor = octx.strokeStyle;
          octx.shadowBlur = 8;
          const x = d.x * w;
          const y = d.y * h;
          const ww = d.w * w;
          const hh = d.h * h;
          octx.strokeRect(x, y, ww, hh);
          octx.fillStyle = octx.strokeStyle;
          octx.fillText(`${d.label} ${(d.conf * 100).toFixed(0)}%`, x, Math.max(12, y - 6));
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [active, setSensor]);

  const currentMode = MODES.find((m) => m.id === mode)!;

  const cycleMode = () => {
    const i = MODES.findIndex((m) => m.id === mode);
    const next = MODES[(i + 1) % MODES.length];
    setMode(next.id);
    log('info', 'VISION', `Modo visión: ${next.label}`);
  };

  return (
    <Panel
      title="Visión computacional"
      subtitle={
        active
          ? `detectando ${objects.length} objetos · ${faces} caras · ${currentMode.label.toLowerCase()}`
          : 'cámara inactiva'
      }
      right={
        <>
          <button
            className="hud-btn"
            onClick={cycleMode}
            title="Cambiar modo de visión"
          >
            <currentMode.icon size={12} className="inline mr-1" />
            {currentMode.label}
          </button>
          <button
            className="hud-btn"
            onClick={() => {
              setFacing((f) => (f === 'user' ? 'environment' : 'user'));
              if (active) {
                stop();
                setTimeout(start, 150);
              }
            }}
            title="Cambiar cámara"
          >
            <Scan size={12} className="inline mr-1" />
            {facing === 'user' ? 'Frontal' : 'Trasera'}
          </button>
          <button
            className={active ? 'hud-btn-danger' : 'hud-btn-primary'}
            onClick={() => (active ? stop() : start())}
          >
            {active ? (
              <>
                <CameraOff size={12} className="inline mr-1" /> Detener
              </>
            ) : (
              <>
                <Camera size={12} className="inline mr-1" /> Activar
              </>
            )}
          </button>
        </>
      }
      bodyClass="p-0 bg-black relative"
    >
      <div className="relative w-full h-full min-h-[220px] flex items-center justify-center">
        <video
          ref={videoRef}
          playsInline
          muted
          className="w-full h-full object-cover"
          style={{ filter: currentMode.filter }}
        />
        {/* night vision scanline overlay */}
        {active && mode === 'night' && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage:
                'repeating-linear-gradient(0deg, rgba(0,255,157,0.07) 0px, rgba(0,255,157,0.07) 1px, transparent 1px, transparent 3px)',
              mixBlendMode: 'screen',
            }}
          />
        )}
        {/* clear vision sharpening overlay (subtle cyan tint + grid) */}
        {active && mode === 'clear' && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at center, rgba(0,229,255,0.05), transparent 70%)',
              mixBlendMode: 'screen',
            }}
          />
        )}
        <canvas ref={canvasRef} className="hidden" />
        <canvas ref={overlayRef} className="absolute inset-0 w-full h-full pointer-events-none" />
        {!active && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-hud-mute">
            <Camera className="text-hud-accent" />
            <div className="font-mono text-xs uppercase tracking-widest">Cámara no inicializada</div>
            <div className="text-[10px] opacity-70 max-w-xs text-center">
              Activa la cámara del dispositivo para detección de objetos y rostros en tiempo real.
            </div>
          </div>
        )}
        {err && (
          <div className="absolute bottom-2 left-2 right-2 text-[10px] text-hud-danger font-mono bg-black/60 p-2 border border-hud-danger/50">
            {err}
          </div>
        )}
        {/* HUD crosshair */}
        {active && (
          <>
            <div className="absolute top-2 left-2 text-[10px] font-mono text-hud-accent2 tracking-widest pointer-events-none">
              REC ● <span className="text-hud-text">{new Date().toLocaleTimeString()}</span>
            </div>
            <div className="absolute top-2 right-2 text-[10px] font-mono text-hud-accent tracking-widest pointer-events-none flex flex-col items-end gap-0.5">
              <span>LIVE · {facing.toUpperCase()}</span>
              <span
                className={clsx(
                  'border px-1 rounded-sm',
                  mode === 'normal' && 'border-hud-accent/50 text-hud-accent',
                  mode === 'clear' && 'border-hud-warn/60 text-hud-warn',
                  mode === 'night' && 'border-hud-accent2/60 text-hud-accent2',
                )}
              >
                {currentMode.badge}
              </span>
            </div>
            <div className="absolute inset-1/2 w-24 h-24 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
              <div className="absolute top-0 left-1/2 w-px h-4 bg-hud-accent" />
              <div className="absolute bottom-0 left-1/2 w-px h-4 bg-hud-accent" />
              <div className="absolute left-0 top-1/2 h-px w-4 bg-hud-accent" />
              <div className="absolute right-0 top-1/2 h-px w-4 bg-hud-accent" />
              <div className="absolute inset-1/2 w-1 h-1 -translate-x-1/2 -translate-y-1/2 bg-hud-accent rounded-full" />
            </div>
          </>
        )}
      </div>
    </Panel>
  );
}
