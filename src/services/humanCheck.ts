interface TurnstileOptions {
  sitekey: string; language: string; theme: 'light'; appearance: 'interaction-only';
  callback: (token: string) => void; 'error-callback': () => boolean; 'timeout-callback': () => void; 'unsupported-callback': () => void;
}
interface Turnstile { render(container: HTMLElement, options: TurnstileOptions): string | undefined; remove(widgetId: string): void }

declare global {
  interface Window { turnstile?: Turnstile }
}

const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
const FAILED = 'Güvenlik doğrulaması tamamlanamadı. Reklam engelleyiciniz varsa kapatıp tekrar deneyin.';

let loading: Promise<Turnstile> | undefined;

function loadTurnstile(): Promise<Turnstile> {
  loading ??= new Promise<Turnstile>((resolve, reject) => {
    const script = document.createElement('script');
    const fail = () => { loading = undefined; script.remove(); reject(new Error(FAILED)); };
    script.src = SCRIPT_URL;
    script.onload = () => { if (window.turnstile) resolve(window.turnstile); else fail(); };
    script.onerror = fail;
    document.head.append(script);
  });
  return loading;
}

/**
 * Cloudflare Turnstile'dan tek kullanımlık token alır. Çoğu ziyaretçi bir şey görmez; gerekirse ekranın altında
 * bir onay kutusu çıkar.
 */
export async function requestHumanToken(siteKey: string): Promise<string> {
  const turnstile = await loadTurnstile();
  // Açık bir <dialog> dışındaki öğelere tıklanamaz; onay kutusu onun içinde olmalı.
  const host = document.querySelector<HTMLElement>('dialog[open]') ?? document.body;
  const container = document.createElement('div');
  container.className = 'human-check';
  host.append(container);
  let widgetId: string | undefined;
  let fail = () => {};
  try {
    return await new Promise<string>((resolve, reject) => {
      fail = () => reject(new Error(FAILED));
      // Pencere kapatılırsa token hiç gelmez; istek beklemede kalmasın.
      host.addEventListener('close', fail);
      widgetId = turnstile.render(container, {
        sitekey: siteKey, language: 'tr', theme: 'light', appearance: 'interaction-only', callback: resolve,
        'error-callback': () => { fail(); return true; }, 'timeout-callback': fail, 'unsupported-callback': fail,
      });
    });
  } finally {
    host.removeEventListener('close', fail);
    if (widgetId) turnstile.remove(widgetId);
    container.remove();
  }
}
