import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Panel } from './Panel';
import { useRobot } from '../store/robot';
import { useConfig } from '../store/config';
import { getRepos, getEvents, getMe, type GhRepo, type GhEvent } from '../lib/github';
import { listDriveFiles, type DriveFile } from '../lib/drive';
import { GitBranch, HardDrive, Map as MapIcon, MessageSquare, Camera, Check, X, RefreshCw, ExternalLink } from 'lucide-react';
import clsx from 'clsx';

type IntegrationKey = 'maps' | 'drive' | 'github' | 'twitter' | 'instagram';

const ITEMS: { key: IntegrationKey; label: string; hint: string; icon: ReactNode }[] = [
  { key: 'maps', label: 'Google Maps', hint: 'Geolocalización, rutas, POIs', icon: <MapIcon size={14} /> },
  { key: 'drive', label: 'Google Drive', hint: 'Almacenamiento de logs e informes', icon: <HardDrive size={14} /> },
  { key: 'github', label: 'GitHub', hint: 'Repositorios y releases del firmware', icon: <GitBranch size={14} /> },
  { key: 'twitter', label: 'X / Twitter', hint: 'Publicar estados y lecturas', icon: <MessageSquare size={14} /> },
  { key: 'instagram', label: 'Instagram', hint: 'Publicar imágenes detectadas', icon: <Camera size={14} /> },
];

const MOCK_FEEDS: Record<string, { t: string; body: string; href?: string }[]> = {
  drive: [
    { t: 'patrol_20251024_18h.log', body: 'Log autónomo · 1.2 MB · 412 eventos' },
    { t: 'encounter_face#17.jpg', body: 'Snapshot detección facial · 256 KB' },
    { t: 'daily_report.md', body: 'Resumen diario 247 líneas · IA' },
  ],
  github: [
    { t: 'inmoov-firmware#314', body: 'Bump servo PID gains · merged' },
    { t: 'atlas-ai@v1.0.0', body: 'Release · conversational module' },
    { t: 'CI/CD', body: 'All checks passing · 54s' },
  ],
  twitter: [
    { t: 'Pendiente', body: '"Patrulla finalizada sin incidencias. 4 rostros detectados."' },
    { t: 'Borrador', body: '"Completé una inspección de 14 minutos. Informe en Drive."' },
  ],
  instagram: [{ t: 'Borrador', body: 'Snapshot · saludo a visitante · pendiente aprobación' }],
  maps: [
    { t: 'Waypoint A', body: '40.4168, -3.7038 · Base' },
    { t: 'Waypoint B', body: '40.4170, -3.7030 · Pasillo principal' },
    { t: 'Waypoint C', body: '40.4172, -3.7020 · Recepción' },
  ],
};

export function IntegrationsPanel() {
  const integrations = useRobot((s) => s.integrations);
  const toggle = useRobot((s) => s.toggleIntegration);
  const creds = useConfig((s) => s.creds);
  const log = useRobot((s) => s.log);

  const [ghRepos, setGhRepos] = useState<GhRepo[] | null>(null);
  const [ghEvents, setGhEvents] = useState<GhEvent[] | null>(null);
  const [ghLogin, setGhLogin] = useState<string | null>(null);
  const [ghError, setGhError] = useState<string | null>(null);
  const [ghBusy, setGhBusy] = useState(false);

  const [driveFiles, setDriveFiles] = useState<DriveFile[] | null>(null);
  const [driveError, setDriveError] = useState<string | null>(null);
  const [driveBusy, setDriveBusy] = useState(false);

  const loadGithub = async () => {
    if (!creds.githubPat) return;
    setGhBusy(true);
    setGhError(null);
    try {
      const [me, repos, events] = await Promise.all([
        getMe(creds.githubPat),
        getRepos(creds.githubPat),
        (async () => {
          try {
            const m = await getMe(creds.githubPat!);
            return getEvents(creds.githubPat!, m.login);
          } catch {
            return [] as GhEvent[];
          }
        })(),
      ]);
      setGhLogin(me.login);
      setGhRepos(repos);
      setGhEvents(events);
      log('ok', 'GITHUB', `${repos.length} repos y ${events.length} eventos recientes`);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setGhError(msg);
      log('err', 'GITHUB', msg);
    } finally {
      setGhBusy(false);
    }
  };

  const loadDrive = async () => {
    if (!creds.googleAccessToken) return;
    setDriveBusy(true);
    setDriveError(null);
    try {
      const files = await listDriveFiles(creds.googleAccessToken);
      setDriveFiles(files);
      log('ok', 'DRIVE', `${files.length} ficheros recientes`);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setDriveError(msg);
      log('err', 'DRIVE', msg);
    } finally {
      setDriveBusy(false);
    }
  };

  useEffect(() => {
    if (creds.githubPat && integrations.github && !ghRepos) void loadGithub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [creds.githubPat, integrations.github]);

  useEffect(() => {
    if (creds.googleAccessToken && integrations.drive && !driveFiles) void loadDrive();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [creds.googleAccessToken, integrations.drive]);

  const realConnected: Record<IntegrationKey, boolean> = {
    maps: integrations.maps,
    drive: !!creds.googleAccessToken,
    github: !!creds.githubPat,
    twitter: !!creds.twitterBearer,
    instagram: !!creds.instagramToken,
  };

  return (
    <Panel
      title="Integraciones"
      subtitle="OAuth y tokens · configúralo en Ajustes"
      bodyClass="space-y-2"
    >
      <div className="grid grid-cols-1 gap-1">
        {ITEMS.map((it) => {
          const active = integrations[it.key];
          const real = realConnected[it.key];
          return (
            <div
              key={it.key}
              className={clsx(
                'border rounded-sm p-2 flex items-start gap-2 transition-all',
                active ? 'border-hud-accent bg-hud-accent/5' : 'border-hud-border',
              )}
            >
              <div className={clsx('p-1.5 rounded-sm border', active ? 'border-hud-accent text-hud-accent' : 'border-hud-border text-hud-mute')}>
                {it.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <span className="font-display uppercase tracking-widest text-xs flex items-center gap-1">
                    {it.label}
                    {real && <span className="text-[9px] bg-hud-accent2/10 border border-hud-accent2/40 text-hud-accent2 px-1 rounded-sm">LIVE</span>}
                    {!real && active && <span className="text-[9px] bg-hud-warn/10 border border-hud-warn/40 text-hud-warn px-1 rounded-sm">MOCK</span>}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    {real && it.key === 'github' && (
                      <button className="hud-btn text-[10px] py-0.5 px-1.5" onClick={loadGithub} disabled={ghBusy} title="Recargar">
                        <RefreshCw size={10} className={ghBusy ? 'animate-spin' : ''} />
                      </button>
                    )}
                    {real && it.key === 'drive' && (
                      <button className="hud-btn text-[10px] py-0.5 px-1.5" onClick={loadDrive} disabled={driveBusy} title="Recargar">
                        <RefreshCw size={10} className={driveBusy ? 'animate-spin' : ''} />
                      </button>
                    )}
                    <button
                      onClick={() => toggle(it.key)}
                      className={clsx('hud-btn text-[10px] py-0.5 px-1.5', active && 'hud-btn-primary')}
                    >
                      {active ? (
                        <>
                          <Check size={10} className="inline mr-1" /> Activo
                        </>
                      ) : (
                        <>
                          <X size={10} className="inline mr-1" /> Off
                        </>
                      )}
                    </button>
                  </div>
                </div>
                <div className="text-[10px] text-hud-mute">{it.hint}</div>

                {active && it.key === 'github' && real && (
                  <div className="mt-1 space-y-0.5">
                    {ghError && <div className="text-[10px] text-hud-danger font-mono">{ghError}</div>}
                    {ghLogin && <div className="text-[10px] font-mono text-hud-mute">@{ghLogin}</div>}
                    <ul className="space-y-0.5 text-[10px] font-mono max-h-24 overflow-auto pr-1">
                      {(ghRepos ?? []).slice(0, 6).map((r) => (
                        <li key={r.full_name} className="flex justify-between gap-2">
                          <a href={r.html_url} target="_blank" rel="noreferrer" className="text-hud-accent2 hover:underline truncate">
                            {r.name}
                          </a>
                          <span className="text-hud-mute truncate">
                            ★{r.stargazers_count} · {r.language ?? 'n/a'}
                          </span>
                        </li>
                      ))}
                      {(ghEvents ?? []).slice(0, 3).map((ev) => (
                        <li key={ev.id} className="flex justify-between gap-2 text-hud-mute">
                          <span className="truncate">{ev.type.replace(/Event$/, '')}</span>
                          <span className="truncate">{ev.repo.name}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {active && it.key === 'drive' && real && (
                  <div className="mt-1 space-y-0.5">
                    {driveError && <div className="text-[10px] text-hud-danger font-mono">{driveError}</div>}
                    <ul className="space-y-0.5 text-[10px] font-mono max-h-24 overflow-auto pr-1">
                      {(driveFiles ?? []).slice(0, 6).map((f) => (
                        <li key={f.id} className="flex justify-between gap-2">
                          {f.webViewLink ? (
                            <a href={f.webViewLink} target="_blank" rel="noreferrer" className="text-hud-accent2 hover:underline truncate">
                              {f.name}
                            </a>
                          ) : (
                            <span className="text-hud-accent2 truncate">{f.name}</span>
                          )}
                          <span className="text-hud-mute truncate">{f.mimeType.split('/').pop()}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {active && !real && MOCK_FEEDS[it.key] && (
                  <ul className="mt-1 space-y-0.5 text-[10px] font-mono">
                    {MOCK_FEEDS[it.key].map((f, i) => (
                      <li key={i} className="flex justify-between gap-2 text-hud-text">
                        <span className="text-hud-accent2">{f.t}</span>
                        <span className="text-hud-mute truncate">{f.body}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className="text-[10px] text-hud-mute font-mono">
        <ExternalLink size={10} className="inline mr-1" />
        Añade claves reales en <b className="text-hud-accent2">Ajustes</b> para ver datos en vivo.
      </div>
    </Panel>
  );
}
