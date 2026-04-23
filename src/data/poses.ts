import { SERVOS } from './servos';

export type PoseMap = Record<string, number>;

function home(): PoseMap {
  return Object.fromEntries(SERVOS.map((s) => [s.id, s.home]));
}

function set(base: PoseMap, overrides: PoseMap): PoseMap {
  return { ...base, ...overrides };
}

export const POSES: { id: string; label: string; description: string; values: PoseMap }[] = [
  {
    id: 'home',
    label: 'Home',
    description: 'Postura neutra de inicio. Todos los servos a su posición nominal.',
    values: home(),
  },
  {
    id: 'wave',
    label: 'Saludo',
    description: 'Brazo derecho en alto. Mano abierta. Cabeza girada hacia el objetivo.',
    values: set(home(), {
      shoulder_r_pitch: 140,
      shoulder_r_roll: 60,
      elbow_r: 30,
      hand_r_thumb: 0,
      hand_r_index: 0,
      hand_r_middle: 0,
      hand_r_ring: 0,
      hand_r_pinky: 0,
      head_yaw: 110,
      jaw: 30,
    }),
  },
  {
    id: 'point',
    label: 'Apuntar',
    description: 'Brazo derecho extendido. Dedo índice apuntando al frente.',
    values: set(home(), {
      shoulder_r_pitch: 110,
      shoulder_r_roll: 20,
      elbow_r: 160,
      hand_r_thumb: 120,
      hand_r_index: 0,
      hand_r_middle: 160,
      hand_r_ring: 160,
      hand_r_pinky: 160,
    }),
  },
  {
    id: 'fist',
    label: 'Puño',
    description: 'Manos cerradas en puño.',
    values: set(home(), {
      hand_l_thumb: 160,
      hand_l_index: 160,
      hand_l_middle: 160,
      hand_l_ring: 160,
      hand_l_pinky: 160,
      hand_r_thumb: 160,
      hand_r_index: 160,
      hand_r_middle: 160,
      hand_r_ring: 160,
      hand_r_pinky: 160,
    }),
  },
  {
    id: 'open',
    label: 'Manos abiertas',
    description: 'Palmas extendidas. Dedos totalmente abiertos.',
    values: set(home(), {
      hand_l_thumb: 0,
      hand_l_index: 0,
      hand_l_middle: 0,
      hand_l_ring: 0,
      hand_l_pinky: 0,
      hand_r_thumb: 0,
      hand_r_index: 0,
      hand_r_middle: 0,
      hand_r_ring: 0,
      hand_r_pinky: 0,
    }),
  },
  {
    id: 'rest',
    label: 'Reposo',
    description: 'Brazos relajados pegados al torso.',
    values: set(home(), {
      shoulder_l_pitch: 10,
      shoulder_r_pitch: 10,
      elbow_l: 60,
      elbow_r: 60,
    }),
  },
  {
    id: 'think',
    label: 'Pensativo',
    description: 'Mano derecha hacia la mandíbula. Cabeza ligeramente inclinada.',
    values: set(home(), {
      shoulder_r_pitch: 120,
      shoulder_r_roll: 80,
      elbow_r: 140,
      head_roll: 105,
      head_pitch: 75,
    }),
  },
  {
    id: 'alert',
    label: 'Alerta',
    description: 'Postura erguida. Torso rígido. Ojos abiertos.',
    values: set(home(), {
      torso_pitch: 100,
      head_pitch: 100,
      eyelid_l: 150,
      eyelid_r: 150,
      shoulder_l_pitch: 25,
      shoulder_r_pitch: 25,
    }),
  },
  {
    id: 'scan',
    label: 'Escaneo',
    description: 'Barrido de cabeza y torso para escaneo ambiental 360º.',
    values: set(home(), {
      head_yaw: 150,
      torso_yaw: 110,
      eye_x: 110,
    }),
  },
];

export const POSE_BY_ID = Object.fromEntries(POSES.map((p) => [p.id, p]));
