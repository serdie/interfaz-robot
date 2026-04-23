import type { AiProviderConfig } from '../store/config';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ChatOpts {
  signal?: AbortSignal;
  temperature?: number;
  maxTokens?: number;
}

export interface ChatResult {
  text: string;
  usage?: { in: number; out: number };
  raw?: unknown;
}

export async function chatWith(cfg: AiProviderConfig, messages: ChatMessage[], opts: ChatOpts = {}): Promise<ChatResult> {
  const sys = cfg.systemPrompt?.trim();
  const finalMessages = sys ? [{ role: 'system' as const, content: sys }, ...messages.filter((m) => m.role !== 'system')] : messages;

  switch (cfg.kind) {
    case 'openai':
      return openaiChat('https://api.openai.com/v1', cfg.apiKey, cfg.model, finalMessages, opts);
    case 'groq':
      return openaiChat('https://api.groq.com/openai/v1', cfg.apiKey, cfg.model, finalMessages, opts);
    case 'openai_compat':
      return openaiChat((cfg.baseUrl || 'http://localhost:11434/v1').replace(/\/$/, ''), cfg.apiKey, cfg.model, finalMessages, opts);
    case 'anthropic':
      return anthropicChat(cfg.apiKey, cfg.model, finalMessages, opts);
    case 'gemini':
      return geminiChat(cfg.apiKey, cfg.model, finalMessages, opts);
    case 'mock':
      return { text: '' };
    default:
      throw new Error('Proveedor no soportado: ' + cfg.kind);
  }
}

async function openaiChat(
  base: string,
  apiKey: string,
  model: string,
  messages: ChatMessage[],
  opts: ChatOpts,
): Promise<ChatResult> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (apiKey) headers['Authorization'] = `Bearer ${apiKey}`;
  const res = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model,
      messages,
      temperature: opts.temperature ?? 0.6,
      max_tokens: opts.maxTokens ?? 512,
    }),
    signal: opts.signal,
  });
  if (!res.ok) throw new Error(`OpenAI-compat ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return {
    text: data.choices?.[0]?.message?.content ?? '',
    usage: data.usage ? { in: data.usage.prompt_tokens, out: data.usage.completion_tokens } : undefined,
    raw: data,
  };
}

async function anthropicChat(apiKey: string, model: string, messages: ChatMessage[], opts: ChatOpts): Promise<ChatResult> {
  const system = messages.find((m) => m.role === 'system')?.content ?? '';
  const rest = messages.filter((m) => m.role !== 'system').map((m) => ({ role: m.role, content: m.content }));
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model,
      system,
      messages: rest,
      max_tokens: opts.maxTokens ?? 512,
      temperature: opts.temperature ?? 0.6,
    }),
    signal: opts.signal,
  });
  if (!res.ok) throw new Error(`Anthropic ${res.status}: ${await res.text()}`);
  const data = await res.json();
  const text = (data.content || []).map((c: { type: string; text?: string }) => (c.type === 'text' ? c.text ?? '' : '')).join('');
  return { text, raw: data };
}

async function geminiChat(apiKey: string, model: string, messages: ChatMessage[], opts: ChatOpts): Promise<ChatResult> {
  const system = messages.find((m) => m.role === 'system')?.content;
  const contents = messages
    .filter((m) => m.role !== 'system')
    .map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] }));
  const body: Record<string, unknown> = {
    contents,
    generationConfig: { temperature: opts.temperature ?? 0.6, maxOutputTokens: opts.maxTokens ?? 512 },
  };
  if (system) body.systemInstruction = { role: 'user', parts: [{ text: system }] };
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: opts.signal,
    },
  );
  if (!res.ok) throw new Error(`Gemini ${res.status}: ${await res.text()}`);
  const data = await res.json();
  const text = (data.candidates?.[0]?.content?.parts || []).map((p: { text?: string }) => p.text ?? '').join('');
  return { text, raw: data };
}
