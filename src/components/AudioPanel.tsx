import { useEffect, useRef, useState } from 'react';
import { Panel } from './Panel';
import { useRobot } from '../store/robot';
import { createSTT, hasSTT, hasTTS, speak } from '../lib/speech';
import type { STT } from '../lib/speech';
import { Mic, MicOff, Volume2 } from 'lucide-react';

export function AudioPanel() {
  const [active, setActive] = useState(false);
  const sttRef = useRef<STT | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const interim = useRobot((s) => s.sensors.speechInterim);
  const final = useRobot((s) => s.sensors.speechFinal);
  const setSensor = useRobot((s) => s.setSensor);
  const pushChat = useRobot((s) => s.pushChat);
  const log = useRobot((s) => s.log);
  const [ttsText, setTtsText] = useState('Hola, soy tu robot InMoov. Operativo y a la escucha.');

  const stop = () => {
    sttRef.current?.stop();
    sttRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    analyserRef.current = null;
    cancelAnimationFrame(rafRef.current!);
    setActive(false);
    setSensor('micActive', false);
    setSensor('micLevel', 0);
  };

  const start = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = s;
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const src = ctx.createMediaStreamSource(s);
      const an = ctx.createAnalyser();
      an.fftSize = 512;
      src.connect(an);
      analyserRef.current = an;
      setActive(true);
      setSensor('micActive', true);
      log('ok', 'AUDIO', 'Micrófono activo.');

      // draw waveform
      const buf = new Uint8Array(an.frequencyBinCount);
      const c = canvasRef.current!;
      const draw = () => {
        if (!analyserRef.current) return;
        an.getByteTimeDomainData(buf);
        const cx = c.getContext('2d')!;
        const W = (c.width = c.clientWidth);
        const H = (c.height = c.clientHeight);
        cx.fillStyle = '#05080d';
        cx.fillRect(0, 0, W, H);
        cx.lineWidth = 1.5;
        cx.strokeStyle = '#00e5ff';
        cx.shadowColor = '#00e5ff';
        cx.shadowBlur = 6;
        cx.beginPath();
        let sum = 0;
        for (let i = 0; i < buf.length; i++) {
          const v = (buf[i] - 128) / 128;
          sum += Math.abs(v);
          const x = (i / buf.length) * W;
          const y = H / 2 + v * (H / 2);
          if (i === 0) cx.moveTo(x, y);
          else cx.lineTo(x, y);
        }
        cx.stroke();
        setSensor('micLevel', sum / buf.length);
        rafRef.current = requestAnimationFrame(draw);
      };
      draw();

      // STT
      const stt = createSTT('es-ES');
      if (stt) {
        sttRef.current = stt;
        stt.onResult((i, f) => {
          setSensor('speechInterim', i);
          if (f) {
            setSensor('speechFinal', f);
            pushChat({ role: 'user', text: f });
            log('info', 'STT', '→ ' + f.trim());
          }
        });
        stt.onError((e) => log('err', 'STT', e));
        stt.start();
      }
    } catch (e) {
      log('err', 'AUDIO', 'Error micrófono: ' + (e as Error).message);
    }
  };

  useEffect(() => () => stop(), []);

  return (
    <Panel
      title="Audio IA · voz"
      subtitle={hasSTT() ? 'STT + TTS nativo' : 'STT no soportado por el navegador'}
      right={
        <button className={active ? 'hud-btn-danger' : 'hud-btn-primary'} onClick={() => (active ? stop() : start())}>
          {active ? (
            <>
              <MicOff size={12} className="inline mr-1" /> Detener
            </>
          ) : (
            <>
              <Mic size={12} className="inline mr-1" /> Activar
            </>
          )}
        </button>
      }
      bodyClass="space-y-2"
    >
      <div className="hud-label">Espectro del micrófono</div>
      <div className="h-16 bg-hud-bg border border-hud-border rounded-sm">
        <canvas ref={canvasRef} className="w-full h-full" />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <div className="hud-label">Transcripción en vivo</div>
          <div className="bg-hud-bg border border-hud-border rounded-sm p-2 text-xs font-mono h-20 overflow-auto">
            <div className="text-hud-mute">{interim || '…'}</div>
            <div className="text-hud-accent2">{final}</div>
          </div>
        </div>
        <div>
          <div className="hud-label">Text-to-Speech</div>
          <textarea
            value={ttsText}
            onChange={(e) => setTtsText(e.target.value)}
            className="hud-input w-full h-14 resize-none"
          />
          <div className="flex gap-1 mt-1">
            <button
              className="hud-btn-primary flex-1"
              disabled={!hasTTS()}
              onClick={() => {
                speak(ttsText);
                log('info', 'TTS', '“' + ttsText.slice(0, 60) + '”');
              }}
            >
              <Volume2 size={12} className="inline mr-1" /> Hablar
            </button>
          </div>
        </div>
      </div>
    </Panel>
  );
}
