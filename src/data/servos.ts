// InMoov servo map — based on https://inmoov.fr/ electronics layout.
// Angles are normalized to 0..180 deg (standard hobby servo range).

export type ServoSide = 'L' | 'R' | 'C';
export type ServoGroup =
  | 'head'
  | 'eyes'
  | 'jaw'
  | 'neck'
  | 'shoulder'
  | 'arm'
  | 'wrist'
  | 'hand'
  | 'torso'
  | 'leg';

export interface ServoDef {
  id: string;
  label: string;
  group: ServoGroup;
  side: ServoSide;
  min: number;
  max: number;
  home: number;
  pin?: number; // reference pin on Arduino / Nervo board
  board?: string;
}

export const SERVOS: ServoDef[] = [
  // Head / Face
  { id: 'head_roll', label: 'Head Roll', group: 'head', side: 'C', min: 40, max: 140, home: 90, pin: 12, board: 'NERVO-HEAD' },
  { id: 'head_pitch', label: 'Head Pitch', group: 'head', side: 'C', min: 40, max: 140, home: 90, pin: 13, board: 'NERVO-HEAD' },
  { id: 'head_yaw', label: 'Head Yaw', group: 'neck', side: 'C', min: 20, max: 160, home: 90, pin: 11, board: 'NERVO-HEAD' },
  { id: 'neck_tilt', label: 'Neck Tilt', group: 'neck', side: 'C', min: 40, max: 140, home: 90, pin: 10, board: 'NERVO-HEAD' },

  // Eyes
  { id: 'eye_x', label: 'Eyes X', group: 'eyes', side: 'C', min: 60, max: 120, home: 90, pin: 22, board: 'NERVO-HEAD' },
  { id: 'eye_y', label: 'Eyes Y', group: 'eyes', side: 'C', min: 60, max: 120, home: 90, pin: 24, board: 'NERVO-HEAD' },
  { id: 'eyelid_l', label: 'Eyelid L', group: 'eyes', side: 'L', min: 30, max: 150, home: 40, pin: 26, board: 'NERVO-HEAD' },
  { id: 'eyelid_r', label: 'Eyelid R', group: 'eyes', side: 'R', min: 30, max: 150, home: 40, pin: 28, board: 'NERVO-HEAD' },

  // Jaw
  { id: 'jaw', label: 'Jaw', group: 'jaw', side: 'C', min: 10, max: 80, home: 10, pin: 30, board: 'NERVO-HEAD' },

  // Shoulders
  { id: 'shoulder_l_pitch', label: 'Shoulder L Pitch', group: 'shoulder', side: 'L', min: 0, max: 180, home: 30, pin: 2, board: 'NERVO-L' },
  { id: 'shoulder_l_roll', label: 'Shoulder L Roll', group: 'shoulder', side: 'L', min: 0, max: 140, home: 20, pin: 3, board: 'NERVO-L' },
  { id: 'shoulder_l_yaw', label: 'Shoulder L Yaw', group: 'shoulder', side: 'L', min: 0, max: 180, home: 90, pin: 4, board: 'NERVO-L' },
  { id: 'shoulder_r_pitch', label: 'Shoulder R Pitch', group: 'shoulder', side: 'R', min: 0, max: 180, home: 30, pin: 2, board: 'NERVO-R' },
  { id: 'shoulder_r_roll', label: 'Shoulder R Roll', group: 'shoulder', side: 'R', min: 0, max: 140, home: 20, pin: 3, board: 'NERVO-R' },
  { id: 'shoulder_r_yaw', label: 'Shoulder R Yaw', group: 'shoulder', side: 'R', min: 0, max: 180, home: 90, pin: 4, board: 'NERVO-R' },

  // Elbows
  { id: 'elbow_l', label: 'Elbow L', group: 'arm', side: 'L', min: 0, max: 150, home: 90, pin: 5, board: 'NERVO-L' },
  { id: 'elbow_r', label: 'Elbow R', group: 'arm', side: 'R', min: 0, max: 150, home: 90, pin: 5, board: 'NERVO-R' },

  // Wrists
  { id: 'wrist_l_rot', label: 'Wrist L Rot', group: 'wrist', side: 'L', min: 0, max: 180, home: 90, pin: 6, board: 'NERVO-L' },
  { id: 'wrist_r_rot', label: 'Wrist R Rot', group: 'wrist', side: 'R', min: 0, max: 180, home: 90, pin: 6, board: 'NERVO-R' },

  // Left hand fingers
  { id: 'hand_l_thumb', label: 'L Thumb', group: 'hand', side: 'L', min: 0, max: 180, home: 20, pin: 7, board: 'NERVO-L' },
  { id: 'hand_l_index', label: 'L Index', group: 'hand', side: 'L', min: 0, max: 180, home: 20, pin: 8, board: 'NERVO-L' },
  { id: 'hand_l_middle', label: 'L Middle', group: 'hand', side: 'L', min: 0, max: 180, home: 20, pin: 9, board: 'NERVO-L' },
  { id: 'hand_l_ring', label: 'L Ring', group: 'hand', side: 'L', min: 0, max: 180, home: 20, pin: 10, board: 'NERVO-L' },
  { id: 'hand_l_pinky', label: 'L Pinky', group: 'hand', side: 'L', min: 0, max: 180, home: 20, pin: 11, board: 'NERVO-L' },

  // Right hand fingers
  { id: 'hand_r_thumb', label: 'R Thumb', group: 'hand', side: 'R', min: 0, max: 180, home: 20, pin: 7, board: 'NERVO-R' },
  { id: 'hand_r_index', label: 'R Index', group: 'hand', side: 'R', min: 0, max: 180, home: 20, pin: 8, board: 'NERVO-R' },
  { id: 'hand_r_middle', label: 'R Middle', group: 'hand', side: 'R', min: 0, max: 180, home: 20, pin: 9, board: 'NERVO-R' },
  { id: 'hand_r_ring', label: 'R Ring', group: 'hand', side: 'R', min: 0, max: 180, home: 20, pin: 10, board: 'NERVO-R' },
  { id: 'hand_r_pinky', label: 'R Pinky', group: 'hand', side: 'R', min: 0, max: 180, home: 20, pin: 11, board: 'NERVO-R' },

  // Torso
  { id: 'torso_yaw', label: 'Torso Yaw', group: 'torso', side: 'C', min: 40, max: 140, home: 90, pin: 20, board: 'NERVO-TORSO' },
  { id: 'torso_pitch', label: 'Torso Pitch', group: 'torso', side: 'C', min: 60, max: 120, home: 90, pin: 21, board: 'NERVO-TORSO' },
  { id: 'torso_roll', label: 'Torso Roll', group: 'torso', side: 'C', min: 60, max: 120, home: 90, pin: 22, board: 'NERVO-TORSO' },

  // Legs (extended InMoov / custom)
  { id: 'hip_l', label: 'Hip L', group: 'leg', side: 'L', min: 40, max: 140, home: 90, pin: 14, board: 'NERVO-LEGS' },
  { id: 'knee_l', label: 'Knee L', group: 'leg', side: 'L', min: 40, max: 140, home: 90, pin: 15, board: 'NERVO-LEGS' },
  { id: 'ankle_l', label: 'Ankle L', group: 'leg', side: 'L', min: 40, max: 140, home: 90, pin: 16, board: 'NERVO-LEGS' },
  { id: 'hip_r', label: 'Hip R', group: 'leg', side: 'R', min: 40, max: 140, home: 90, pin: 14, board: 'NERVO-LEGS' },
  { id: 'knee_r', label: 'Knee R', group: 'leg', side: 'R', min: 40, max: 140, home: 90, pin: 15, board: 'NERVO-LEGS' },
  { id: 'ankle_r', label: 'Ankle R', group: 'leg', side: 'R', min: 40, max: 140, home: 90, pin: 16, board: 'NERVO-LEGS' },
];

export const SERVO_GROUPS: { id: ServoGroup; label: string }[] = [
  { id: 'head', label: 'Cabeza' },
  { id: 'neck', label: 'Cuello' },
  { id: 'eyes', label: 'Ojos' },
  { id: 'jaw', label: 'Mandíbula' },
  { id: 'shoulder', label: 'Hombros' },
  { id: 'arm', label: 'Brazos' },
  { id: 'wrist', label: 'Muñecas' },
  { id: 'hand', label: 'Manos' },
  { id: 'torso', label: 'Torso' },
  { id: 'leg', label: 'Piernas' },
];

export const SERVO_BY_ID: Record<string, ServoDef> = Object.fromEntries(SERVOS.map((s) => [s.id, s]));
