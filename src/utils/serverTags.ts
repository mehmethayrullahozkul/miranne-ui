/**
 * Backend, açılan ilk sayfanın açıklamasını, canonical adresini ve ürün bilgisini index.html'deki `seo` işaretlerinin arasına yazar.
 * Uygulama içinde başka adrese geçilince bunlar yanlış kalır ve silinir. Google her adresi kendi yanıtından okuduğu için
 * yenileri yazılmaz. Başlık kalır; onu DocumentTitle günceller.
 */
export function removeServerTags(): void {
  const nodes = [...document.head.childNodes];
  const marker = (text: string) => nodes.findIndex((node) => node.nodeType === Node.COMMENT_NODE && node.nodeValue?.trim() === text);
  nodes.slice(marker('seo:start') + 1, Math.max(0, marker('seo:end'))).forEach((node) => { if (node.nodeName !== 'TITLE') node.remove(); });
}
