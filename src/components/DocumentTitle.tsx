import { useEffect } from 'react';
import { content } from '../content/storefrontContent';

/** Tarayıcı sekmesindeki başlık; ekran okuyucu ve geçmiş listesi sayfaları bununla ayırt eder. */
export function DocumentTitle({ title }: { title?: string }) {
  useEffect(() => { document.title = title ? `${title} | ${content.brandName}` : content.brandName; }, [title]);
  return null;
}
