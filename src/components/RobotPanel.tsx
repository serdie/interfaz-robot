import { Suspense, useEffect } from 'react';
import { Panel } from './Panel';
import { RobotScene, xrStore } from '../three/Scene';
import { Crosshair, Glasses, Maximize2 } from 'lucide-react';
import { useRobot } from '../store/robot';

export function RobotPanel() {
  const mode = useRobot((s) => s.mode);
  const emergency = useRobot((s) => s.emergency);
  const setMode = useRobot((s) => s.setMode);
  const log = useRobot((s) => s.log);

  const enterVR = () => {
    setMode('vr');
    log('info', 'XR', 'Solicitando sesión WebXR immersive-vr...');
    xrStore.enterVR().catch((e) => log('err', 'XR', 'WebXR no disponible: ' + e?.message));
  };

  useEffect(() => {
    // warm-up
  }, []);

  return (
    <Panel
      title="Simulador 3D"
      subtitle="Gemelo digital · sincronizado con servos"
      right={
        <>
          <button className="hud-btn" onClick={enterVR} title="Entrar en VR (Meta Quest)">
            <Glasses size={12} className="inline mr-1" /> Entrar VR
          </button>
        </>
      }
      bodyClass="relative bg-hud-bg p-0 bg-grid bg-[size:32px_32px]"
    >
      <div className="absolute inset-0">
        <Suspense fallback={null}>
          <RobotScene xr />
        </Suspense>
      </div>
      {/* HUD overlays */}
      <div className="absolute top-2 left-2 text-[10px] font-mono text-hud-accent tracking-widest pointer-events-none">
        <div className="flex items-center gap-1"><Crosshair size={10} /> TARGET · ORIGIN</div>
        <div className="text-hud-mute">MODE {mode.toUpperCase()}</div>
      </div>
      <div className="absolute top-2 right-2 text-[10px] font-mono text-hud-accent tracking-widest pointer-events-none text-right">
        <div>CAM · ORBIT</div>
        <div className="text-hud-mute">FOV 45°</div>
      </div>
      <div className="absolute bottom-2 left-2 text-[10px] font-mono text-hud-mute tracking-widest flex items-center gap-2 pointer-events-none">
        <Maximize2 size={10} /> Arrastrar para orbitar · Rueda para zoom
      </div>
      {emergency && (
        <div className="absolute inset-0 border-2 border-hud-danger animate-pulse2 pointer-events-none" />
      )}
      {/* scanline */}
      <div className="absolute inset-0 bg-scan pointer-events-none mix-blend-screen opacity-40" />
    </Panel>
  );
}
