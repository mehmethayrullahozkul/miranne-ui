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
