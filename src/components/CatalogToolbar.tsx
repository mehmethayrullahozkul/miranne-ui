import { useState } from 'react';
import { useApp } from '../hooks/useApp';
import { activeFilterCount, priceDigits, SORT_KEYS, type CatalogFilters, type SortKey } from '../utils/catalog';
import { CheckboxField, FormField } from './FormField';
import { Icon } from './Icon';

interface CatalogToolbarProps {
  filters: CatalogFilters;
  onChange: (changes: Partial<CatalogFilters>) => void;
  onClear: () => void;
}

export function CatalogToolbar({ filters, onChange, onClear }: CatalogToolbarProps) {
  const { data } = useApp();
  const count = activeFilterCount(filters);
  const [open, setOpen] = useState(count > 0);
  if (!data) return null;
  const copy = data.content.products;
  const sortLabels: Record<SortKey, string> = { recommended: copy.sortRecommended, newest: copy.sortNewest, 'price-asc': copy.sortAscending, 'price-desc': copy.sortDescending };

  return (
    <div className="catalog-toolbar">
      <button className="filter-toggle" aria-expanded={open} aria-controls="catalog-filters" onClick={() => setOpen((value) => !value)}>
        <Icon name="filter" size={18} />{count ? `${copy.filter} (${count})` : copy.filter}
      </button>
      <label className="sort-field">
        <span className="visually-hidden">{copy.sortLabel}</span>
        <select value={filters.sort} onChange={(event) => onChange({ sort: event.target.value as SortKey })}>
          {SORT_KEYS.map((key) => <option key={key} value={key}>{sortLabels[key]}</option>)}
        </select>
        <Icon name="chevron" size={16} />
      </label>
      <div className="filter-panel" id="catalog-filters" hidden={!open}>
        <FormField id="min-price" label={copy.minPrice} inputMode="numeric" placeholder="₺" value={filters.minPrice} onChange={(event) => onChange({ minPrice: priceDigits(event.target.value) })} />
        <FormField id="max-price" label={copy.maxPrice} inputMode="numeric" placeholder="₺" value={filters.maxPrice} onChange={(event) => onChange({ maxPrice: priceDigits(event.target.value) })} />
        <CheckboxField label={copy.onlyInStock} checked={filters.inStock} onChange={(inStock) => onChange({ inStock })} />
        <CheckboxField label={copy.onlyOnSale} checked={filters.onSale} onChange={(onSale) => onChange({ onSale })} />
        {count > 0 && <button className="text-link" onClick={onClear}>{copy.clearFilters}</button>}
      </div>
    </div>
  );
}
