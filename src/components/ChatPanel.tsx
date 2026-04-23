import { useEffect, useRef, useState } from 'react';
import { Panel } from './Panel';
import { useRobot } from '../store/robot';
import { parseActions, mockReply, describeActions } from '../lib/ai';
import { chatWith, type ChatMessage } from '../lib/providers';
import { useConfig } from '../store/config';
import { speak } from '../lib/speech';
import { Bot, Brain, Send, Sparkles, Wifi, WifiOff } from 'lucide-react';
import clsx from 'clsx';

export function ChatPanel() {
  const chat = useRobot((s) => s.chat);
  const autonomy = useRobot((s) => s.autonomyLevel);
  const setAutonomy = useRobot((s) => s.setAutonomy);
  const pushChat = useRobot((s) => s.pushChat);
  const mode = useRobot((s) => s.mode);
  const setMode = useRobot((s) => s.setMode);
  const applyPose = useRobot((s) => s.applyPose);
  const homeAll = useRobot((s) => s.homeAll);
  const aiThinking = useRobot((s) => s.aiThinking);
  const setAiThinking = useRobot((s) => s.setAiThinking);
  const log = useRobot((s) => s.log);
  const startMission = useRobot((s) => s.startMission);
  const lastSpeech = useRobot((s) => s.sensors.speechFinal);

  const providers = useConfig((s) => s.providers);
  const activeId = useConfig((s) => s.activeProviderId);
  const active = providers.find((p) => p.id === activeId) ?? null;
  const providerOnline = !!active && active.kind !== 'mock' && active.apiKey.trim().length > 0;

  const [text, setText] = useState('');
  const listRef = useRef<HTMLDivElement>(null);

  const send = async (t: string) => {
    const trimmed = t.trim();
    if (!trimmed) return;
    setText('');
    pushChat({ role: 'user', text: trimmed });
    setAiThinking(true);

    const actions = parseActions(trimmed);
    for (const a of actions) {
      switch (a.type) {
        case 'pose':
          if (a.value) applyPose(a.value);
          break;
        case 'home':
          homeAll();
          break;
        case 'mode':
          if (a.value) setMode(a.value as 'manual' | 'auto' | 'autonomous' | 'vr');
          break;
        case 'mission':
          if (a.value) startMission(a.value);
          break;
        case 'search':
          log('info', 'SEARCH', 'Consulta encolada: ' + a.value);
          break;
        case 'publish':
          log('warn', 'SOCIAL', 'Publicación en cola: ' + a.value);
          break;
      }
    }

    let replyText = '';
    try {
      if (providerOnline && active) {
        const history: ChatMessage[] = chat
          .filter((m) => m.role !== 'sys')
          .slice(-8)
          .map((m) => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.text }));
        history.push({ role: 'user', content: trimmed });
        const ctxNote =
          actions.length > 0
            ? `Contexto: el operador ha disparado estas acciones en el robot: ${describeActions(actions)} Responde brevemente confirmando y añadiendo una observación útil.`
            : `Contexto: modo actual=${mode}, autonomía=${Math.round(autonomy * 100)}%. Responde como la IA embarcada del InMoov, en español, breve.`;
        history.splice(history.length - 1, 0, { role: 'system', content: ctxNote });
        const r = await chatWith(active, history, { temperature: 0.6, maxTokens: 320 });
        replyText = r.text.trim();
        if (!replyText) replyText = mockReply(trimmed, { autonomy, mode }, actions);
      } else {
        replyText = mockReply(trimmed, { autonomy, mode }, actions);
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      log('err', 'AI', `Proveedor "${active?.name}" falló: ${msg}`);
      replyText = `[fallback local] ${mockReply(trimmed, { autonomy, mode }, actions)}`;
    }

    pushChat({ role: 'robot', text: replyText });
    speak(replyText);
    setAiThinking(false);
  };

  const lastSent = useRef('');
  useEffect(() => {
    if (lastSpeech && lastSpeech !== lastSent.current) {
      lastSent.current = lastSpeech;
      void send(lastSpeech);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastSpeech]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [chat.length]);

  return (
    <Panel
      title="IA conversacional"
      subtitle={active ? `${active.name} · ${active.kind}` : 'sin proveedor activo'}
      right={
        <>
          <div className="flex items-center gap-1 text-[10px] font-mono text-hud-mute">
            {providerOnline ? (
              <Wifi size={12} className="text-hud-accent2" />
            ) : (
              <WifiOff size={12} className="text-hud-warn" />
            )}
            <Brain size={12} className="text-hud-accent" />
            AUT
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={autonomy}
              onChange={(e) => setAutonomy(Number(e.target.value))}
              className="hud-range w-16"
            />
            <span className="text-hud-text w-8 text-right">{(autonomy * 100).toFixed(0)}%</span>
          </div>
        </>
      }
      bodyClass="flex flex-col gap-2"
    >
      <div ref={listRef} className="flex-1 overflow-auto space-y-1.5 pr-1 min-h-[180px] max-h-[280px]">
        {chat.map((m) => (
          <div
            key={m.id}
            className={clsx(
              'border rounded-sm px-2 py-1 text-xs',
              m.role === 'user'
                ? 'border-hud-accent/40 bg-hud-accent/5 ml-6'
                : m.role === 'robot'
                ? 'border-hud-accent2/40 bg-hud-accent2/5 mr-6'
                : 'border-hud-border text-hud-mute italic',
            )}
          >
            <div className="flex items-center gap-1 text-[10px] uppercase tracking-widest font-display mb-0.5">
              {m.role === 'robot' ? (
                <Bot size={10} className="text-hud-accent2" />
              ) : m.role === 'user' ? (
                <Sparkles size={10} className="text-hud-accent" />
              ) : null}
              <span className={clsx(m.role === 'user' ? 'text-hud-accent' : m.role === 'robot' ? 'text-hud-accent2' : 'text-hud-mute')}>
                {m.role === 'user' ? 'Operador' : m.role === 'robot' ? 'ATLAS-IA' : 'Sistema'}
              </span>
              <span className="text-hud-mute font-mono">· {new Date(m.t).toLocaleTimeString()}</span>
            </div>
            <div className="text-hud-text whitespace-pre-wrap">{m.text}</div>
          </div>
        ))}
        {aiThinking && (
          <div className="text-[10px] font-mono text-hud-mute uppercase tracking-widest animate-pulse2">
            ATLAS-IA procesando…
          </div>
        )}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void send(text);
        }}
        className="flex gap-1"
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder='Prueba: "saluda", "escanea el entorno", "inicia patrulla", "modo autónomo"…'
          className="hud-input flex-1"
        />
        <button type="submit" className="hud-btn-primary">
          <Send size={12} className="inline mr-1" /> Enviar
        </button>
      </form>
    </Panel>
  );
}
