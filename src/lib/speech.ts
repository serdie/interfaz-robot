// Lightweight wrappers around the Web Speech API (STT + TTS).
// STT uses SpeechRecognition if available (Chrome, Edge, Safari on iOS 14.5+).

type AnyWindow = typeof window & {
  SpeechRecognition?: any;
  webkitSpeechRecognition?: any;
};

export function hasSTT(): boolean {
  const w = window as AnyWindow;
  return !!(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function hasTTS(): boolean {
  return 'speechSynthesis' in window;
}

export function speak(text: string, opts?: { lang?: string; rate?: number; pitch?: number; voice?: string }) {
  if (!hasTTS() || !text) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = opts?.lang ?? 'es-ES';
  u.rate = opts?.rate ?? 1;
  u.pitch = opts?.pitch ?? 0.95;
  if (opts?.voice) {
    const v = window.speechSynthesis.getVoices().find((x) => x.name === opts.voice);
    if (v) u.voice = v;
  }
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
  return u;
}

export function stopSpeak() {
  if (hasTTS()) window.speechSynthesis.cancel();
}

export interface STT {
  start(): void;
  stop(): void;
  onResult(cb: (interim: string, final: string) => void): void;
  onState(cb: (active: boolean) => void): void;
  onError(cb: (err: string) => void): void;
}

export function createSTT(lang = 'es-ES'): STT | null {
  const w = window as AnyWindow;
  const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!SR) return null;
  const rec = new SR();
  rec.lang = lang;
  rec.continuous = true;
  rec.interimResults = true;

  let onResultCb: ((i: string, f: string) => void) | null = null;
  let onStateCb: ((a: boolean) => void) | null = null;
  let onErrorCb: ((e: string) => void) | null = null;
  let active = false;

  rec.onstart = () => {
    active = true;
    onStateCb?.(true);
  };
  rec.onend = () => {
    if (active) {
      // auto-restart until stop() called
      try {
        rec.start();
      } catch {
        active = false;
        onStateCb?.(false);
      }
    } else {
      onStateCb?.(false);
    }
  };
  rec.onerror = (e: any) => {
    onErrorCb?.(String(e.error || e.message || 'speech_error'));
  };
  rec.onresult = (ev: any) => {
    let interim = '';
    let final = '';
    for (let i = ev.resultIndex; i < ev.results.length; i++) {
      const r = ev.results[i];
      if (r.isFinal) final += r[0].transcript;
      else interim += r[0].transcript;
    }
    onResultCb?.(interim, final);
  };

  return {
    start() {
      active = true;
      try {
        rec.start();
      } catch {
        /* already started */
      }
    },
    stop() {
      active = false;
      try {
        rec.stop();
      } catch {
        /* noop */
      }
    },
    onResult(cb) {
      onResultCb = cb;
    },
    onState(cb) {
      onStateCb = cb;
    },
    onError(cb) {
      onErrorCb = cb;
    },
  };
}
