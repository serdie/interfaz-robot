import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid } from '@react-three/drei';
import { XR, createXRStore } from '@react-three/xr';
import { Humanoid } from './Humanoid';

export const xrStore = createXRStore({
  hand: true,
  controller: true,
  foveation: 0,
});

export function RobotScene({ xr = false }: { xr?: boolean }) {
  return (
    <Canvas shadows camera={{ position: [2, 1.4, 2.8], fov: 45 }} dpr={[1, 2]}>
      <color attach="background" args={['#05080d']} />
      <fog attach="fog" args={['#05080d', 5, 14]} />
      <ambientLight intensity={0.4} />
      <directionalLight position={[4, 6, 4]} intensity={1.1} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-4, 3, -2]} intensity={0.5} color="#00e5ff" />
      <Grid
        args={[20, 20]}
        cellSize={0.25}
        cellThickness={0.4}
        cellColor="#1e3a5f"
        sectionSize={1}
        sectionThickness={1}
        sectionColor="#00e5ff"
        fadeDistance={12}
        fadeStrength={1}
        position={[0, -0.5, 0]}
      />
      {xr ? (
        <XR store={xrStore}>
          <Humanoid />
        </XR>
      ) : (
        <Humanoid />
      )}
      <OrbitControls enablePan={false} minDistance={1.4} maxDistance={6} target={[0, 0.9, 0]} />
    </Canvas>
  );
}
