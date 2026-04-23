import { useEffect, useState } from 'react';
import { Panel } from './Panel';
import { useConfig, DEFAULT_MODEL, PROVIDER_META } from '../store/config';
import type { AiProviderKind } from '../store/config';
import { chatWith } from '../lib/providers';
import { getMe } from '../lib/github';
import { driveUserInfo } from '../lib/drive';
import { buildGoogleAuthUrl, parseHashToken } from '../lib/googleOAuth';
import { useRobot } from '../store/robot';
import {
  Bot,
  Check,
  CircleDot,
  ExternalLink,
  GitBranch as Github,
  HardDrive,
  Camera as Instagram,
  KeyRound,
  Plus,
  Sparkles,
  TestTube2,
  Trash2,
  MessageSquare as Twitter,
  Zap,
} from 'lucide-react';
import clsx from 'clsx';

const KINDS: AiProviderKind[] = ['openai', 'anthropic', 'gemini', 'groq', 'openai_compat', 'mock'];

function ProvidersSection() {
  const providers = useConfig((s) => s.providers);
  const activeId = useConfig((s) => s.activeProviderId);
  const add = useConfig((s) => s.addProvider);
  const update = useConfig((s) => s.updateProvider);
  const remove = useConfig((s) => s.removeProvider);
  const setActive = useConfig((s) => s.setActiveProvider);
  const log = useRobot((s) => s.log);

  const [showNew, setShowNew] = useState(false);
  const [draft, setDraft] = useState({
    kind: 'openai' as AiProviderKind,
    name: '',
    apiKey: '',
    model: DEFAULT_MODEL.openai,
    baseUrl: '',
    systemPrompt:
      'Eres ATLAS-IA, IA embarcada del robot humanoide InMoov. Respondes en español, tono militar-profesional, breve, técnico.',
  });

  const [testStatus, setTestStatus] = useState<Record<string, { ok?: boolean; msg?: string; busy?: boolean }>>({});

  const saveNew = () => {
    const id = add({
      kind: draft.kind,
      name: draft.name || PROVIDER_META[draft.kind].label,
      apiKey: draft.apiKey,
      model: draft.model || DEFAULT_MODEL[draft.kind],
      baseUrl: draft.baseUrl || undefined,
      systemPrompt: draft.systemPrompt,
    });
    setActive(id);
    log('ok', 'CFG', `Proveedor IA añadido: ${draft.name || PROVIDER_META[draft.kind].label}`);
    setShowNew(false);
    setDraft((d) => ({ ...d, apiKey: '', name: '' }));
  };

  const testProvider = async (id: string) => {
    const p = providers.find((x) => x.id === id);
    if (!p) return;
    setTestStatus((s) => ({ ...s, [id]: { busy: true } }));
    try {
      if (p.kind === 'mock') {
        setTestStatus((s) => ({ ...s, [id]: { ok: true, msg: 'Cerebro simulado OK' } }));
        return;
      }
      const r = await chatWith(p, [{ role: 'user', content: 'Responde solo con OK' }], { maxTokens: 16, temperature: 0 });
      setTestStatus((s) => ({ ...s, [id]: { ok: true, msg: `OK · ${r.text.slice(0, 40) || 'sin texto'}` } }));
      log('ok', 'AI', `Proveedor ${p.name} respondió correctamente`);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setTestStatus((s) => ({ ...s, [id]: { ok: false, msg: msg.slice(0, 120) } }));
      log('err', 'AI', `Proveedor ${p.name} falló: ${msg}`);
    }
  };

  return (
    <Panel
      title="Proveedores de IA"
      subtitle="configura una o varias llaves · la activa alimenta el chat ATLAS-IA"
      right={
        <button className="hud-btn-primary text-[10px] py-1 px-2" onClick={() => setShowNew((v) => !v)}>
          <Plus size={12} className="inline mr-1" /> Nuevo
        </button>
      }
      bodyClass="space-y-2"
    >
      {showNew && (
        <div className="border border-hud-accent/40 bg-hud-accent/5 rounded-sm p-2 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <div className="text-[10px] uppercase tracking-widest text-hud-mute mb-0.5">Tipo</div>
              <select
                value={draft.kind}
                onChange={(e) => {
                  const kind = e.target.value as AiProviderKind;
                  setDraft((d) => ({
                    ...d,
                    kind,
                    model: DEFAULT_MODEL[kind],
                    baseUrl: kind === 'openai_compat' ? PROVIDER_META.openai_compat.baseHint ?? '' : '',
                  }));
                }}
                className="hud-input w-full"
              >
                {KINDS.map((k) => (
                  <option key={k} value={k}>
                    {PROVIDER_META[k].label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-widest text-hud-mute mb-0.5">Nombre</div>
              <input
                className="hud-input w-full"
                placeholder={PROVIDER_META[draft.kind].label}
                value={draft.name}
                onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
              />
            </div>
            <div className="col-span-2">
              <div className="text-[10px] uppercase tracking-widest text-hud-mute mb-0.5">API key</div>
              <input
                className="hud-input w-full font-mono"
                placeholder={PROVIDER_META[draft.kind].keyHint}
                value={draft.apiKey}
                onChange={(e) => setDraft((d) => ({ ...d, apiKey: e.target.value }))}
                type="password"
                autoComplete="off"
                spellCheck={false}
              />
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-widest text-hud-mute mb-0.5">Modelo</div>
              <input
                className="hud-input w-full font-mono"
                value={draft.model}
                onChange={(e) => setDraft((d) => ({ ...d, model: e.target.value }))}
              />
            </div>
            {draft.kind === 'openai_compat' && (
              <div>
                <div className="text-[10px] uppercase tracking-widest text-hud-mute mb-0.5">Base URL</div>
                <input
                  className="hud-input w-full font-mono"
                  placeholder={PROVIDER_META.openai_compat.baseHint}
                  value={draft.baseUrl}
                  onChange={(e) => setDraft((d) => ({ ...d, baseUrl: e.target.value }))}
                />
              </div>
            )}
            <div className="col-span-2">
              <div className="text-[10px] uppercase tracking-widest text-hud-mute mb-0.5">Prompt del sistema</div>
              <textarea
                className="hud-input w-full font-mono text-[11px]"
                rows={3}
                value={draft.systemPrompt}
                onChange={(e) => setDraft((d) => ({ ...d, systemPrompt: e.target.value }))}
              />
            </div>
          </div>
          <div className="flex items-center justify-between text-[10px] text-hud-mute">
            {PROVIDER_META[draft.kind].docs ? (
              <a href={PROVIDER_META[draft.kind].docs} target="_blank" rel="noreferrer" className="text-hud-accent2 hover:underline">
                <ExternalLink size={10} className="inline mr-1" />
                Obtener API key
              </a>
            ) : (
              <span />
            )}
            <div className="flex gap-1">
              <button className="hud-btn text-[10px] py-1 px-2" onClick={() => setShowNew(false)}>
                Cancelar
              </button>
              <button className="hud-btn-primary text-[10px] py-1 px-2" onClick={saveNew}>
                <Check size={10} className="inline mr-1" /> Guardar
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-1">
        {providers.map((p) => {
          const isActive = p.id === activeId;
          const t = testStatus[p.id];
          return (
            <div
              key={p.id}
              className={clsx(
                'border rounded-sm p-2 transition-all',
                isActive ? 'border-hud-accent bg-hud-accent/5' : 'border-hud-border hover:border-hud-border/90',
              )}
            >
              <div className="flex items-center gap-2">
                <button
                  className={clsx('shrink-0', isActive ? 'text-hud-accent' : 'text-hud-mute hover:text-hud-accent')}
                  onClick={() => setActive(p.id)}
                  title="Activar este proveedor"
                >
                  <CircleDot size={14} />
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 text-xs font-display uppercase tracking-widest">
                    <Bot size={12} className="text-hud-accent2" />
                    <span className="truncate">{p.name}</span>
                    <span className="text-hud-mute text-[10px]">· {PROVIDER_META[p.kind].label}</span>
                  </div>
                  <div className="text-[10px] font-mono text-hud-mute truncate">
                    {p.kind !== 'mock' && (
                      <>
                        <KeyRound size={10} className="inline mr-0.5" />
                        {p.apiKey ? `${p.apiKey.slice(0, 4)}…${p.apiKey.slice(-4)}` : 'sin clave'} ·{' '}
                      </>
                    )}
                    <span className="text-hud-accent2">{p.model}</span>
                    {p.baseUrl && <span className="text-hud-mute"> · {p.baseUrl}</span>}
                  </div>
                  {t?.msg && (
                    <div className={clsx('text-[10px] font-mono mt-0.5', t.ok ? 'text-hud-accent2' : 'text-hud-danger')}>
                      {t.ok ? '✓' : '✗'} {t.msg}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    className="hud-btn text-[10px] py-1 px-2"
                    onClick={() => testProvider(p.id)}
                    disabled={t?.busy}
                    title="Probar conexión"
                  >
                    <TestTube2 size={10} className="inline mr-1" />
                    {t?.busy ? '…' : 'Probar'}
                  </button>
                  <button
                    className="hud-btn text-[10px] py-1 px-2 text-hud-danger"
                    onClick={() => remove(p.id)}
                    title="Eliminar"
                    disabled={providers.length <= 1}
                  >
                    <Trash2 size={10} />
                  </button>
                </div>
              </div>
              {p.kind !== 'mock' && (
                <details className="mt-1">
                  <summary className="text-[10px] uppercase tracking-widest text-hud-mute cursor-pointer select-none">
                    Editar clave / modelo
                  </summary>
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    <input
                      className="hud-input col-span-2 w-full font-mono"
                      type="password"
                      placeholder={PROVIDER_META[p.kind].keyHint}
                      value={p.apiKey}
                      onChange={(e) => update(p.id, { apiKey: e.target.value })}
                    />
                    <input
                      className="hud-input w-full font-mono"
                      value={p.model}
                      onChange={(e) => update(p.id, { model: e.target.value })}
                    />
                    {p.kind === 'openai_compat' && (
                      <input
                        className="hud-input w-full font-mono"
                        placeholder="Base URL"
                        value={p.baseUrl ?? ''}
                        onChange={(e) => update(p.id, { baseUrl: e.target.value })}
                      />
                    )}
                    <textarea
                      className="hud-input col-span-2 w-full font-mono text-[11px]"
                      rows={2}
                      value={p.systemPrompt ?? ''}
                      onChange={(e) => update(p.id, { systemPrompt: e.target.value })}
                    />
                  </div>
                </details>
              )}
            </div>
          );
        })}
      </div>
      <div className="text-[10px] text-hud-mute font-mono flex items-center gap-1">
        <Sparkles size={10} className="text-hud-accent" />
        Las claves se guardan sólo en tu navegador (localStorage). Nunca se envían a servidores externos excepto al proveedor que elijas.
      </div>
    </Panel>
  );
}

function IntegrationsSection() {
  const creds = useConfig((s) => s.creds);
  const setCred = useConfig((s) => s.setCred);
  const log = useRobot((s) => s.log);
  const toggleIntegration = useRobot((s) => s.toggleIntegration);

  const [gh, setGh] = useState<{ login?: string; avatar_url?: string; msg?: string; busy?: boolean }>({});
  const [drive, setDrive] = useState<{ email?: string; msg?: string; busy?: boolean }>({});
  const [oauthClientId, setOauthClientId] = useState(() => localStorage.getItem('atlas-google-client-id') ?? '');
  const [pat, setPat] = useState(creds.githubPat ?? '');
  const [twitter, setTwitter] = useState(creds.twitterBearer ?? '');
  const [instagram, setInstagram] = useState(creds.instagramToken ?? '');

  useEffect(() => {
    // Handle Google OAuth redirect back with token in hash
    const t = parseHashToken();
    if (t?.access_token) {
      const exp = Date.now() + t.expires_in * 1000;
      setCred('googleAccessToken', t.access_token);
      setCred('googleTokenExp', exp);
      toggleIntegration('drive');
      log('ok', 'OAUTH', `Google Drive conectado · expira en ${Math.round(t.expires_in / 60)} min`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const verifyGithub = async () => {
    if (!pat) return;
    setGh({ busy: true });
    try {
      setCred('githubPat', pat);
      const me = await getMe(pat);
      setGh({ login: me.login, avatar_url: me.avatar_url, msg: `${me.public_repos} repos · ${me.followers} seguidores` });
      toggleIntegration('github');
      log('ok', 'GITHUB', `Conectado como ${me.login}`);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setGh({ msg: 'Error: ' + msg.slice(0, 120) });
      log('err', 'GITHUB', msg);
    }
  };

  const verifyDrive = async () => {
    const token = creds.googleAccessToken;
    if (!token) {
      setDrive({ msg: 'Necesitas conectar con Google primero' });
      return;
    }
    setDrive({ busy: true });
    try {
      const info = await driveUserInfo(token);
      setDrive({ email: info.emailAddress, msg: info.displayName ?? 'OK' });
      toggleIntegration('drive');
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setDrive({ msg: 'Error: ' + msg.slice(0, 120) });
    }
  };

  const startGoogleFlow = () => {
    if (!oauthClientId) return;
    localStorage.setItem('atlas-google-client-id', oauthClientId);
    const url = buildGoogleAuthUrl(
      oauthClientId,
      window.location.origin + window.location.pathname,
      'https://www.googleapis.com/auth/drive.readonly openid email profile',
    );
    window.location.href = url;
  };

  const disconnectGoogle = () => {
    setCred('googleAccessToken', undefined);
    setCred('googleTokenExp', undefined);
    setDrive({});
    log('warn', 'OAUTH', 'Google Drive desconectado');
  };

  return (
    <Panel title="Integraciones" subtitle="conecta GitHub, Drive y redes con tus propias credenciales" bodyClass="space-y-2">
      {/* GitHub */}
      <div className="border border-hud-border rounded-sm p-2 space-y-1">
        <div className="flex items-center gap-2 text-xs font-display uppercase tracking-widest">
          <Github size={14} className="text-hud-accent2" />
          GitHub
          {gh.login && <span className="text-hud-accent2 normal-case tracking-normal">· {gh.login}</span>}
        </div>
        <div className="text-[10px] text-hud-mute">
          Pega un <b>Personal Access Token</b> con permiso <code>repo</code> (<a href="https://github.com/settings/tokens?type=beta" target="_blank" rel="noreferrer" className="text-hud-accent2 hover:underline">crear token</a>).
        </div>
        <div className="flex gap-1">
          <input
            className="hud-input flex-1 font-mono"
            type="password"
            placeholder="github_pat_11... o ghp_..."
            value={pat}
            onChange={(e) => setPat(e.target.value)}
            autoComplete="off"
            spellCheck={false}
          />
          <button className="hud-btn-primary text-[10px] py-1 px-2" onClick={verifyGithub} disabled={gh.busy || !pat}>
            <Zap size={10} className="inline mr-1" />
            {gh.busy ? 'Verificando…' : 'Conectar'}
          </button>
          {creds.githubPat && (
            <button
              className="hud-btn text-[10px] py-1 px-2 text-hud-danger"
              onClick={() => {
                setCred('githubPat', undefined);
                setPat('');
                setGh({});
                log('warn', 'GITHUB', 'Desconectado');
              }}
            >
              <Trash2 size={10} />
            </button>
          )}
        </div>
        {gh.msg && <div className="text-[10px] font-mono text-hud-accent2">{gh.msg}</div>}
      </div>

      {/* Google Drive */}
      <div className="border border-hud-border rounded-sm p-2 space-y-1">
        <div className="flex items-center gap-2 text-xs font-display uppercase tracking-widest">
          <HardDrive size={14} className="text-hud-accent2" />
          Google Drive
          {creds.googleAccessToken && <span className="text-hud-accent2 normal-case tracking-normal">· conectado</span>}
        </div>
        <div className="text-[10px] text-hud-mute">
          Pega tu <b>Client ID</b> de OAuth 2.0 (SPA, añade este origen como redirect).{' '}
          <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noreferrer" className="text-hud-accent2 hover:underline">
            Google Cloud Console
          </a>
        </div>
        <div className="flex gap-1">
          <input
            className="hud-input flex-1 font-mono"
            placeholder="xxxx-yyyy.apps.googleusercontent.com"
            value={oauthClientId}
            onChange={(e) => setOauthClientId(e.target.value)}
            autoComplete="off"
            spellCheck={false}
          />
          <button
            className="hud-btn-primary text-[10px] py-1 px-2"
            onClick={startGoogleFlow}
            disabled={!oauthClientId || !!creds.googleAccessToken}
          >
            <Zap size={10} className="inline mr-1" />
            {creds.googleAccessToken ? 'Conectado' : 'Conectar'}
          </button>
          {creds.googleAccessToken && (
            <>
              <button className="hud-btn text-[10px] py-1 px-2" onClick={verifyDrive}>
                Verificar
              </button>
              <button className="hud-btn text-[10px] py-1 px-2 text-hud-danger" onClick={disconnectGoogle}>
                <Trash2 size={10} />
              </button>
            </>
          )}
        </div>
        <div className="text-[10px] font-mono">
          <span className="text-hud-mute">Redirect URI: </span>
          <code className="text-hud-accent2">{window.location.origin + window.location.pathname}</code>
        </div>
        {drive.msg && <div className="text-[10px] font-mono text-hud-accent2">{drive.msg}</div>}
      </div>

      {/* Twitter */}
      <div className="border border-hud-border rounded-sm p-2 space-y-1">
        <div className="flex items-center gap-2 text-xs font-display uppercase tracking-widest">
          <Twitter size={14} className="text-hud-accent2" />
          X / Twitter
          {creds.twitterBearer && <span className="text-hud-accent2 normal-case tracking-normal">· conectado</span>}
        </div>
        <div className="text-[10px] text-hud-mute">
          Pega tu <b>Bearer Token</b> de la API v2.{' '}
          <a href="https://developer.twitter.com/en/portal/dashboard" target="_blank" rel="noreferrer" className="text-hud-accent2 hover:underline">
            Developer Portal
          </a>
        </div>
        <div className="flex gap-1">
          <input
            className="hud-input flex-1 font-mono"
            type="password"
            placeholder="AAAAAAAAAAAAAAAAAAAAAAAA..."
            value={twitter}
            onChange={(e) => setTwitter(e.target.value)}
            autoComplete="off"
            spellCheck={false}
          />
          <button
            className="hud-btn-primary text-[10px] py-1 px-2"
            onClick={() => {
              setCred('twitterBearer', twitter || undefined);
              if (twitter) toggleIntegration('twitter');
              log('ok', 'SOCIAL', 'Token de X guardado');
            }}
          >
            Guardar
          </button>
        </div>
      </div>

      {/* Instagram */}
      <div className="border border-hud-border rounded-sm p-2 space-y-1">
        <div className="flex items-center gap-2 text-xs font-display uppercase tracking-widest">
          <Instagram size={14} className="text-hud-accent2" />
          Instagram
          {creds.instagramToken && <span className="text-hud-accent2 normal-case tracking-normal">· conectado</span>}
        </div>
        <div className="text-[10px] text-hud-mute">
          Pega un <b>Access Token</b> de Meta Graph API (app tipo Basic Display o Business Login).
        </div>
        <div className="flex gap-1">
          <input
            className="hud-input flex-1 font-mono"
            type="password"
            placeholder="IGQ..."
            value={instagram}
            onChange={(e) => setInstagram(e.target.value)}
            autoComplete="off"
            spellCheck={false}
          />
          <button
            className="hud-btn-primary text-[10px] py-1 px-2"
            onClick={() => {
              setCred('instagramToken', instagram || undefined);
              if (instagram) toggleIntegration('instagram');
              log('ok', 'SOCIAL', 'Token de Instagram guardado');
            }}
          >
            Guardar
          </button>
        </div>
      </div>

      <div className="text-[10px] text-hud-mute font-mono">
        Todas las credenciales se guardan exclusivamente en tu navegador (localStorage). La consola nunca las envía a nuestros servidores.
      </div>
    </Panel>
  );
}

export function SettingsPanel() {
  return (
    <div className="p-2 h-full flex flex-col gap-2 max-w-3xl mx-auto w-full overflow-auto">
      <ProvidersSection />
      <IntegrationsSection />
    </div>
  );
}
