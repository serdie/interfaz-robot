import { useEffect, useRef, useState } from 'react';
import { Panel } from './Panel';
import { useRobot } from '../store/robot';
import { watchGeo, clearGeo } from '../lib/geo';
import { MapPin, Navigation2 } from 'lucide-react';

function mapTile(lat: number, lon: number) {
  const d = 0.01;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${lon - d}%2C${lat - d}%2C${lon + d}%2C${lat + d}&layer=mapnik&marker=${lat}%2C${lon}`;
}

export function MapPanel() {
  const geo = useRobot((s) => s.geo);
  const setGeo = useRobot((s) => s.setGeo);
  const log = useRobot((s) => s.log);
  const [watching, setWatching] = useState(false);
  const idRef = useRef<number | null>(null);

  const start = () => {
    const id = watchGeo(
      (p) => {
        setGeo({ ...p, label: `${p.lat.toFixed(5)}, ${p.lon.toFixed(5)}` });
      },
      (msg) => log('err', 'GEO', msg),
    );
    idRef.current = id;
    setWatching(true);
    log('ok', 'GEO', 'Geolocalización activada.');
  };
  const stop = () => {
    clearGeo(idRef.current);
    idRef.current = null;
    setWatching(false);
  };
  useEffect(() => () => stop(), []);

  return (
    <Panel
      title="Geolocalización · mapa"
      subtitle={geo.lat ? `${geo.lat.toFixed(4)}, ${geo.lon!.toFixed(4)} ±${geo.acc?.toFixed(0)}m` : 'Sin posición'}
      right={
        <button className={watching ? 'hud-btn-danger' : 'hud-btn-primary'} onClick={() => (watching ? stop() : start())}>
          {watching ? (
            <>Detener</>
          ) : (
            <>
              <Navigation2 size={12} className="inline mr-1" /> Rastrear
            </>
          )}
        </button>
      }
      bodyClass="p-0 relative"
    >
      {geo.lat != null && geo.lon != null ? (
        <iframe
          title="map"
          src={mapTile(geo.lat, geo.lon)}
          className="w-full h-full min-h-[240px] border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      ) : (
        <div className="w-full h-full min-h-[240px] flex flex-col items-center justify-center gap-2 text-hud-mute bg-hud-bg bg-grid bg-[size:28px_28px]">
          <MapPin className="text-hud-accent" />
          <div className="font-mono text-xs uppercase tracking-widest">Sin telemetría GPS</div>
          <div className="text-[10px] opacity-70 max-w-xs text-center">
            Activa el rastreo para obtener la ubicación real del dispositivo y mostrarla en el mapa.
          </div>
        </div>
      )}
      <div className="absolute top-2 left-2 text-[10px] font-mono bg-black/60 border border-hud-border p-1.5 pointer-events-none">
        <div className="text-hud-accent">GPS · {watching ? 'LIVE' : 'IDLE'}</div>
        <div className="text-hud-mute">ALT {geo.alt?.toFixed(0) ?? '—'} m</div>
        <div className="text-hud-mute">HDG {geo.heading?.toFixed(0) ?? '—'}°</div>
        <div className="text-hud-mute">VEL {geo.speed?.toFixed(1) ?? '—'} m/s</div>
      </div>
    </Panel>
  );
}
