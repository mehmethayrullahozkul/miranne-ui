export type AppShell = 'storefront' | 'admin';

interface OAuthClientConfig {
  clientId: string;
  scopes: string[];
  callbackPath: string;
}

export interface RuntimeConfig {
  brandName: string;
  hosts: Record<AppShell, string[]>;
  /** baseUrls: tarayıcıdaki alan adı (portsuz) -> backend adresi. */
  api: { baseUrls: Record<string, string>; timeoutMs: number };
  oauth: Record<AppShell, OAuthClientConfig>;
}

export interface RuntimeEnvironment {
  config: RuntimeConfig;
  shell: AppShell;
  apiBaseUrl: string;
}

declare global {
  interface Window { /** index.html içinde başlatılır. */ appConfigRequest: Promise<Response> }
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function validateConfig(value: unknown): RuntimeConfig {
  const config = value as Partial<RuntimeConfig>;
  if (!config || typeof config !== 'object'
    || typeof config.brandName !== 'string'
    || !config.hosts || !isStringArray(config.hosts.storefront) || !isStringArray(config.hosts.admin)
    || !config.api || !config.api.baseUrls || !isStringArray(Object.values(config.api.baseUrls)) || typeof config.api.timeoutMs !== 'number'
    || !config.oauth?.storefront || !config.oauth.admin
    || !isStringArray(config.oauth.storefront.scopes) || !isStringArray(config.oauth.admin.scopes)) {
    throw new Error('app-config.json geçerli bir Miranne yapılandırması değil.');
  }
  return config as RuntimeConfig;
}

function resolveShell(config: RuntimeConfig): AppShell {
  const host = window.location.host.toLocaleLowerCase('en-US');
  const match = (Object.keys(config.hosts) as AppShell[])
    .find((shell) => config.hosts[shell].some((entry) => entry.toLocaleLowerCase('en-US') === host));
  if (!match) throw new Error(`Tanımsız uygulama adresi: ${host}`);
  return match;
}

function resolveApiBaseUrl(config: RuntimeConfig): string {
  const { hostname } = window.location;
  const baseUrl = config.api.baseUrls[hostname];
  if (!baseUrl) throw new Error(`API adresi tanımsız: ${hostname}`);
  return baseUrl;
}

export async function loadRuntimeEnvironment(): Promise<RuntimeEnvironment> {
  const response = await window.appConfigRequest;
  if (!response.ok) throw new Error('Uygulama yapılandırması yüklenemedi.');
  const config = validateConfig(await response.json());
  return { config, shell: resolveShell(config), apiBaseUrl: resolveApiBaseUrl(config) };
}

export function oauthRedirectUri(environment: RuntimeEnvironment): string {
  return `${window.location.origin}${environment.config.oauth[environment.shell].callbackPath}`;
}
