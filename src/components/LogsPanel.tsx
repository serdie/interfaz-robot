import { useEffect, useRef } from 'react';
import { Panel } from './Panel';
import { useRobot } from '../store/robot';
import clsx from 'clsx';

const COLORS = {
  info: 'text-hud-text',
  warn: 'text-hud-warn',
  err: 'text-hud-danger',
  ok: 'text-hud-accent2',
};

export function LogsPanel() {
  const logs = useRobot((s) => s.logs);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight });
  }, [logs.length]);

  return (
    <Panel title="Event log" subtitle={`${logs.length} entradas`} bodyClass="p-0">
      <div ref={ref} className="overflow-auto h-full max-h-[280px] font-mono text-[11px]">
        {logs.map((l, i) => (
          <div key={i} className={clsx('px-2 py-0.5 border-b border-hud-border/20 flex gap-2', COLORS[l.level])}>
            <span className="text-hud-mute">{new Date(l.t).toLocaleTimeString()}</span>
            <span className="text-hud-accent uppercase tracking-widest w-14 shrink-0">{l.src}</span>
            <span className="flex-1">{l.msg}</span>
          </div>
        ))}
      </div>
    </Panel>
  );
}
