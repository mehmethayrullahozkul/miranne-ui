import { useMemo, useRef, useState } from 'react';
import type { Product, ProductImage } from '../models';
import { scrollMotion } from '../utils/pageFocus';
import { PHOTO_FRAMES } from '../utils/photoFrames';
import { Photo } from './Photo';

/** Kaydırılabilir büyük görsel ve altında küçük görseller. Tek görselde yalnızca büyük görsel çizilir. */
export function ProductGallery({ product }: { product: Product }) {
  const strip = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const images = useMemo(() => [...product.images].sort((left, right) => Number(right.isPrimary) - Number(left.isPrimary) || left.displayOrder - right.displayOrder), [product.images]);

  if (images.length < 2) return <div className="gallery"><div className="detail-image"><Photo image={product.image} frame={PHOTO_FRAMES.gallery} alt={images[0]?.altText || product.name} fetchPriority="high" /></div></div>;

  const show = (index: number) => {
    const element = strip.current;
    element?.scrollTo({ left: index * element.clientWidth, behavior: scrollMotion() });
  };

  return (
    <div className="gallery">
      <div className="gallery-strip" ref={strip} tabIndex={0} role="group" aria-label={`${product.name} görselleri`}
        onScroll={({ currentTarget }) => setCurrent(Math.round(currentTarget.scrollLeft / currentTarget.clientWidth))}>
        {images.map((image, index) => <div className="detail-image" key={image.id}><Photo image={image} frame={PHOTO_FRAMES.gallery} alt={imageText(product, image, index)} loading={index ? 'lazy' : undefined} fetchPriority={index ? undefined : 'high'} /></div>)}
      </div>
      <div className="gallery-thumbs">
        {images.map((image, index) => (
          <button key={image.id} aria-label={`${index + 1}. görseli göster`} aria-current={index === current || undefined} onClick={() => show(index)}><Photo image={image} frame={PHOTO_FRAMES.galleryThumb} alt="" /></button>
        ))}
      </div>
    </div>
  );
}

/** Panelde yazılan açıklama; yazılmadıysa görseller sırasıyla ayırt edilir. */
function imageText(product: Product, { altText }: ProductImage, index: number): string {
  return altText && altText !== product.name ? altText : `${product.name}, ${index + 1}. görsel`;
}
