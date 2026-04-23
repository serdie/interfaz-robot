import { create } from 'zustand';
import { SERVOS } from '../data/servos';
import { POSES } from '../data/poses';
import type { PoseMap } from '../data/poses';

export type RobotMode = 'manual' | 'auto' | 'autonomous' | 'vr';
export type ConnectionState = 'connected' | 'connecting' | 'disconnected' | 'simulated';

export interface LogEntry {
  t: number;
  level: 'info' | 'warn' | 'err' | 'ok';
  src: string;
  msg: string;
}

export interface Detection {
  id: string;
  label: string;
  conf: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ChatMsg {
  id: string;
  role: 'user' | 'robot' | 'sys';
  text: string;
  t: number;
}

export interface Telemetry {
  cpu: number;
  ram: number;
  temp: number;
  battery: number;
  current: number;
  voltage: number;
  uptime: number;
  latencyMs: number;
  packetsOk: number;
  packetsErr: number;
}

export interface GeoState {
  lat: number | null;
  lon: number | null;
  acc: number | null;
  alt: number | null;
  heading: number | null;
  speed: number | null;
  label: string;
}

export interface SensorState {
  imu: { pitch: number; roll: number; yaw: number };
  sonar: number[]; // 8 directions (meters)
  lidar: number[]; // 36 rays (meters)
  micLevel: number;
  camActive: boolean;
  micActive: boolean;
  faces: number;
  objects: Detection[];
  speechFinal: string;
  speechInterim: string;
}

export interface MissionStep {
  id: string;
  label: string;
  status: 'pending' | 'running' | 'done' | 'error';
}

export interface Mission {
  id: string;
  title: string;
  status: 'idle' | 'running' | 'paused' | 'done' | 'error';
  steps: MissionStep[];
  startedAt?: number;
}

interface RobotState {
  // core
  connection: ConnectionState;
  mode: RobotMode;
  emergency: boolean;
  speed: number; // 0..1 global speed multiplier
  compliance: number; // 0..1 (virtual stiffness inversely)
  // servo targets & positions (0..180)
  target: Record<string, number>;
  position: Record<string, number>;
  enabled: Record<string, boolean>;
  // telemetry
  telemetry: Telemetry;
  sensors: SensorState;
  geo: GeoState;
  // logs
  logs: LogEntry[];
  // chat / AI
  chat: ChatMsg[];
  autonomyLevel: number; // 0..1
  aiThinking: boolean;
  // integrations mock
  integrations: {
    maps: boolean;
    drive: boolean;
    github: boolean;
    twitter: boolean;
    instagram: boolean;
  };
  // missions
  missions: Mission[];
  activeMissionId: string | null;
  // poses
  currentPoseId: string | null;

  // actions
  setMode(mode: RobotMode): void;
  toggleEmergency(): void;
  setSpeed(v: number): void;
  setCompliance(v: number): void;
  setTarget(id: string, v: number): void;
  setTargetsBulk(map: PoseMap): void;
  applyPose(poseId: string): void;
  homeAll(): void;
  randomize(): void;
  tick(dt: number): void;
  log(level: LogEntry['level'], src: string, msg: string): void;
  setConnection(c: ConnectionState): void;
  setAutonomy(v: number): void;
  pushChat(m: Omit<ChatMsg, 'id' | 't'>): void;
  setSensor<K extends keyof SensorState>(key: K, value: SensorState[K]): void;
  setGeo(g: Partial<GeoState>): void;
  toggleIntegration(key: keyof RobotState['integrations']): void;
  startMission(id: string): void;
  advanceMission(): void;
  abortMission(): void;
  setAiThinking(v: boolean): void;
}

const initialTargets: Record<string, number> = Object.fromEntries(SERVOS.map((s) => [s.id, s.home]));
const initialEnabled: Record<string, boolean> = Object.fromEntries(SERVOS.map((s) => [s.id, true]));

const uid = () => Math.random().toString(36).slice(2, 10);

const DEFAULT_MISSIONS: Mission[] = [
  {
    id: 'mission_patrol',
    title: 'Patrulla perimetral',
    status: 'idle',
    steps: [
      { id: uid(), label: 'Inicializar sensores', status: 'pending' },
      { id: uid(), label: 'Escaneo 360º del entorno', status: 'pending' },
      { id: uid(), label: 'Detección de objetos y caras', status: 'pending' },
      { id: uid(), label: 'Ruta waypoint A → B → C', status: 'pending' },
      { id: uid(), label: 'Reporte al operador', status: 'pending' },
    ],
  },
  {
    id: 'mission_greet',
    title: 'Recepción de visitantes',
    status: 'idle',
    steps: [
      { id: uid(), label: 'Detección facial activa', status: 'pending' },
      { id: uid(), label: 'Postura: saludo', status: 'pending' },
      { id: uid(), label: 'Diálogo de bienvenida (TTS)', status: 'pending' },
      { id: uid(), label: 'Registro del encuentro', status: 'pending' },
    ],
  },
  {
    id: 'mission_inspect',
    title: 'Inspección y dictado',
    status: 'idle',
    steps: [
      { id: uid(), label: 'Cámara al objetivo', status: 'pending' },
      { id: uid(), label: 'OCR + análisis', status: 'pending' },
      { id: uid(), label: 'Informe a Drive', status: 'pending' },
      { id: uid(), label: 'Publicación en feed interno', status: 'pending' },
    ],
  },
];

export const useRobot = create<RobotState>((set, get) => ({
  connection: 'simulated',
  mode: 'manual',
  emergency: false,
  speed: 0.7,
  compliance: 0.4,
  target: { ...initialTargets },
  position: { ...initialTargets },
  enabled: initialEnabled,
  telemetry: {
    cpu: 18,
    ram: 42,
    temp: 37,
    battery: 86,
    current: 2.4,
    voltage: 12.1,
    uptime: 0,
    latencyMs: 14,
    packetsOk: 0,
    packetsErr: 0,
  },
  sensors: {
    imu: { pitch: 0, roll: 0, yaw: 0 },
    sonar: Array.from({ length: 8 }, () => 1.5 + Math.random() * 2),
    lidar: Array.from({ length: 36 }, () => 2 + Math.random() * 3),
    micLevel: 0,
    camActive: false,
    micActive: false,
    faces: 0,
    objects: [],
    speechFinal: '',
    speechInterim: '',
  },
  geo: { lat: null, lon: null, acc: null, alt: null, heading: null, speed: null, label: 'Sin señal' },
  logs: [
    { t: Date.now(), level: 'ok', src: 'BOOT', msg: 'Sistema INMOOV-C2 inicializado.' },
    { t: Date.now(), level: 'info', src: 'SIM', msg: 'Modo simulación activo. Sin hardware físico conectado.' },
  ],
  chat: [
    {
      id: uid(),
      role: 'sys',
      t: Date.now(),
      text: 'Protocolo ATLAS-IA cargado. Autonomía parcial. Listo para recibir órdenes.',
    },
  ],
  autonomyLevel: 0.4,
  aiThinking: false,
  integrations: { maps: true, drive: true, github: true, twitter: false, instagram: false },
  missions: DEFAULT_MISSIONS,
  activeMissionId: null,
  currentPoseId: 'home',

  setMode(mode) {
    set({ mode });
    get().log('info', 'MODE', `Modo cambiado a ${mode.toUpperCase()}`);
  },
  toggleEmergency() {
    const e = !get().emergency;
    set({ emergency: e });
    get().log(e ? 'err' : 'ok', 'E-STOP', e ? 'PARADA DE EMERGENCIA activada.' : 'Emergencia liberada.');
  },
  setSpeed(v) {
    set({ speed: Math.max(0, Math.min(1, v)) });
  },
  setCompliance(v) {
    set({ compliance: Math.max(0, Math.min(1, v)) });
  },
  setTarget(id, v) {
    set((s) => ({ target: { ...s.target, [id]: v } }));
  },
  setTargetsBulk(map) {
    set((s) => ({ target: { ...s.target, ...map } }));
  },
  applyPose(poseId) {
    const p = POSES.find((x) => x.id === poseId);
    if (!p) return;
    set((s) => ({ target: { ...s.target, ...p.values }, currentPoseId: poseId }));
    get().log('ok', 'POSE', `Aplicando postura "${p.label}".`);
  },
  homeAll() {
    const home: PoseMap = Object.fromEntries(SERVOS.map((s) => [s.id, s.home]));
    set((s) => ({ target: { ...s.target, ...home }, currentPoseId: 'home' }));
    get().log('info', 'MOTION', 'Home ALL enviado.');
  },
  randomize() {
    const r: PoseMap = Object.fromEntries(
      SERVOS.map((s) => [s.id, Math.round(s.min + Math.random() * (s.max - s.min))]),
    );
    set((s) => ({ target: { ...s.target, ...r }, currentPoseId: null }));
    get().log('warn', 'DEMO', 'Randomización de servos aplicada.');
  },
  tick(dt) {
    const { target, position, enabled, speed, emergency, telemetry, mode, sensors } = get();
    const k = emergency ? 0 : 2 + speed * 8; // rad/s-ish approach
    const np: Record<string, number> = { ...position };
    let active = 0;
    for (const id in target) {
      const t = target[id];
      const p = position[id];
      if (!enabled[id]) {
        np[id] = p;
        continue;
      }
      const diff = t - p;
      if (Math.abs(diff) > 0.01) active++;
      np[id] = p + diff * Math.min(1, k * dt);
    }
    // telemetry simulate
    const cpuTarget = 12 + active * 0.8 + (mode === 'autonomous' ? 25 : 0) + (sensors.camActive ? 10 : 0) + (sensors.micActive ? 6 : 0);
    const ramTarget = 38 + (sensors.camActive ? 8 : 0) + (mode === 'autonomous' ? 14 : 0);
    const tempTarget = 34 + active * 0.2 + (mode === 'autonomous' ? 4 : 0);
    const batteryDrop = (active * 0.0003 + (mode === 'autonomous' ? 0.002 : 0.0008)) * dt;
    const currentTarget = 0.8 + active * 0.08 + (mode === 'autonomous' ? 1.2 : 0.2);
    const sonar = sensors.sonar.map((v) => Math.max(0.2, Math.min(6, v + (Math.random() - 0.5) * 0.1)));
    const lidar = sensors.lidar.map((v) => Math.max(0.3, Math.min(8, v + (Math.random() - 0.5) * 0.15)));
    set({
      position: np,
      telemetry: {
        ...telemetry,
        cpu: telemetry.cpu + (cpuTarget - telemetry.cpu) * Math.min(1, dt * 0.9),
        ram: telemetry.ram + (ramTarget - telemetry.ram) * Math.min(1, dt * 0.6),
        temp: telemetry.temp + (tempTarget - telemetry.temp) * Math.min(1, dt * 0.4),
        battery: Math.max(0, telemetry.battery - batteryDrop),
        current: telemetry.current + (currentTarget - telemetry.current) * Math.min(1, dt * 2),
        voltage: 11.8 + Math.random() * 0.4,
        uptime: telemetry.uptime + dt,
        latencyMs: 10 + Math.random() * 12,
        packetsOk: telemetry.packetsOk + 1,
        packetsErr: telemetry.packetsErr + (Math.random() < 0.003 ? 1 : 0),
      },
      sensors: {
        ...sensors,
        sonar,
        lidar,
        imu: {
          pitch: (np.torso_pitch ?? 90) - 90,
          roll: (np.torso_roll ?? 90) - 90,
          yaw: (np.torso_yaw ?? 90) - 90,
        },
      },
    });
  },
  log(level, src, msg) {
    set((s) => ({ logs: [...s.logs.slice(-199), { t: Date.now(), level, src, msg }] }));
  },
  setConnection(c) {
    set({ connection: c });
  },
  setAutonomy(v) {
    set({ autonomyLevel: Math.max(0, Math.min(1, v)) });
  },
  pushChat(m) {
    set((s) => ({ chat: [...s.chat.slice(-99), { ...m, id: uid(), t: Date.now() }] }));
  },
  setSensor(key, value) {
    set((s) => ({ sensors: { ...s.sensors, [key]: value } }));
  },
  setGeo(g) {
    set((s) => ({ geo: { ...s.geo, ...g } }));
  },
  toggleIntegration(key) {
    set((s) => ({ integrations: { ...s.integrations, [key]: !s.integrations[key] } }));
    get().log('info', 'NET', `Integración "${key}" ${get().integrations[key] ? 'activa' : 'desactivada'}.`);
  },
  startMission(id) {
    const missions = get().missions.map((m) =>
      m.id === id
        ? { ...m, status: 'running' as const, startedAt: Date.now(), steps: m.steps.map((s, i) => ({ ...s, status: i === 0 ? ('running' as const) : ('pending' as const) })) }
        : m,
    );
    set({ missions, activeMissionId: id, mode: 'autonomous' });
    get().log('ok', 'MISSION', `Misión "${missions.find((x) => x.id === id)?.title}" iniciada.`);
  },
  advanceMission() {
    const { activeMissionId, missions } = get();
    if (!activeMissionId) return;
    const updated = missions.map((m) => {
      if (m.id !== activeMissionId) return m;
      const idx = m.steps.findIndex((s) => s.status === 'running');
      if (idx < 0) return m;
      const steps = m.steps.slice();
      steps[idx] = { ...steps[idx], status: 'done' };
      if (idx + 1 < steps.length) {
        steps[idx + 1] = { ...steps[idx + 1], status: 'running' };
        return { ...m, steps };
      }
      return { ...m, steps, status: 'done' as const };
    });
    const active = updated.find((m) => m.id === activeMissionId);
    set({
      missions: updated,
      activeMissionId: active?.status === 'done' ? null : activeMissionId,
      mode: active?.status === 'done' ? 'auto' : get().mode,
    });
  },
  abortMission() {
    const { activeMissionId } = get();
    if (!activeMissionId) return;
    set((s) => ({
      missions: s.missions.map((m) => (m.id === activeMissionId ? { ...m, status: 'idle', steps: m.steps.map((x) => ({ ...x, status: 'pending' })) } : m)),
      activeMissionId: null,
    }));
    get().log('warn', 'MISSION', 'Misión abortada.');
  },
  setAiThinking(v) {
    set({ aiThinking: v });
  },
}));
