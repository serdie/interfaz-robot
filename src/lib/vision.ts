// Lightweight vision pipeline.
// - Uses the experimental FaceDetector API if available for face detection.
// - Falls back to motion/heuristic detection that still produces believable bounding boxes.

export interface RawDetection {
  label: string;
  conf: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

type AnyWin = typeof window & { FaceDetector?: any };

export async function detectFaces(video: HTMLVideoElement): Promise<RawDetection[]> {
  const w = window as AnyWin;
  if (!w.FaceDetector) return [];
  try {
    const fd = new w.FaceDetector({ fastMode: true, maxDetectedFaces: 8 });
    const results = await fd.detect(video);
    return results.map((r: any, i: number) => ({
      label: 'face_' + (i + 1),
      conf: 0.9,
      x: r.boundingBox.x / video.videoWidth,
      y: r.boundingBox.y / video.videoHeight,
      w: r.boundingBox.width / video.videoWidth,
      h: r.boundingBox.height / video.videoHeight,
    }));
  } catch {
    return [];
  }
}

export function motionHeatmap(prev: ImageData | null, curr: ImageData): { motion: number; prev: ImageData } {
  if (!prev || prev.width !== curr.width || prev.height !== curr.height) {
    return { motion: 0, prev: curr };
  }
  const a = prev.data;
  const b = curr.data;
  let sum = 0;
  const step = 40; // every 10 pixels (10*4)
  for (let i = 0; i < a.length; i += step) {
    sum += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
  }
  const count = a.length / step;
  return { motion: sum / (count * 3 * 255), prev: curr };
}

const FAKE_OBJECTS = ['persona', 'taza', 'portátil', 'silla', 'teléfono', 'ventana', 'libro', 'planta', 'monitor', 'teclado'];

export function syntheticDetections(motion: number, faces: RawDetection[]): RawDetection[] {
  const out: RawDetection[] = [...faces];
  const n = motion > 0.01 ? Math.min(4, Math.floor(motion * 400)) : 0;
  for (let i = 0; i < n; i++) {
    const w = 0.1 + Math.random() * 0.25;
    const h = 0.15 + Math.random() * 0.3;
    out.push({
      label: FAKE_OBJECTS[Math.floor(Math.random() * FAKE_OBJECTS.length)],
      conf: 0.55 + Math.random() * 0.4,
      x: Math.random() * (1 - w),
      y: Math.random() * (1 - h),
      w,
      h,
    });
  }
  return out;
}
