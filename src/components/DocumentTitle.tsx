import { useEffect } from 'react';
import { content } from '../content/storefrontContent';

/** Tarayıcı sekmesindeki başlık; ekran okuyucu ve geçmiş listesi sayfaları bununla ayırt eder. `title` verilmezse ana sayfanınki yazılır. */
export function DocumentTitle({ title }: { title?: string }) {
  useEffect(() => { document.title = title ? `${title} | ${content.brandName}` : content.home.documentTitle; }, [title]);
  return null;
}
