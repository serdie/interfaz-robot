import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type AiProviderKind = 'openai' | 'anthropic' | 'gemini' | 'groq' | 'openai_compat' | 'mock';

export interface AiProviderConfig {
  id: string;
  name: string;
  kind: AiProviderKind;
  apiKey: string;
  model: string;
  baseUrl?: string; // for openai_compat / self-hosted
  systemPrompt?: string;
}

export interface IntegrationCreds {
  githubPat?: string;
  googleAccessToken?: string;
  googleTokenExp?: number; // epoch ms
  twitterBearer?: string;
  instagramToken?: string;
}

interface ConfigState {
  providers: AiProviderConfig[];
  activeProviderId: string | null;
  creds: IntegrationCreds;
  addProvider(cfg: Omit<AiProviderConfig, 'id'>): string;
  updateProvider(id: string, patch: Partial<AiProviderConfig>): void;
  removeProvider(id: string): void;
  setActiveProvider(id: string | null): void;
  setCred<K extends keyof IntegrationCreds>(key: K, value: IntegrationCreds[K]): void;
  clearCreds(): void;
}

const uid = () => Math.random().toString(36).slice(2, 10);

export const DEFAULT_MODEL: Record<AiProviderKind, string> = {
  openai: 'gpt-4o-mini',
  anthropic: 'claude-3-5-sonnet-latest',
  gemini: 'gemini-1.5-flash',
  groq: 'llama-3.1-70b-versatile',
  openai_compat: 'local-model',
  mock: 'atlas-sim',
};

export const PROVIDER_META: Record<AiProviderKind, { label: string; docs: string; keyHint: string; baseHint?: string }> = {
  openai: {
    label: 'OpenAI',
    docs: 'https://platform.openai.com/api-keys',
    keyHint: 'sk-...',
  },
  anthropic: {
    label: 'Anthropic · Claude',
    docs: 'https://console.anthropic.com/settings/keys',
    keyHint: 'sk-ant-...',
  },
  gemini: {
    label: 'Google Gemini',
    docs: 'https://aistudio.google.com/apikey',
    keyHint: 'AIza...',
  },
  groq: {
    label: 'Groq',
    docs: 'https://console.groq.com/keys',
    keyHint: 'gsk_...',
  },
  openai_compat: {
    label: 'OpenAI-compatible (Ollama, LM Studio, Together…)',
    docs: 'https://github.com/ollama/ollama',
    keyHint: 'opcional',
    baseHint: 'http://localhost:11434/v1',
  },
  mock: {
    label: 'ATLAS-SIM (cerebro simulado, sin red)',
    docs: '',
    keyHint: '',
  },
};

export const useConfig = create<ConfigState>()(
  persist(
    (set) => ({
      providers: [
        {
          id: 'atlas-default',
          name: 'ATLAS-SIM (por defecto)',
          kind: 'mock',
          apiKey: '',
          model: 'atlas-sim',
          systemPrompt:
            'Eres ATLAS-IA, la IA embarcada de un robot humanoide InMoov. Respondes en español con tono profesional, técnico y breve. Puedes controlar al robot con posturas, modos y misiones.',
        },
      ],
      activeProviderId: 'atlas-default',
      creds: {},
      addProvider: (cfg) => {
        const id = uid();
        set((s) => ({ providers: [...s.providers, { ...cfg, id }] }));
        return id;
      },
      updateProvider: (id, patch) =>
        set((s) => ({
          providers: s.providers.map((p) => (p.id === id ? { ...p, ...patch } : p)),
        })),
      removeProvider: (id) =>
        set((s) => {
          const providers = s.providers.filter((p) => p.id !== id);
          const activeProviderId = s.activeProviderId === id ? (providers[0]?.id ?? null) : s.activeProviderId;
          return { providers, activeProviderId };
        }),
      setActiveProvider: (id) => set({ activeProviderId: id }),
      setCred: (key, value) => set((s) => ({ creds: { ...s.creds, [key]: value } })),
      clearCreds: () => set({ creds: {} }),
    }),
    {
      name: 'atlas-c2-config',
      version: 1,
    },
  ),
);

export function activeProvider(): AiProviderConfig | null {
  const { providers, activeProviderId } = useConfig.getState();
  return providers.find((p) => p.id === activeProviderId) ?? null;
}
