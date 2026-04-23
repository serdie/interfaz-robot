import { useState } from 'react';
import { SERVO_GROUPS, SERVOS } from '../data/servos';
import type { ServoGroup } from '../data/servos';
import { POSES } from '../data/poses';
import { useRobot } from '../store/robot';
import { Panel } from './Panel';
import { Home, Shuffle, Activity, Dices } from 'lucide-react';
import clsx from 'clsx';

function ServoRow({ id }: { id: string }) {
  const def = SERVOS.find((s) => s.id === id)!;
  const target = useRobot((s) => s.target[id]);
  const pos = useRobot((s) => s.position[id]);
  const enabled = useRobot((s) => s.enabled[id]);
  const set = useRobot((s) => s.setTarget);

  return (
    <div className={clsx('grid grid-cols-[110px_1fr_64px_44px] gap-2 items-center py-1 border-b border-hud-border/30', !enabled && 'opacity-40')}>
      <div className="flex flex-col">
        <span className="hud-label">{def.label}</span>
        <span className="text-[9px] font-mono text-hud-mute">
          {def.board ?? '—'} · p{def.pin ?? '—'}
        </span>
      </div>
      <input
        type="range"
        className="hud-range"
        min={def.min}
        max={def.max}
        value={target}
        onChange={(e) => set(id, Number(e.target.value))}
      />
      <div className="text-right">
        <div className="hud-value">{target.toFixed(0)}°</div>
        <div className="text-[10px] font-mono text-hud-mute">act {pos.toFixed(1)}°</div>
      </div>
      <div className="flex justify-end">
        <span className={clsx('w-1.5 h-1.5 rounded-full', Math.abs(target - pos) > 1 ? 'bg-hud-accent animate-pulse2 shadow-glow' : 'bg-hud-accent2/60')} />
      </div>
    </div>
  );
}

export function ServoPanel() {
  const [group, setGroup] = useState<ServoGroup>('head');
  const homeAll = useRobot((s) => s.homeAll);
  const randomize = useRobot((s) => s.randomize);
  const applyPose = useRobot((s) => s.applyPose);
  const currentPose = useRobot((s) => s.currentPoseId);

  const filtered = SERVOS.filter((s) => s.group === group);

  return (
    <Panel
      title="Control de motores"
      subtitle={`${SERVOS.length} servos · ${group}`}
      right={
        <>
          <button className="hud-btn" onClick={homeAll} title="Volver a posición nominal">
            <Home size={12} className="inline mr-1" /> Home
          </button>
          <button className="hud-btn" onClick={randomize} title="Randomizar (demo)">
            <Dices size={12} className="inline mr-1" /> Random
          </button>
        </>
      }
      bodyClass="space-y-3"
    >
      <div className="flex flex-wrap gap-1.5">
        {SERVO_GROUPS.map((g) => (
          <button
            key={g.id}
            onClick={() => setGroup(g.id)}
            className={clsx('hud-btn text-[10px] py-1 px-2', group === g.id && 'hud-btn-primary')}
          >
            {g.label}
            <span className="ml-1 text-hud-mute font-mono">{SERVOS.filter((s) => s.group === g.id).length}</span>
          </button>
        ))}
      </div>

      <div className="space-y-0.5">
        {filtered.map((s) => (
          <ServoRow key={s.id} id={s.id} />
        ))}
      </div>

      <div>
        <div className="hud-label mb-1 flex items-center gap-2">
          <Activity size={10} /> Posturas preconfiguradas
        </div>
        <div className="flex flex-wrap gap-1.5">
          {POSES.map((p) => (
            <button
              key={p.id}
              onClick={() => applyPose(p.id)}
              className={clsx('hud-btn text-[10px]', currentPose === p.id && 'hud-btn-primary')}
              title={p.description}
            >
              <Shuffle size={10} className="inline mr-1" />
              {p.label}
            </button>
          ))}
        </div>
      </div>
    </Panel>
  );
}
