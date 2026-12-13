const TOKEN_KEY = 'miranne.auth.tokens';
const PKCE_KEY = 'miranne.auth.pkce';

export interface TokenSet {
  accessToken: string;
  refreshToken?: string;
  expiresAt: number;
  scope: string;
  idToken?: string;
}

interface PkceState { verifier: string; state: string; returnTo: string }

/** Sayfa, yetkilendirme sunucusundan `/callback?code=…` (ya da `?error=…`) ile mi açıldı? */
export function isOAuthCallback(): boolean {
  const params = new URLSearchParams(window.location.search);
  return window.location.pathname === '/callback' && (params.has('code') || params.has('error'));
}

export const authSession = {
  getTokens(): TokenSet | null {
    try { return JSON.parse(localStorage.getItem(TOKEN_KEY) ?? 'null') as TokenSet | null; } catch { return null; }
  },
  setTokens(tokens: TokenSet) { localStorage.setItem(TOKEN_KEY, JSON.stringify(tokens)); },
  clearTokens() { localStorage.removeItem(TOKEN_KEY); sessionStorage.removeItem(PKCE_KEY); },
  setPkce(value: PkceState) { sessionStorage.setItem(PKCE_KEY, JSON.stringify(value)); },
  takePkce(): PkceState | null {
    try {
      const value = JSON.parse(sessionStorage.getItem(PKCE_KEY) ?? 'null') as PkceState | null;
      sessionStorage.removeItem(PKCE_KEY);
      return value;
    } catch { return null; }
  },
};

function base64Url(bytes: Uint8Array): string {
  let binary = '';
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}

export function randomUrlSafe(size = 48): string {
  return base64Url(crypto.getRandomValues(new Uint8Array(size)));
}

export async function createPkceChallenge(verifier: string): Promise<string> {
  return base64Url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))));
}
