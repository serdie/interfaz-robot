// Command parser and simulated fallback AI.
// The real conversational response can come from an external provider (see lib/providers.ts).

import { POSES } from '../data/poses';

export interface AiAction {
  type: 'pose' | 'speak' | 'mode' | 'home' | 'scan' | 'search' | 'publish' | 'mission';
  value?: string;
}

export interface AiReply {
  text: string;
  actions: AiAction[];
}

const POSE_WORDS: Record<string, string> = {
  saluda: 'wave',
  saludo: 'wave',
  hola: 'wave',
  apunta: 'point',
  apuntar: 'point',
  puño: 'fist',
  puno: 'fist',
  cierra: 'fist',
  'abre la mano': 'open',
  abre: 'open',
  reposo: 'rest',
  descansa: 'rest',
  piensa: 'think',
  pensar: 'think',
  alerta: 'alert',
  escanea: 'scan',
  escaneo: 'scan',
  'mira alrededor': 'scan',
};

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

// Extract executable actions from a user command. Used regardless of which
// provider answers — so even real LLMs can't get in the way of actuation.
export function parseActions(userText: string): AiAction[] {
  const t = userText.toLowerCase().trim();
  const actions: AiAction[] = [];

  for (const [k, v] of Object.entries(POSE_WORDS)) {
    if (t.includes(k)) {
      actions.push({ type: 'pose', value: v });
      break;
    }
  }
  if (/\b(home|inicial|neutra|reset)\b/.test(t)) actions.push({ type: 'home' });
  if (/\b(escan|scan|barrido|radar)/.test(t)) actions.push({ type: 'scan' });
  if (/\b(autonom|autonomo|autónomo)/.test(t)) actions.push({ type: 'mode', value: 'autonomous' });
  if (/\bmanual\b/.test(t)) actions.push({ type: 'mode', value: 'manual' });
  if (/\b(vr|realidad virtual|quest)\b/.test(t)) actions.push({ type: 'mode', value: 'vr' });
  if (/\b(patrulla|patrullar|perimetro|perímetro)\b/.test(t)) actions.push({ type: 'mission', value: 'mission_patrol' });
  if (/\b(recib|visita|bienvenid)/.test(t)) actions.push({ type: 'mission', value: 'mission_greet' });
  if (/\b(inspecc|dictado|informe)/.test(t)) actions.push({ type: 'mission', value: 'mission_inspect' });
  if (/\b(busca|buscar|google|internet)\b/.test(t)) actions.push({ type: 'search', value: t });
  if (/\b(publica|tuitea|tweet|instagram|post)\b/.test(t)) actions.push({ type: 'publish', value: t });

  return actions;
}

export function describeActions(actions: AiAction[]): string {
  const parts: string[] = [];
  for (const a of actions) {
    switch (a.type) {
      case 'pose': {
        const p = POSES.find((x) => x.id === a.value);
        if (p) parts.push(`Ejecutando postura "${p.label}".`);
        break;
      }
      case 'home':
        parts.push('Volviendo a posición nominal.');
        break;
      case 'scan':
        parts.push('Iniciando barrido perimetral de 360 grados.');
        break;
      case 'mode':
        parts.push(`Modo ${a.value} activado.`);
        break;
      case 'mission':
        parts.push(`Lanzando misión ${a.value}.`);
        break;
      case 'search':
        parts.push('Consulta enviada al módulo de búsqueda.');
        break;
      case 'publish':
        parts.push('Publicación enviada a la cola de redes sociales.');
        break;
    }
  }
  return parts.join(' ');
}

// Mock conversational fallback (used when no provider is configured).
export function mockReply(userText: string, ctx: { autonomy: number; mode: string }, actions: AiAction[]): string {
  const t = userText.toLowerCase().trim();
  let text = describeActions(actions);
  if (!text) {
    if (/hola|hey|buenas/.test(t)) {
      text = pick([
        'Hola, operador. ¿En qué puedo asistirte?',
        'Sistemas nominales. Listo para órdenes.',
        'Hola. Mis sensores están activos y escuchando.',
      ]);
    } else if (/quien|quién|eres/.test(t)) {
      text = 'Soy la IA embarcada del InMoov bajo el protocolo ATLAS-C2. Autonomía nivel ' + Math.round(ctx.autonomy * 100) + '%.';
    } else if (/bateria|batería|estado|diagnost/.test(t)) {
      text = 'Todos los subsistemas están nominales. Voltaje estable, corriente en rango, temperatura dentro de umbrales.';
    } else if (/gracias|thanks/.test(t)) {
      text = 'A tu servicio.';
    } else if (t.length === 0) {
      text = 'Señal recibida. Esperando instrucción.';
    } else {
      text = pick([
        'Procesando. Intención inferida con confianza media. Puedes ser más específico.',
        'No reconozco esa orden en el registro actual. Prueba: "saluda", "escanea", "patrulla".',
        'Comando en fase exploratoria. Registro la petición en la memoria de sesión.',
      ]);
    }
  }
  return text.trim();
}

// Legacy entry point used by any remaining call sites — kept for compatibility.
export function reply(userText: string, ctx: { autonomy: number; mode: string }): AiReply {
  const actions = parseActions(userText);
  const text = mockReply(userText, ctx, actions);
  return { text, actions: [...actions, { type: 'speak', value: text }] };
}
