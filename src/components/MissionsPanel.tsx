import { Panel } from './Panel';
import { useRobot } from '../store/robot';
import { Play, Pause, XCircle, Target } from 'lucide-react';
import clsx from 'clsx';
import { useEffect } from 'react';

export function MissionsPanel() {
  const missions = useRobot((s) => s.missions);
  const active = useRobot((s) => s.activeMissionId);
  const startMission = useRobot((s) => s.startMission);
  const advance = useRobot((s) => s.advanceMission);
  const abort = useRobot((s) => s.abortMission);

  // auto-advance active mission every 2.5s for demo
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => advance(), 2500);
    return () => clearInterval(id);
  }, [active, advance]);

  return (
    <Panel title="Misiones" subtitle={active ? 'misión en curso' : 'disponibles'} bodyClass="space-y-2">
      {missions.map((m) => (
        <div
          key={m.id}
          className={clsx(
            'border rounded-sm p-2',
            m.id === active ? 'border-hud-accent shadow-glow bg-hud-accent/5' : 'border-hud-border',
          )}
        >
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <Target size={12} className="text-hud-accent" />
              <span className="font-display uppercase tracking-widest text-xs">{m.title}</span>
              <span className="hud-chip">{m.status}</span>
            </div>
            <div className="flex gap-1">
              {m.id !== active ? (
                <button className="hud-btn-primary text-[10px]" onClick={() => startMission(m.id)}>
                  <Play size={10} className="inline mr-1" /> Iniciar
                </button>
              ) : (
                <>
                  <button className="hud-btn text-[10px]" onClick={advance}>
                    <Pause size={10} className="inline mr-1" /> Avanzar
                  </button>
                  <button className="hud-btn-danger text-[10px]" onClick={abort}>
                    <XCircle size={10} className="inline mr-1" /> Abortar
                  </button>
                </>
              )}
            </div>
          </div>
          <ul className="text-[11px] font-mono space-y-0.5">
            {m.steps.map((s) => (
              <li key={s.id} className="flex items-center gap-2">
                <span
                  className={clsx(
                    'w-1.5 h-1.5 rounded-full',
                    s.status === 'done'
                      ? 'bg-hud-accent2'
                      : s.status === 'running'
                      ? 'bg-hud-accent animate-pulse2 shadow-glow'
                      : s.status === 'error'
                      ? 'bg-hud-danger'
                      : 'bg-hud-mute/40',
                  )}
                />
                <span
                  className={clsx(
                    s.status === 'done' && 'text-hud-accent2',
                    s.status === 'running' && 'text-hud-accent',
                    s.status === 'pending' && 'text-hud-mute',
                    s.status === 'error' && 'text-hud-danger',
                  )}
                >
                  {s.label}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </Panel>
  );
}
