/**
 * Yeni sayfa açılınca klavye ve ekran okuyucu eski sayfadaki düğmede kalmasın: odak sayfa başlığına, başlık henüz
 * yüklenmediyse sayfanın kendisine geçer. Sayfa odağı kendisi bir yere verdiyse (arama kutusu gibi) dokunulmaz.
 */
export function focusPage(): void {
  const page = document.querySelector<HTMLElement>('.app-scroll > main');
  if (!page || page.contains(document.activeElement)) return;
  const target = page.querySelector<HTMLElement>('h1') ?? page;
  target.tabIndex = -1;
  target.focus({ preventScroll: true });
}

/** Hatalı gönderilen formda ilk hatalı alana gider; ekran okuyucu alanı hata metniyle birlikte okur. */
export function focusFirstInvalid(form: Element | null): void {
  window.requestAnimationFrame(() => form?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
}

/** Hareketi azaltmak isteyen ziyaretçide kaydırma animasyonsuz yapılır. */
export function scrollMotion(): ScrollBehavior {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
}
