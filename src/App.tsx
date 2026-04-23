import { useEffect, useRef, useState } from 'react';
import { TopBar } from './components/TopBar';
import { ServoPanel } from './components/ServoPanel';
import { RobotPanel } from './components/RobotPanel';
import { VisionPanel } from './components/VisionPanel';
import { AudioPanel } from './components/AudioPanel';
import { ChatPanel } from './components/ChatPanel';
import { MapPanel } from './components/MapPanel';
import { TelemetryPanel } from './components/TelemetryPanel';
import { RadarPanel } from './components/RadarPanel';
import { LogsPanel } from './components/LogsPanel';
import { MissionsPanel } from './components/MissionsPanel';
import { IntegrationsPanel } from './components/IntegrationsPanel';
import { SettingsPanel } from './components/SettingsPanel';
import { useRobot } from './store/robot';
import clsx from 'clsx';
import type { ReactNode } from 'react';
import { Bot, Camera, Cpu, MapPin, Mic, ScrollText, Server, Settings2, Sliders, Target, Workflow } from 'lucide-react';

type Tab = 'dashboard' | 'motors' | 'sim3d' | 'vision' | 'audio' | 'ai' | 'missions' | 'map' | 'net' | 'logs' | 'settings';

const TABS: { id: Tab; label: string; icon: ReactNode }[] = [
  { id: 'dashboard', label: 'Command', icon: <Cpu size={14} /> },
  { id: 'sim3d', label: 'Simulador', icon: <Bot size={14} /> },
  { id: 'motors', label: 'Motores', icon: <Sliders size={14} /> },
  { id: 'vision', label: 'Visión', icon: <Camera size={14} /> },
  { id: 'audio', label: 'Audio', icon: <Mic size={14} /> },
  { id: 'ai', label: 'IA', icon: <Workflow size={14} /> },
  { id: 'missions', label: 'Misiones', icon: <Target size={14} /> },
  { id: 'map', label: 'Mapa', icon: <MapPin size={14} /> },
  { id: 'net', label: 'Red', icon: <Server size={14} /> },
  { id: 'logs', label: 'Logs', icon: <ScrollText size={14} /> },
  { id: 'settings', label: 'Ajustes', icon: <Settings2 size={14} /> },
];

function useSimulationLoop() {
  const tick = useRobot((s) => s.tick);
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      tick(dt);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [tick]);
}

function StatusStrip() {
  const emergency = useRobot((s) => s.emergency);
  const mode = useRobot((s) => s.mode);
  const t = useRobot((s) => s.telemetry);
  const conn = useRobot((s) => s.connection);
  return (
    <div className="h-7 shrink-0 border-t border-hud-border/70 bg-hud-panel/80 flex items-center px-3 gap-4 text-[10px] font-mono uppercase tracking-widest text-hud-mute">
      <span className={clsx('flex items-center gap-1', emergency ? 'text-hud-danger animate-pulse2' : 'text-hud-accent2')}>
        <span className="w-1.5 h-1.5 rounded-full bg-current shadow-glow" />
        {emergency ? 'E-STOP' : 'NOMINAL'}
      </span>
      <span>
        MODE <span className="text-hud-accent">{mode}</span>
      </span>
      <span>
        LINK <span className={conn === 'simulated' ? 'text-hud-warn' : 'text-hud-accent2'}>{conn}</span>
      </span>
      <span className="hidden md:inline">
        BAT <span className={t.battery < 25 ? 'text-hud-danger' : 'text-hud-accent'}>{t.battery.toFixed(0)}%</span>
      </span>
      <span className="hidden md:inline">
        TEMP <span className={t.temp > 60 ? 'text-hud-warn' : 'text-hud-accent'}>{t.temp.toFixed(0)}°C</span>
      </span>
      <span className="hidden md:inline">
        V/I <span className="text-hud-accent">{t.voltage.toFixed(1)}V / {t.current.toFixed(1)}A</span>
      </span>
      <span className="flex-1" />
      <span className="hidden md:inline">INMOOV · ATLAS-IA · devinapps.com</span>
    </div>
  );
}

function Dashboard() {
  return (
    <div className="grid grid-cols-12 grid-rows-[auto_auto_auto] gap-2 p-2 h-full overflow-auto">
      <div className="col-span-12 lg:col-span-3 row-span-2">
        <ServoPanel />
      </div>
      <div className="col-span-12 lg:col-span-6">
        <div className="h-[52vh] min-h-[360px]">
          <RobotPanel />
        </div>
      </div>
      <div className="col-span-12 lg:col-span-3 flex flex-col gap-2 min-h-[360px]">
        <TelemetryPanel />
        <RadarPanel />
      </div>
      <div className="col-span-12 lg:col-span-6 grid grid-cols-1 md:grid-cols-2 gap-2">
        <div className="h-[260px]"><VisionPanel /></div>
        <div className="h-[260px]"><MapPanel /></div>
      </div>
      <div className="col-span-12 lg:col-span-6 grid grid-cols-1 md:grid-cols-2 gap-2">
        <ChatPanel />
        <div className="flex flex-col gap-2">
          <AudioPanel />
        </div>
      </div>
      <div className="col-span-12 lg:col-span-6">
        <MissionsPanel />
      </div>
      <div className="col-span-12 lg:col-span-3">
        <IntegrationsPanel />
      </div>
      <div className="col-span-12 lg:col-span-3">
        <LogsPanel />
      </div>
    </div>
  );
}

function SingleView({ tab }: { tab: Tab }) {
  switch (tab) {
    case 'motors':
      return (
        <div className="p-2 h-full">
          <div className="h-full max-w-4xl mx-auto">
            <ServoPanel />
          </div>
        </div>
      );
    case 'sim3d':
      return (
        <div className="p-2 h-full grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-2">
          <RobotPanel />
          <div className="flex flex-col gap-2 max-h-full overflow-auto">
            <TelemetryPanel />
            <RadarPanel />
          </div>
        </div>
      );
    case 'vision':
      return (
        <div className="p-2 h-full">
          <VisionPanel />
        </div>
      );
    case 'audio':
      return (
        <div className="p-2 h-full flex flex-col gap-2 max-w-3xl mx-auto w-full">
          <AudioPanel />
          <ChatPanel />
        </div>
      );
    case 'ai':
      return (
        <div className="p-2 h-full max-w-3xl mx-auto">
          <ChatPanel />
        </div>
      );
    case 'missions':
      return (
        <div className="p-2 h-full max-w-3xl mx-auto">
          <MissionsPanel />
        </div>
      );
    case 'map':
      return (
        <div className="p-2 h-full">
          <MapPanel />
        </div>
      );
    case 'net':
      return (
        <div className="p-2 h-full max-w-3xl mx-auto">
          <IntegrationsPanel />
        </div>
      );
    case 'logs':
      return (
        <div className="p-2 h-full max-w-3xl mx-auto">
          <LogsPanel />
        </div>
      );
    case 'settings':
      return <SettingsPanel />;
    default:
      return <Dashboard />;
  }
}

function BottomNav({ tab, setTab }: { tab: Tab; setTab: (t: Tab) => void }) {
  return (
    <nav className="lg:hidden border-t border-hud-border/70 bg-hud-panel/95 overflow-x-auto">
      <div className="flex gap-1 p-1 min-w-max">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={clsx(
              'flex items-center gap-1 px-2 py-1.5 text-[10px] uppercase tracking-widest font-display border rounded-sm',
              tab === t.id
                ? 'border-hud-accent text-hud-accent bg-hud-accent/10'
                : 'border-hud-border text-hud-mute',
            )}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>
    </nav>
  );
}

function DesktopSideNav({ tab, setTab }: { tab: Tab; setTab: (t: Tab) => void }) {
  return (
    <aside className="hidden lg:flex flex-col w-[72px] shrink-0 border-r border-hud-border/70 bg-hud-panel/80 py-3 gap-1 items-center">
      {TABS.map((t) => (
        <button
          key={t.id}
          onClick={() => setTab(t.id)}
          title={t.label}
          className={clsx(
            'w-14 py-2 flex flex-col items-center gap-0.5 text-[9px] uppercase tracking-widest font-display border rounded-sm',
            tab === t.id
              ? 'border-hud-accent text-hud-accent bg-hud-accent/10 shadow-glow'
              : 'border-transparent text-hud-mute hover:border-hud-border hover:text-hud-text',
          )}
        >
          {t.icon}
          {t.label}
        </button>
      ))}
    </aside>
  );
}

export default function App() {
  useSimulationLoop();
  const [tab, setTab] = useState<Tab>(() => (window.location.hash.includes('access_token') ? 'settings' : 'dashboard'));
  const log = useRobot((s) => s.log);
  const once = useRef(false);
  useEffect(() => {
    if (once.current) return;
    once.current = true;
    log('info', 'NET', 'Protocolo WebSocket MOCK conectado a inmoov.local:9876');
    log('ok', 'AI', 'ATLAS-IA cargado. Autonomía parcial.');
  }, [log]);

  return (
    <div className="h-full w-full flex flex-col bg-hud-bg bg-grid bg-[size:64px_64px]">
      <TopBar />
      <div className="flex-1 flex min-h-0">
        <DesktopSideNav tab={tab} setTab={setTab} />
        <main className="flex-1 min-w-0 min-h-0">
          {tab === 'dashboard' ? <Dashboard /> : <SingleView tab={tab} />}
        </main>
      </div>
      <BottomNav tab={tab} setTab={setTab} />
      <StatusStrip />
    </div>
  );
}
