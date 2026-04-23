import { Panel } from './Panel';
import { useRobot } from '../store/robot';
import { Activity, BatteryFull, BatteryLow, Gauge, Thermometer, Zap, Radio } from 'lucide-react';

function Bar({ label, value, unit, max = 100, warn = 80, danger = 95, icon }: { label: string; value: number; unit: string; max?: number; warn?: number; danger?: number; icon?: React.ReactNode }) {
  const pct = Math.min(100, (value / max) * 100);
  const color = pct >= danger ? 'bg-hud-danger' : pct >= warn ? 'bg-hud-warn' : 'bg-hud-accent';
  return (
    <div>
      <div className="flex items-center justify-between text-[10px] font-mono text-hud-mute uppercase tracking-widest">
        <span className="flex items-center gap-1">
          {icon}
          {label}
        </span>
        <span className="text-hud-text">
          {value.toFixed(1)} {unit}
        </span>
      </div>
      <div className="h-1 bg-hud-bg border border-hud-border mt-1 rounded-sm overflow-hidden">
        <div className={`h-full ${color} shadow-glow`} style={{ width: pct + '%' }} />
      </div>
    </div>
  );
}

function formatUptime(s: number) {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.floor(s % 60);
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
}

export function TelemetryPanel() {
  const t = useRobot((s) => s.telemetry);
  const imu = useRobot((s) => s.sensors.imu);
  const sonar = useRobot((s) => s.sensors.sonar);
  const mode = useRobot((s) => s.mode);

  return (
    <Panel title="Telemetría" subtitle={`uptime ${formatUptime(t.uptime)}`} bodyClass="space-y-3 text-xs">
      <div className="grid grid-cols-2 gap-3">
        <Bar label="CPU" value={t.cpu} unit="%" icon={<Activity size={10} />} />
        <Bar label="RAM" value={t.ram} unit="%" icon={<Gauge size={10} />} />
        <Bar label="Temp" value={t.temp} unit="°C" max={90} warn={60} danger={80} icon={<Thermometer size={10} />} />
        <Bar
          label="Batería"
          value={t.battery}
          unit="%"
          max={100}
          warn={40}
          danger={20}
          icon={t.battery > 20 ? <BatteryFull size={10} /> : <BatteryLow size={10} />}
        />
        <Bar label="Corriente" value={t.current} unit="A" max={8} warn={6} danger={7.5} icon={<Zap size={10} />} />
        <Bar label="Voltaje" value={t.voltage} unit="V" max={14} warn={11} danger={10.5} icon={<Zap size={10} />} />
      </div>

      <div>
        <div className="hud-label mb-1">IMU</div>
        <div className="grid grid-cols-3 gap-1 font-mono text-[11px]">
          <div className="bg-hud-bg border border-hud-border p-1.5 rounded-sm">
            <div className="text-hud-mute">PITCH</div>
            <div className="text-hud-accent">{imu.pitch.toFixed(1)}°</div>
          </div>
          <div className="bg-hud-bg border border-hud-border p-1.5 rounded-sm">
            <div className="text-hud-mute">ROLL</div>
            <div className="text-hud-accent">{imu.roll.toFixed(1)}°</div>
          </div>
          <div className="bg-hud-bg border border-hud-border p-1.5 rounded-sm">
            <div className="text-hud-mute">YAW</div>
            <div className="text-hud-accent">{imu.yaw.toFixed(1)}°</div>
          </div>
        </div>
      </div>

      <div>
        <div className="hud-label mb-1">Sonar · 8 cuadrantes (m)</div>
        <div className="grid grid-cols-8 gap-0.5">
          {sonar.map((s, i) => (
            <div key={i} className="bg-hud-bg border border-hud-border p-1 rounded-sm text-center">
              <div className="text-[9px] text-hud-mute">{['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][i]}</div>
              <div className={`font-mono text-[11px] ${s < 0.6 ? 'text-hud-danger' : s < 1.5 ? 'text-hud-warn' : 'text-hud-accent'}`}>
                {s.toFixed(1)}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between text-[10px] font-mono text-hud-mute uppercase tracking-widest">
        <span className="flex items-center gap-1">
          <Radio size={10} className="text-hud-accent" /> COMMS
        </span>
        <span>
          OK <span className="text-hud-accent2">{t.packetsOk}</span> · ERR <span className="text-hud-danger">{t.packetsErr}</span> · LAT {t.latencyMs.toFixed(0)}ms · {mode.toUpperCase()}
        </span>
      </div>
    </Panel>
  );
}
