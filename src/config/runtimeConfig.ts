export type AppShell = 'storefront' | 'admin';
export type AppProfile = 'mock' | 'prod';

interface OAuthClientConfig {
  clientId: string;
  scopes: string[];
  callbackPath: string;
}

export interface RuntimeConfig {
  brandName: string;
  hosts: Record<AppShell, string[]>;
  api: { baseUrl: string; timeoutMs: number };
  oauth: Record<AppShell, OAuthClientConfig>;
}

export interface RuntimeEnvironment {
  config: RuntimeConfig;
  shell: AppShell;
  profile: AppProfile;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function validateConfig(value: unknown): RuntimeConfig {
  const config = value as Partial<RuntimeConfig>;
  if (!config || typeof config !== 'object'
    || typeof config.brandName !== 'string'
    || !config.hosts || !isStringArray(config.hosts.storefront) || !isStringArray(config.hosts.admin)
    || !config.api || typeof config.api.baseUrl !== 'string' || typeof config.api.timeoutMs !== 'number'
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

export async function loadRuntimeEnvironment(): Promise<RuntimeEnvironment> {
  const response = await fetch('/config/app-config.json', { cache: 'no-store' });
  if (!response.ok) throw new Error('Uygulama yapılandırması yüklenemedi.');
  const config = validateConfig(await response.json());
  const profile: AppProfile = import.meta.env.VITE_APP_PROFILE === 'prod' ? 'prod' : 'mock';
  return { config, profile, shell: resolveShell(config) };
}

export function oauthRedirectUri(environment: RuntimeEnvironment): string {
  return `${window.location.origin}${environment.config.oauth[environment.shell].callbackPath}`;
}
