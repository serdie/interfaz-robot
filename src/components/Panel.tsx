import type { ReactNode } from 'react';
import clsx from 'clsx';

interface Props {
  title: string;
  subtitle?: ReactNode;
  right?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClass?: string;
  dense?: boolean;
}

export function Panel({ title, subtitle, right, children, className, bodyClass, dense }: Props) {
  return (
    <section className={clsx('hud-panel relative flex flex-col overflow-hidden h-full', className)}>
      <span className="corner-tl" />
      <span className="corner-tr" />
      <span className="corner-bl" />
      <span className="corner-br" />
      <header className="hud-panel-header">
        <div className="flex items-center gap-2">
          <span className="inline-block w-1.5 h-1.5 bg-hud-accent shadow-glow rounded-full animate-pulse2" />
          <span>{title}</span>
          {subtitle ? <span className="ml-2 text-[10px] normal-case tracking-normal text-hud-mute font-mono">{subtitle}</span> : null}
        </div>
        <div className="flex items-center gap-2">{right}</div>
      </header>
      <div className={clsx('flex-1 overflow-auto', dense ? 'p-2' : 'p-3', bodyClass)}>{children}</div>
    </section>
  );
}
