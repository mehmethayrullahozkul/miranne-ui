import { useMemo, type ImgHTMLAttributes } from 'react';
import type { StoredImage } from '../models';
import { photoSizes, type PhotoFrame } from '../utils/photoFrames';

/** Görselin adresi -> tarayıcının en son indirdiği boyu. */
const loadedFiles = new Map<string, string>();

interface PhotoProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet' | 'sizes' | 'width' | 'height' | 'style' | 'onLoad'> { image: StoredImage; frame: PhotoFrame }

/**
 * Yüklenmiş ürün ya da kategori fotoğrafı; tarayıcı, çerçeveye yetecek en küçük boyu indirir. Başka boyu daha önce
 * inmişse (listeden ürün sayfasına geçerken) yenisi gelene kadar o görünür.
 */
export function Photo({ image: { url, width, height, variants }, frame, ...props }: PhotoProps) {
  const loadedFile = useMemo(() => loadedFiles.get(url), [url]);
  const sized = width > 0 && variants.length > 0;
  return (
    <img
      {...props}
      width={width || undefined}
      height={height || undefined}
      style={loadedFile ? { background: `url("${loadedFile}") center / cover` } : undefined}
      onLoad={({ currentTarget }) => { loadedFiles.set(url, currentTarget.currentSrc); }}
      sizes={sized ? photoSizes(frame, width / height) : undefined}
      srcSet={sized ? [...variants, { url, width }].map((file) => `${file.url} ${file.width}w`).join(', ') : undefined}
      src={url}
    />
  );
}
