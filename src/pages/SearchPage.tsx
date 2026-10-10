import { useEffect, useState } from 'react';
import { Icon } from '../components/Icon';
import { ProductGrid } from '../components/ProductGrid';
import { useApp } from '../hooks/useApp';
import type { Product } from '../models';
import { useRuntime } from '../context/RuntimeContext';

export function SearchPage() {
  const { data } = useApp();
  const { services } = useRuntime();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [searching, setSearching] = useState(false);
  useEffect(() => {
    if (!query.trim()) { setResults([]); setSearching(false); return; }
    setSearching(true);
    const timer = window.setTimeout(() => { void services.catalog.getProducts({ keyword: query.trim(), size: 100 }).then((page) => setResults(page.content)).finally(() => setSearching(false)); }, 250);
    return () => window.clearTimeout(timer);
  }, [query, services]);
  if (!data) return null;

  return (
    <main className="search-page">
      <div className="search-field"><Icon name="search" size={17} /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} aria-label={data.content.search.title} placeholder={data.content.search.placeholder} /></div>
      {!query && <div className="search-prompt"><Icon name="search" size={28} /><p>{data.content.search.prompt}</p></div>}
      {query && <section className="search-results"><div className="title-row"><h1>{data.content.search.title}</h1><span>{searching ? 'Aranıyor…' : `${results.length} ${data.content.search.resultSuffix}`}</span></div><ProductGrid products={results} emptyText={data.content.search.noResult} /></section>}
    </main>
  );
}
