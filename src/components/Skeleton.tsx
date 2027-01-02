export function ProductGridSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="product-grid" role="status" aria-label="Ürünler yükleniyor">
      {Array.from({ length: count }, (_, index) => (
        <div key={index}><span className="skeleton skeleton-media" /><span className="skeleton skeleton-line" /><span className="skeleton skeleton-line short" /></div>
      ))}
    </div>
  );
}

export function ListSkeleton({ count = 3, label }: { count?: number; label: string }) {
  return (
    <div className="skeleton-list" role="status" aria-label={label}>
      {Array.from({ length: count }, (_, index) => <span className="skeleton skeleton-row" key={index} />)}
    </div>
  );
}
