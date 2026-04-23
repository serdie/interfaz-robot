import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useRobot } from '../store/robot';

const DEG = Math.PI / 180;
const map = (v: number, min: number, max: number) => v - (min + max) / 2;

interface JointProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  children?: React.ReactNode;
}

function Joint({ position = [0, 0, 0], rotation = [0, 0, 0], children }: JointProps) {
  return (
    <group position={position} rotation={rotation}>
      {children}
    </group>
  );
}

function Box(props: { size: [number, number, number]; position?: [number, number, number]; color?: string; metal?: number; rough?: number }) {
  const { size, position = [0, 0, 0], color = '#cfd8dc', metal = 0.6, rough = 0.35 } = props;
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} metalness={metal} roughness={rough} />
    </mesh>
  );
}

function Sphere(props: { r: number; position?: [number, number, number]; color?: string; metal?: number; rough?: number; emissive?: string; emissiveIntensity?: number }) {
  const { r, position = [0, 0, 0], color = '#cfd8dc', metal = 0.6, rough = 0.3, emissive, emissiveIntensity } = props;
  return (
    <mesh position={position} castShadow>
      <sphereGeometry args={[r, 24, 24]} />
      <meshStandardMaterial color={color} metalness={metal} roughness={rough} emissive={emissive} emissiveIntensity={emissiveIntensity} />
    </mesh>
  );
}

function Finger({ angleDeg, base, dir }: { angleDeg: number; base: [number, number, number]; dir: 1 | -1 }) {
  const a = (angleDeg - 90) * DEG;
  return (
    <group position={base} rotation={[0, 0, dir * 0.05]}>
      <group rotation={[a * 0.6, 0, 0]}>
        <Box size={[0.04, 0.1, 0.035]} position={[0, -0.05, 0]} color="#b0bec5" />
        <group position={[0, -0.1, 0]} rotation={[a * 0.8, 0, 0]}>
          <Box size={[0.035, 0.08, 0.03]} position={[0, -0.04, 0]} color="#90a4ae" />
          <group position={[0, -0.08, 0]} rotation={[a * 0.9, 0, 0]}>
            <Box size={[0.03, 0.06, 0.028]} position={[0, -0.03, 0]} color="#78909c" />
          </group>
        </group>
      </group>
    </group>
  );
}

function Hand({ side, pos }: { side: 'L' | 'R'; pos: [number, number, number] }) {
  const p = useRobot((s) => s.position);
  const dir = side === 'L' ? -1 : 1;
  const key = (n: string) => `hand_${side.toLowerCase()}_${n}`;
  return (
    <group position={pos}>
      <Box size={[0.17, 0.22, 0.07]} position={[0, -0.05, 0]} color="#b0bec5" />
      {/* Fingers */}
      <Finger angleDeg={p[key('thumb')] ?? 20} base={[dir * 0.09, 0.02, 0.02]} dir={dir as 1 | -1} />
      <Finger angleDeg={p[key('index')] ?? 20} base={[dir * 0.06, -0.13, 0]} dir={dir as 1 | -1} />
      <Finger angleDeg={p[key('middle')] ?? 20} base={[dir * 0.02, -0.14, 0]} dir={dir as 1 | -1} />
      <Finger angleDeg={p[key('ring')] ?? 20} base={[dir * -0.02, -0.13, 0]} dir={dir as 1 | -1} />
      <Finger angleDeg={p[key('pinky')] ?? 20} base={[dir * -0.06, -0.12, 0]} dir={dir as 1 | -1} />
    </group>
  );
}

export function Humanoid() {
  const p = useRobot((s) => s.position);
  const mode = useRobot((s) => s.mode);
  const emergency = useRobot((s) => s.emergency);
  const ref = useRef<THREE.Group>(null);

  useFrame((_, dt) => {
    // subtle idle sway
    if (ref.current) {
      ref.current.position.y = 0 + Math.sin(performance.now() / 1400) * 0.01;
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
      {/* pelvis */}
      <group position={[0, 0.9, 0]} rotation={[torsoPitch * 0.3, torsoYaw * 0.3, torsoRoll * 0.3]}>
        <Box size={[0.5, 0.25, 0.3]} color="#546e7a" />
        {/* spine */}
        <group position={[0, 0.25, 0]} rotation={[torsoPitch * 0.5, torsoYaw * 0.7, torsoRoll * 0.5]}>
          <Box size={[0.55, 0.45, 0.32]} position={[0, 0.2, 0]} color="#78909c" />
          {/* chest emblem */}
          <mesh position={[0, 0.25, 0.17]}>
            <ringGeometry args={[0.04, 0.07, 24]} />
            <meshBasicMaterial color={accent} />
          </mesh>
          {/* neck + head */}
          <group position={[0, 0.55, 0]} rotation={[neckTilt, headYaw, 0]}>
            <Box size={[0.1, 0.1, 0.1]} color="#37474f" />
            <group position={[0, 0.15, 0]} rotation={[headPitch, 0, headRoll]}>
              {/* skull */}
              <Sphere r={0.17} color="#eceff1" metal={0.3} rough={0.5} />
              {/* face plate */}
              <Box size={[0.26, 0.2, 0.02]} position={[0, -0.02, 0.16]} color="#263238" rough={0.2} />
              {/* eyes */}
              <group position={[0, 0.03, 0.17]} rotation={[eyeY, eyeX, 0]}>
                <Sphere r={0.04} position={[-0.06, 0, 0]} color="#ffffff" emissive={accent} emissiveIntensity={2} />
                <Sphere r={0.04} position={[0.06, 0, 0]} color="#ffffff" emissive={accent} emissiveIntensity={2} />
                <Sphere r={0.018} position={[-0.06, 0, 0.035]} color="#021b2a" emissive="#0099cc" emissiveIntensity={0.4} />
                <Sphere r={0.018} position={[0.06, 0, 0.035]} color="#021b2a" emissive="#0099cc" emissiveIntensity={0.4} />
              </group>
              {/* eyelids */}
              <Box size={[0.1, 0.04, 0.01]} position={[-0.06, 0.05 + eyelidL * 0.06, 0.195]} color="#37474f" />
              <Box size={[0.1, 0.04, 0.01]} position={[0.06, 0.05 + eyelidR * 0.06, 0.195]} color="#37474f" />
              {/* jaw */}
              <group position={[0, -0.1, 0.08]} rotation={[jaw, 0, 0]}>
                <Box size={[0.18, 0.06, 0.1]} color="#b0bec5" />
              </group>
              {/* antenna */}
              <Box size={[0.008, 0.12, 0.008]} position={[0, 0.22, 0]} color="#90a4ae" />
              <Sphere r={0.015} position={[0, 0.28, 0]} color={accent} emissive={accent} emissiveIntensity={3} metal={0.2} rough={0.4} />
            </group>
          </group>
          {/* shoulders */}
          <group position={[-0.28, 0.35, 0]} rotation={[shL_p, shL_y, shL_r]}>
            <Sphere r={0.07} color="#455a64" />
            <group position={[0, -0.2, 0]}>
              <Box size={[0.1, 0.35, 0.1]} position={[0, -0.1, 0]} color="#b0bec5" />
              <group position={[0, -0.3, 0]} rotation={[elL, 0, 0]}>
                <Sphere r={0.06} color="#455a64" />
                <Box size={[0.09, 0.3, 0.09]} position={[0, -0.15, 0]} color="#b0bec5" />
                <group position={[0, -0.3, 0]} rotation={[0, wrL, 0]}>
                  <Sphere r={0.055} color="#455a64" />
                  <Hand side="L" pos={[0, -0.05, 0]} />
                </group>
              </group>
            </group>
          </group>
          <group position={[0.28, 0.35, 0]} rotation={[shR_p, shR_y, -shR_r]}>
            <Sphere r={0.07} color="#455a64" />
            <group position={[0, -0.2, 0]}>
              <Box size={[0.1, 0.35, 0.1]} position={[0, -0.1, 0]} color="#b0bec5" />
              <group position={[0, -0.3, 0]} rotation={[elR, 0, 0]}>
                <Sphere r={0.06} color="#455a64" />
                <Box size={[0.09, 0.3, 0.09]} position={[0, -0.15, 0]} color="#b0bec5" />
                <group position={[0, -0.3, 0]} rotation={[0, wrR, 0]}>
                  <Sphere r={0.055} color="#455a64" />
                  <Hand side="R" pos={[0, -0.05, 0]} />
                </group>
              </group>
            </group>
          </group>
        </group>
        {/* legs */}
        <group position={[-0.14, -0.15, 0]} rotation={[hipL, 0, 0]}>
          <Sphere r={0.08} color="#455a64" />
          <Box size={[0.13, 0.45, 0.13]} position={[0, -0.24, 0]} color="#b0bec5" />
          <group position={[0, -0.5, 0]} rotation={[-knL * 1.1, 0, 0]}>
            <Sphere r={0.07} color="#455a64" />
            <Box size={[0.12, 0.45, 0.12]} position={[0, -0.24, 0]} color="#b0bec5" />
            <group position={[0, -0.5, 0]} rotation={[anL * 0.6, 0, 0]}>
              <Box size={[0.16, 0.06, 0.28]} position={[0, -0.03, 0.05]} color="#263238" />
            </group>
          </group>
        </group>
        <group position={[0.14, -0.15, 0]} rotation={[hipR, 0, 0]}>
          <Sphere r={0.08} color="#455a64" />
          <Box size={[0.13, 0.45, 0.13]} position={[0, -0.24, 0]} color="#b0bec5" />
          <group position={[0, -0.5, 0]} rotation={[-knR * 1.1, 0, 0]}>
            <Sphere r={0.07} color="#455a64" />
            <Box size={[0.12, 0.45, 0.12]} position={[0, -0.24, 0]} color="#b0bec5" />
            <group position={[0, -0.5, 0]} rotation={[anR * 0.6, 0, 0]}>
              <Box size={[0.16, 0.06, 0.28]} position={[0, -0.03, 0.05]} color="#263238" />
            </group>
          </group>
        </group>
      </group>
      {/* platform */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} receiveShadow>
        <circleGeometry args={[1.4, 64]} />
        <meshStandardMaterial color="#0a1220" metalness={0.2} roughness={0.6} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.499, 0]}>
        <ringGeometry args={[1.2, 1.22, 64]} />
        <meshBasicMaterial color={accent} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.498, 0]}>
        <ringGeometry args={[0.8, 0.81, 64]} />
        <meshBasicMaterial color={accent} transparent opacity={0.4} />
      </mesh>
      <Joint />
    </group>
  );
}
