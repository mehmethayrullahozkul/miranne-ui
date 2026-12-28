import type { RuntimeEnvironment } from '../config/runtimeConfig';
import { oauthRedirectUri } from '../config/runtimeConfig';
import { authSession, type TokenSet } from './authSession';

interface ApiEnvelope<T> { success: boolean; data: T; error?: { code?: number; message?: string } }
interface RequestOptions extends RequestInit { authenticated?: boolean; retry?: boolean }

export class ApiError extends Error {
  constructor(message: string, readonly status: number, readonly code?: number) { super(message); }
}

export class HttpClient {
  private refreshPromise: Promise<boolean> | null = null;
  private sessionExpiredListener?: () => void;

  constructor(private readonly environment: RuntimeEnvironment) {}

  async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), this.environment.config.api.timeoutMs);
    const headers = new Headers(options.headers);
    const token = authSession.getTokens()?.accessToken;
    if (!(options.body instanceof FormData) && options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
    // Arayüz Türkçe; tarayıcı dili İngilizce olsa da backend hata mesajlarını Türkçe döndürsün.
    headers.set('Accept-Language', 'tr');
    if (options.authenticated !== false) {
      if (token) headers.set('Authorization', `Bearer ${token}`);
    }
    try {
      const response = await fetch(`${this.environment.config.api.baseUrl}${path}`, { ...options, headers, signal: controller.signal });
      if (response.status === 401 && options.authenticated !== false) {
        if (token && options.retry !== false && await this.refresh(token)) return this.request<T>(path, { ...options, retry: false });
        this.sessionExpiredListener?.();
        throw new ApiError('Oturum süreniz doldu. Lütfen tekrar giriş yapın.', 401);
      }
      if (response.status === 204) return undefined as T;
      const json = await response.json().catch(() => null) as ApiEnvelope<T> | null;
      if (!response.ok || json?.success === false) throw new ApiError(json?.error?.message ?? `İstek başarısız (${response.status})`, response.status, json?.error?.code);
      return (json && 'data' in json ? json.data : json) as T;
    } catch (error) {
      if (error instanceof ApiError) throw error;
      if (error instanceof DOMException && error.name === 'AbortError') throw new ApiError('İstek zaman aşımına uğradı.', 408);
      throw new ApiError('Sunucuya ulaşılamadı.', 0);
    } finally { window.clearTimeout(timer); }
  }

  /** Oturum bittiğinde ve yenilenemediğinde çağrılır; dönen fonksiyon dinlemeyi bırakır. */
  onSessionExpired(listener: () => void): () => void {
    this.sessionExpiredListener = listener;
    return () => { this.sessionExpiredListener = undefined; };
  }

  private async refresh(rejectedToken: string): Promise<boolean> {
    if (this.refreshPromise) return this.refreshPromise;
    this.refreshPromise = this.refreshAcrossTabs(rejectedToken).finally(() => { this.refreshPromise = null; });
    return this.refreshPromise;
  }

  /** Yenileme token'ı tek kullanımlıktır: sekmeler sırayla yeniler, geç kalan sekme diğerinin aldığı token'ı kullanır. */
  private async refreshAcrossTabs(rejectedToken: string): Promise<boolean> {
    const run = async () => {
      const current = authSession.getTokens()?.accessToken;
      return current && current !== rejectedToken ? true : this.performRefresh();
    };
    return navigator.locks ? navigator.locks.request('miranne.auth.refresh', run) : run();
  }

  private async performRefresh(): Promise<boolean> {
    const refreshToken = authSession.getTokens()?.refreshToken;
    if (!refreshToken) { authSession.clearTokens(); return false; }
    const oauth = this.environment.config.oauth[this.environment.shell];
    const body = new URLSearchParams({ grant_type: 'refresh_token', client_id: oauth.clientId, refresh_token: refreshToken });
    const response = await fetch(`${this.environment.config.api.baseUrl}/oauth2/token`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
    if (response.status === 400 || response.status === 401) { authSession.clearTokens(); return false; }
    if (!response.ok) throw new ApiError('Oturum yenilenemedi, lütfen tekrar deneyin.', response.status);
    const token = await response.json() as Record<string, string | number>;
    this.storeOAuthToken(token);
    return true;
  }

  storeOAuthToken(token: Record<string, string | number>): TokenSet {
    const set: TokenSet = {
      accessToken: String(token.access_token), refreshToken: token.refresh_token ? String(token.refresh_token) : undefined,
      expiresAt: Date.now() + Number(token.expires_in ?? 900) * 1000,
      scope: String(token.scope ?? ''), idToken: token.id_token ? String(token.id_token) : undefined,
    };
    authSession.setTokens(set);
    return set;
  }

  redirectUri(): string { return oauthRedirectUri(this.environment); }
}
