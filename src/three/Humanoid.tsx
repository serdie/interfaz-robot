import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useRobot } from '../store/robot';

const DEG = Math.PI / 180;
const map = (v: number, min: number, max: number) => v - (min + max) / 2;

// InMoov ABS-plastic color palette
const PLASTIC = '#f4f2ec'; // warm ivory
const PLASTIC_SHADOW = '#d8d5cc';
const PLASTIC_DARK = '#adaaa2';
const METAL = '#3a3f45';
const METAL_DARK = '#23272b';
const CABLE = '#1a1a1a';

function PartBox(props: {
  size: [number, number, number];
  position?: [number, number, number];
  rotation?: [number, number, number];
  color?: string;
  metal?: number;
  rough?: number;
}) {
  const { size, position = [0, 0, 0], rotation = [0, 0, 0], color = PLASTIC, metal = 0.1, rough = 0.55 } = props;
  return (
    <mesh position={position} rotation={rotation} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} metalness={metal} roughness={rough} />
    </mesh>
  );
}

function Capsule(props: {
  radius: number;
  length: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  color?: string;
  metal?: number;
  rough?: number;
}) {
  const { radius, length, position = [0, 0, 0], rotation = [0, 0, 0], color = PLASTIC, metal = 0.1, rough = 0.55 } = props;
  return (
    <mesh position={position} rotation={rotation} castShadow receiveShadow>
      <capsuleGeometry args={[radius, length, 8, 16]} />
      <meshStandardMaterial color={color} metalness={metal} roughness={rough} />
    </mesh>
  );
}

function Cyl(props: {
  rt: number;
  rb?: number;
  h: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  color?: string;
  metal?: number;
  rough?: number;
}) {
  const { rt, rb = rt, h, position = [0, 0, 0], rotation = [0, 0, 0], color = PLASTIC, metal = 0.1, rough = 0.55 } = props;
  return (
    <mesh position={position} rotation={rotation} castShadow receiveShadow>
      <cylinderGeometry args={[rt, rb, h, 24]} />
      <meshStandardMaterial color={color} metalness={metal} roughness={rough} />
    </mesh>
  );
}

function Ball(props: {
  r: number;
  position?: [number, number, number];
  color?: string;
  metal?: number;
  rough?: number;
  emissive?: string;
  emissiveIntensity?: number;
}) {
  const { r, position = [0, 0, 0], color = PLASTIC, metal = 0.1, rough = 0.5, emissive, emissiveIntensity } = props;
  return (
    <mesh position={position} castShadow>
      <sphereGeometry args={[r, 24, 24]} />
      <meshStandardMaterial
        color={color}
        metalness={metal}
        roughness={rough}
        emissive={emissive ?? '#000000'}
        emissiveIntensity={emissiveIntensity ?? 0}
      />
    </mesh>
  );
}

// A rounded "plastic panel" — BoxGeometry chamfered via a smaller box behind
function Panel(props: {
  size: [number, number, number];
  position?: [number, number, number];
  rotation?: [number, number, number];
  color?: string;
}) {
  const { size, position, rotation, color = PLASTIC } = props;
  const [w, h, d] = size;
  return (
    <group position={position} rotation={rotation}>
      <PartBox size={[w, h, d]} color={color} />
      <PartBox size={[w * 0.98, h * 0.98, d * 1.05]} color={color} rough={0.7} metal={0.05} />
      {/* panel line inset */}
      <PartBox size={[w * 0.7, 0.005, d * 1.06]} position={[0, -h / 2 + 0.01, 0]} color={PLASTIC_SHADOW} />
    </group>
  );
}

function Finger({ angleDeg, base, length, dir }: { angleDeg: number; base: [number, number, number]; length: number; dir: 1 | -1 }) {
  const a = (angleDeg - 20) * DEG; // 20°..160° => 0..1.2 rad
  const seg = length / 3;
  return (
    <group position={base} rotation={[0, 0, dir * 0.02]}>
      <group rotation={[a * 0.45, 0, 0]}>
        <Capsule radius={0.018} length={seg * 0.9} position={[0, -seg / 2, 0]} color={PLASTIC} />
        {/* knuckle */}
        <Ball r={0.022} position={[0, 0, 0]} color={PLASTIC_SHADOW} />
        <group position={[0, -seg, 0]} rotation={[a * 0.55, 0, 0]}>
          <Capsule radius={0.016} length={seg * 0.85} position={[0, -seg / 2, 0]} color={PLASTIC} />
          <Ball r={0.019} position={[0, 0, 0]} color={PLASTIC_SHADOW} />
          <group position={[0, -seg, 0]} rotation={[a * 0.65, 0, 0]}>
            <Capsule radius={0.014} length={seg * 0.8} position={[0, -seg / 2, 0]} color={PLASTIC_DARK} />
            <Ball r={0.016} position={[0, 0, 0]} color={METAL} metal={0.6} rough={0.4} />
          </group>
        </group>
      </group>
    </group>
  );
}

function Hand({ side }: { side: 'L' | 'R' }) {
  const p = useRobot((s) => s.position);
  const dir = side === 'L' ? -1 : 1;
  const key = (n: string) => `hand_${side.toLowerCase()}_${n}`;
  return (
    <group>
      {/* palm / back plate */}
      <Panel size={[0.14, 0.17, 0.055]} position={[0, -0.08, 0]} color={PLASTIC} />
      {/* wrist plate */}
      <PartBox size={[0.13, 0.04, 0.06]} position={[0, 0.02, 0]} color={PLASTIC_SHADOW} />
      {/* knuckle ridge */}
      <PartBox size={[0.12, 0.015, 0.05]} position={[0, -0.15, 0.01]} color={PLASTIC_DARK} />
      {/* thumb */}
      <group position={[dir * 0.07, -0.05, 0.01]} rotation={[0, 0, dir * 0.7]}>
        <Finger angleDeg={p[key('thumb')] ?? 20} base={[0, 0, 0]} length={0.11} dir={dir as 1 | -1} />
      </group>
      {/* 4 fingers */}
      <Finger angleDeg={p[key('index')] ?? 20} base={[dir * 0.045, -0.17, 0.005]} length={0.12} dir={dir as 1 | -1} />
      <Finger angleDeg={p[key('middle')] ?? 20} base={[dir * 0.015, -0.18, 0.005]} length={0.13} dir={dir as 1 | -1} />
      <Finger angleDeg={p[key('ring')] ?? 20} base={[dir * -0.015, -0.175, 0.005]} length={0.115} dir={dir as 1 | -1} />
      <Finger angleDeg={p[key('pinky')] ?? 20} base={[dir * -0.045, -0.16, 0.005]} length={0.095} dir={dir as 1 | -1} />
    </group>
  );
}

function ShoulderAssembly({
  dir,
  accent,
  pitch,
  roll,
  yaw,
  elbow,
  wristRot,
  side,
}: {
  dir: 1 | -1;
  accent: string;
  pitch: number;
  roll: number;
  yaw: number;
  elbow: number;
  wristRot: number;
  side: 'L' | 'R';
}) {
  return (
    <group position={[dir * 0.3, 0.32, 0]} rotation={[pitch, yaw, dir * roll]}>
      {/* shoulder servo housing */}
      <Cyl rt={0.09} h={0.08} position={[dir * 0.04, 0, 0]} rotation={[0, 0, Math.PI / 2]} color={METAL_DARK} metal={0.6} rough={0.35} />
      {/* servo horn cap */}
      <Cyl rt={0.07} h={0.02} position={[dir * 0.095, 0, 0]} rotation={[0, 0, Math.PI / 2]} color={PLASTIC_SHADOW} />
      {/* shoulder dome */}
      <Ball r={0.085} color={PLASTIC} metal={0.08} rough={0.55} />
      <mesh position={[0, 0, 0.05]}>
        <ringGeometry args={[0.03, 0.045, 16]} />
        <meshBasicMaterial color={accent} />
      </mesh>
      {/* upper arm */}
      <group position={[0, -0.18, 0]}>
        <Capsule radius={0.065} length={0.22} position={[0, 0, 0]} color={PLASTIC} />
        {/* bicep servo block */}
        <PartBox size={[0.09, 0.08, 0.09]} position={[0, -0.11, 0.02]} color={PLASTIC_SHADOW} />
        {/* cable */}
        <Cyl rt={0.008} h={0.2} position={[dir * 0.07, -0.05, 0.04]} rotation={[0, 0, dir * 0.08]} color={CABLE} rough={0.9} metal={0.05} />
        {/* elbow */}
        <group position={[0, -0.2, 0]} rotation={[elbow, 0, 0]}>
          <Ball r={0.06} color={METAL} metal={0.5} rough={0.4} />
          <Cyl rt={0.065} h={0.04} rotation={[0, 0, Math.PI / 2]} color={PLASTIC_SHADOW} />
          {/* forearm */}
          <group position={[0, -0.13, 0]}>
            <Capsule radius={0.055} length={0.18} color={PLASTIC} />
            {/* forearm servo block */}
            <PartBox size={[0.08, 0.06, 0.08]} position={[0, -0.06, 0.015]} color={PLASTIC_SHADOW} />
            {/* wrist */}
            <group position={[0, -0.18, 0]} rotation={[0, wristRot, 0]}>
              <Cyl rt={0.055} h={0.03} color={METAL} metal={0.55} rough={0.4} />
              <Hand side={side} />
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}

function Leg({ dir, hip, knee, ankle }: { dir: 1 | -1; hip: number; knee: number; ankle: number }) {
  return (
    <group position={[dir * 0.11, -0.15, 0]}>
      {/* hip joint */}
      <Ball r={0.075} color={METAL_DARK} metal={0.6} rough={0.35} />
      <group rotation={[hip, 0, 0]}>
        {/* thigh */}
        <Capsule radius={0.07} length={0.38} position={[0, -0.23, 0]} color={PLASTIC} />
        <PartBox size={[0.1, 0.06, 0.1]} position={[0, -0.43, 0.01]} color={PLASTIC_SHADOW} />
        <group position={[0, -0.48, 0]} rotation={[-Math.abs(knee) * 1.1, 0, 0]}>
          <Ball r={0.07} color={METAL} metal={0.55} rough={0.4} />
          <Capsule radius={0.065} length={0.36} position={[0, -0.22, 0]} color={PLASTIC_SHADOW} />
          <group position={[0, -0.44, 0]} rotation={[ankle * 0.5, 0, 0]}>
            <Ball r={0.05} color={METAL_DARK} metal={0.6} />
            {/* foot */}
            <PartBox size={[0.14, 0.05, 0.28]} position={[0, -0.03, 0.06]} color={METAL_DARK} metal={0.4} rough={0.6} />
            <PartBox size={[0.12, 0.015, 0.25]} position={[0, -0.06, 0.06]} color={PLASTIC_SHADOW} />
          </group>
        </group>
      </group>
    </group>
  );
}

export function Humanoid() {
  const p = useRobot((s) => s.position);
  const mode = useRobot((s) => s.mode);
  const emergency = useRobot((s) => s.emergency);
  const ref = useRef<THREE.Group>(null);

  useFrame((_, dt) => {
    if (ref.current) {
      ref.current.position.y = Math.sin(performance.now() / 1400) * 0.008;
      ref.current.rotation.y += dt * 0.05 * (mode === 'autonomous' ? 1 : 0.3);
    }
  });

  const g = (id: string, d = 90) => p[id] ?? d;

  const headRoll = map(g('head_roll'), 40, 140) * DEG;
  const headPitch = map(g('head_pitch'), 40, 140) * DEG;
  const headYaw = map(g('head_yaw'), 20, 160) * DEG;
  const neckTilt = map(g('neck_tilt'), 40, 140) * DEG * 0.3;
  const eyeX = map(g('eye_x'), 60, 120) * DEG * 0.6;
  const eyeY = map(g('eye_y'), 60, 120) * DEG * 0.6;
  const jaw = ((g('jaw') - 10) / 70) * 0.45;
  const eyelidL = ((g('eyelid_l') - 40) / 110) * 0.5;
  const eyelidR = ((g('eyelid_r') - 40) / 110) * 0.5;

  const torsoYaw = map(g('torso_yaw'), 40, 140) * DEG;
  const torsoPitch = map(g('torso_pitch'), 60, 120) * DEG;
  const torsoRoll = map(g('torso_roll'), 60, 120) * DEG;

  const shL_p = map(g('shoulder_l_pitch'), 0, 180) * DEG;
  const shL_r = map(g('shoulder_l_roll'), 0, 140) * DEG;
  const shL_y = map(g('shoulder_l_yaw'), 0, 180) * DEG;
  const elL = map(g('elbow_l'), 0, 150) * DEG;
  const wrL = map(g('wrist_l_rot'), 0, 180) * DEG;

  const shR_p = map(g('shoulder_r_pitch'), 0, 180) * DEG;
  const shR_r = map(g('shoulder_r_roll'), 0, 140) * DEG;
  const shR_y = map(g('shoulder_r_yaw'), 0, 180) * DEG;
  const elR = map(g('elbow_r'), 0, 150) * DEG;
  const wrR = map(g('wrist_r_rot'), 0, 180) * DEG;

  const hipL = map(g('hip_l'), 40, 140) * DEG;
  const knL = map(g('knee_l'), 40, 140) * DEG;
  const anL = map(g('ankle_l'), 40, 140) * DEG;
  const hipR = map(g('hip_r'), 40, 140) * DEG;
  const knR = map(g('knee_r'), 40, 140) * DEG;
  const anR = map(g('ankle_r'), 40, 140) * DEG;

  const accent = emergency ? '#ff3b5c' : mode === 'autonomous' ? '#00ff9d' : '#00e5ff';

  return (
    <group ref={ref}>
      {/* pelvis / hips */}
      <group position={[0, 0.95, 0]} rotation={[torsoPitch * 0.3, torsoYaw * 0.3, torsoRoll * 0.3]}>
        <Panel size={[0.42, 0.22, 0.28]} color={PLASTIC} />
        {/* waist ring */}
        <Cyl rt={0.16} h={0.06} position={[0, 0.14, 0]} color={PLASTIC_SHADOW} />

        {/* spine / torso */}
        <group position={[0, 0.2, 0]} rotation={[torsoPitch * 0.5, torsoYaw * 0.7, torsoRoll * 0.5]}>
          {/* chest back */}
          <Panel size={[0.52, 0.44, 0.3]} position={[0, 0.2, -0.02]} color={PLASTIC} />
          {/* abdominal plate */}
          <Panel size={[0.34, 0.18, 0.02]} position={[0, 0.02, 0.16]} color={PLASTIC_SHADOW} />
          {/* left pec */}
          <Panel size={[0.22, 0.24, 0.03]} position={[-0.13, 0.3, 0.16]} color={PLASTIC} />
          {/* right pec */}
          <Panel size={[0.22, 0.24, 0.03]} position={[0.13, 0.3, 0.16]} color={PLASTIC} />
          {/* center sternum */}
          <PartBox size={[0.04, 0.28, 0.035]} position={[0, 0.3, 0.165]} color={PLASTIC_DARK} />
          {/* center orb (emblem) */}
          <mesh position={[0, 0.24, 0.185]}>
            <ringGeometry args={[0.035, 0.055, 24]} />
            <meshBasicMaterial color={accent} />
          </mesh>
          <Ball r={0.022} position={[0, 0.24, 0.19]} color="#0a0f14" emissive={accent} emissiveIntensity={1.8} />

          {/* shoulder collar / yoke */}
          <Cyl rt={0.16} rb={0.18} h={0.1} position={[0, 0.46, 0]} color={PLASTIC_SHADOW} />

          {/* neck */}
          <group position={[0, 0.55, 0]} rotation={[neckTilt, headYaw, 0]}>
            <Cyl rt={0.055} h={0.09} color={METAL} metal={0.55} rough={0.4} />
            <Cyl rt={0.07} h={0.02} position={[0, 0.05, 0]} color={PLASTIC_SHADOW} />

            {/* head */}
            <group position={[0, 0.14, 0]} rotation={[headPitch, 0, headRoll]}>
              {/* skull dome */}
              <Ball r={0.14} position={[0, 0.04, -0.01]} color={PLASTIC} metal={0.08} rough={0.55} />
              <Ball r={0.13} position={[0, 0.04, 0.02]} color={PLASTIC_SHADOW} metal={0.05} rough={0.65} />
              {/* face plate (dark mask) */}
              <group position={[0, -0.01, 0.1]}>
                <PartBox size={[0.2, 0.2, 0.06]} color={METAL_DARK} metal={0.4} rough={0.35} />
                {/* eyes socket frame */}
                <PartBox size={[0.19, 0.05, 0.005]} position={[0, 0.03, 0.034]} color={METAL} metal={0.7} rough={0.25} />
                {/* eyes */}
                <group position={[0, 0.03, 0.035]} rotation={[eyeY, eyeX, 0]}>
                  <Ball r={0.028} position={[-0.05, 0, 0]} color="#0a0f14" emissive={accent} emissiveIntensity={2.2} rough={0.1} />
                  <Ball r={0.028} position={[0.05, 0, 0]} color="#0a0f14" emissive={accent} emissiveIntensity={2.2} rough={0.1} />
                  {/* pupils */}
                  <Ball r={0.011} position={[-0.05, 0, 0.025]} color="#ffffff" emissive="#ffffff" emissiveIntensity={1.5} />
                  <Ball r={0.011} position={[0.05, 0, 0.025]} color="#ffffff" emissive="#ffffff" emissiveIntensity={1.5} />
                </group>
                {/* eyelids */}
                <PartBox size={[0.09, 0.03, 0.008]} position={[-0.05, 0.055 - eyelidL * 0.05, 0.036]} color={METAL_DARK} />
                <PartBox size={[0.09, 0.03, 0.008]} position={[0.05, 0.055 - eyelidR * 0.05, 0.036]} color={METAL_DARK} />
                {/* jaw */}
                <group position={[0, -0.08, -0.02]} rotation={[jaw, 0, 0]}>
                  <PartBox size={[0.16, 0.05, 0.08]} position={[0, -0.02, 0.03]} color={PLASTIC_SHADOW} />
                  <PartBox size={[0.13, 0.015, 0.08]} position={[0, -0.045, 0.03]} color={PLASTIC_DARK} />
                </group>
                {/* grill / mouth slits */}
                <PartBox size={[0.11, 0.006, 0.005]} position={[0, -0.04, 0.034]} color="#000000" />
              </group>
              {/* ear / antenna L */}
              <group position={[-0.14, 0.02, 0.02]}>
                <Cyl rt={0.018} h={0.06} rotation={[0, 0, Math.PI / 2]} color={PLASTIC_SHADOW} />
                <Ball r={0.022} position={[-0.04, 0, 0]} color={METAL} metal={0.5} />
              </group>
              <group position={[0.14, 0.02, 0.02]}>
                <Cyl rt={0.018} h={0.06} rotation={[0, 0, Math.PI / 2]} color={PLASTIC_SHADOW} />
                <Ball r={0.022} position={[0.04, 0, 0]} color={METAL} metal={0.5} />
              </group>
              {/* top antenna */}
              <Cyl rt={0.006} h={0.08} position={[0, 0.2, -0.02]} color={METAL_DARK} metal={0.6} />
              <Ball
                r={0.018}
                position={[0, 0.25, -0.02]}
                color={accent}
                emissive={accent}
                emissiveIntensity={3}
                metal={0.3}
                rough={0.4}
              />
              {/* back skull panel lines */}
              <PartBox size={[0.22, 0.006, 0.22]} position={[0, 0.05, -0.02]} color={PLASTIC_SHADOW} />
              <PartBox size={[0.006, 0.22, 0.22]} position={[0, 0.05, -0.02]} color={PLASTIC_SHADOW} />
            </group>
          </group>

          {/* shoulders & arms */}
          <ShoulderAssembly
            dir={-1}
            accent={accent}
            pitch={shL_p}
            roll={shL_r}
            yaw={shL_y}
            elbow={elL}
            wristRot={wrL}
            side="L"
          />
          <ShoulderAssembly
            dir={1}
            accent={accent}
            pitch={shR_p}
            roll={shR_r}
            yaw={shR_y}
            elbow={elR}
            wristRot={wrR}
            side="R"
          />
        </group>

        {/* legs */}
        <Leg dir={-1} hip={hipL} knee={knL} ankle={anL} />
        <Leg dir={1} hip={hipR} knee={knR} ankle={anR} />
      </group>

      {/* ground shadow disc */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]} receiveShadow>
        <circleGeometry args={[0.8, 48]} />
        <meshBasicMaterial color="#000000" opacity={0.35} transparent />
      </mesh>
    </group>
  );
}
