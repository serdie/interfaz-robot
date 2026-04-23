import { useEffect, useState } from 'react';
import { AlertTriangle, Cpu, Wifi, ShieldAlert, Power, Radio } from 'lucide-react';
import clsx from 'clsx';
import { useRobot } from '../store/robot';
import type { RobotMode } from '../store/robot';

const MODES: { id: RobotMode; label: string; hint: string }[] = [
  { id: 'manual', label: 'Manual', hint: 'Control directo operador' },
  { id: 'auto', label: 'Auto', hint: 'Rutinas asistidas' },
  { id: 'autonomous', label: 'Autónomo', hint: 'IA embarcada' },
  { id: 'vr', label: 'VR', hint: 'Meta Quest / WebXR' },
];

export function TopBar() {
  const mode = useRobot((s) => s.mode);
  const setMode = useRobot((s) => s.setMode);
  const emergency = useRobot((s) => s.emergency);
  const toggleEmergency = useRobot((s) => s.toggleEmergency);
  const conn = useRobot((s) => s.connection);
  const t = useRobot((s) => s.telemetry);
  const [clock, setClock] = useState('');

  useEffect(() => {
    const id = setInterval(() => {
      const d = new Date();
      setClock(
        d.toLocaleTimeString('es-ES', { hour12: false }) + ' · ' + d.toISOString().slice(0, 10),
      );
    }, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative h-14 shrink-0 border-b border-hud-border/70 bg-hud-panel/80 backdrop-blur flex items-center px-3 gap-3">
      <div className="flex items-center gap-3 pr-4 border-r border-hud-border/50">
        <div className="relative w-9 h-9 rounded-sm bg-hud-bg border border-hud-accent/50 flex items-center justify-center shadow-glow">
          <span className="text-hud-accent font-display font-bold text-sm tracking-widest">IM</span>
          <span className="absolute inset-0 border border-hud-accent/30 rounded-sm animate-pulse2" />
        </div>
        <div className="leading-tight">
          <div className="font-display font-semibold tracking-[0.25em] text-hud-text text-sm">
            INMOOV · <span className="text-hud-accent">C2 CONSOLE</span>
          </div>
          <div className="font-mono text-[10px] text-hud-mute uppercase tracking-widest">
            ATLAS-IA / v1.0 · build {import.meta.env.MODE}
          </div>
        </div>
      </div>

      <nav className="flex items-center gap-1">
        {MODES.map((m) => (
          <button
            key={m.id}
            onClick={() => setMode(m.id)}
            className={clsx(
              'px-3 py-1.5 text-xs uppercase tracking-widest font-display border rounded-sm transition-all',
              mode === m.id
                ? 'border-hud-accent text-hud-accent bg-hud-accent/10 shadow-glow'
                : 'border-hud-border text-hud-mute hover:border-hud-accent hover:text-hud-accent',
            )}
            title={m.hint}
          >
            {m.label}
          </button>
        ))}
      </nav>

      <div className="flex-1" />

      <div className="hidden md:flex items-center gap-3 text-[11px] font-mono text-hud-mute">
        <span className="flex items-center gap-1.5">
          <Cpu size={12} className="text-hud-accent" />
          CPU <span className="text-hud-text">{t.cpu.toFixed(0)}%</span>
        </span>
        <span className="flex items-center gap-1.5">
          <Radio size={12} className="text-hud-accent" />
          LAT <span className="text-hud-text">{t.latencyMs.toFixed(0)}ms</span>
        </span>
        <span className="flex items-center gap-1.5">
          <Wifi size={12} className={conn === 'simulated' ? 'text-hud-warn' : 'text-hud-accent2'} />
          <span className={clsx('uppercase tracking-widest', conn === 'simulated' ? 'text-hud-warn' : 'text-hud-accent2')}>
            {conn}
          </span>
        </span>
        <span className="text-hud-text">{clock}</span>
      </div>

      <button
        onClick={toggleEmergency}
        className={clsx(
          'ml-2 flex items-center gap-2 px-3 py-2 font-display uppercase tracking-widest text-xs rounded-sm border transition-all',
          emergency
            ? 'bg-hud-danger text-black border-hud-danger shadow-[0_0_20px_rgba(255,59,92,0.7)] animate-pulse2'
            : 'border-hud-danger/70 text-hud-danger hover:bg-hud-danger/20',
        )}
        title="Parada de emergencia"
      >
        {emergency ? <ShieldAlert size={14} /> : <AlertTriangle size={14} />}
        {emergency ? 'STOP ACTIVO' : 'E-STOP'}
      </button>
      <div className="hidden lg:block">
        <Power size={14} className="text-hud-mute" />
      </div>
    </div>
  );
}
