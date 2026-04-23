// Minimal client-side Google OAuth 2.0 implicit flow (token response).
// Useful for single-page demos — token lives in memory/localStorage.
// Scope focused on Google Drive read-only. Adjust in UI if needed.

export interface GoogleTokenResult {
  access_token: string;
  expires_in: number;
  token_type: string;
}

const STORAGE_NONCE_KEY = 'atlas-google-oauth-nonce';

export function buildGoogleAuthUrl(clientId: string, redirectUri: string, scope: string): string {
  const nonce = Math.random().toString(36).slice(2);
  localStorage.setItem(STORAGE_NONCE_KEY, nonce);
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'token',
    scope,
    include_granted_scopes: 'true',
    state: nonce,
    prompt: 'consent',
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export function parseHashToken(): GoogleTokenResult | null {
  const hash = window.location.hash.replace(/^#/, '');
  if (!hash) return null;
  const params = new URLSearchParams(hash);
  const access_token = params.get('access_token');
  if (!access_token) return null;
  const state = params.get('state');
  const expected = localStorage.getItem(STORAGE_NONCE_KEY);
  if (expected && state && expected !== state) return null;
  localStorage.removeItem(STORAGE_NONCE_KEY);
  window.history.replaceState({}, document.title, window.location.pathname + window.location.search);
  return {
    access_token,
    expires_in: Number(params.get('expires_in') || '3600'),
    token_type: params.get('token_type') || 'Bearer',
  };
}
