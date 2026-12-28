import { useMemo, useRef, useState } from 'react';
import type { Product } from '../models';

/** Kaydırılabilir büyük görsel ve altında küçük görseller. Tek görselde yalnızca büyük görsel çizilir. */
export function ProductGallery({ product }: { product: Product }) {
  const strip = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const images = useMemo(() => [...product.images].sort((left, right) => Number(right.isPrimary) - Number(left.isPrimary) || left.displayOrder - right.displayOrder), [product.images]);

  if (images.length < 2) return <div className="gallery"><div className="detail-image"><img src={product.imageUrl} alt={product.name} fetchPriority="high" /></div></div>;

  const show = (index: number) => {
    const element = strip.current;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    element?.scrollTo({ left: index * element.clientWidth, behavior: still ? 'auto' : 'smooth' });
  };

  return (
    <div className="gallery">
      <div className="gallery-strip" ref={strip} tabIndex={0} role="group" aria-label={`${product.name} görselleri`}
        onScroll={({ currentTarget }) => setCurrent(Math.round(currentTarget.scrollLeft / currentTarget.clientWidth))}>
        {images.map((image, index) => <div className="detail-image" key={image.id}><img src={image.url} alt={`${product.name}, ${index + 1}. görsel`} loading={index ? 'lazy' : undefined} fetchPriority={index ? undefined : 'high'} /></div>)}
      </div>
      <div className="gallery-thumbs">
        {images.map((image, index) => (
          <button key={image.id} aria-label={`${index + 1}. görseli göster`} aria-current={index === current || undefined} onClick={() => show(index)}><img src={image.url} alt="" /></button>
        ))}
      </div>
    </div>
  );
}
