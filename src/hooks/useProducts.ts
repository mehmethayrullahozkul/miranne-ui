import { useEffect, useState } from 'react';
import { useRuntime } from '../context/RuntimeContext';
import type { PageResult, Product } from '../models';
import type { ProductQuery } from '../services/contracts';

const MAX_REMEMBERED = 20;
/** Son açılan listeler: geri dönünce liste beklemeden çizilir ve kaydırma konumu korunur. */
const remembered = new Map<string, PageResult<Product>>();

function remember(key: string, page: PageResult<Product>) {
  remembered.delete(key);
  remembered.set(key, page);
  if (remembered.size > MAX_REMEMBERED) remembered.delete(remembered.keys().next().value!);
}

interface ProductsState {
  /** Yeni liste yüklenirken bir önceki liste durur; ilk yüklemede boştur. */
  page?: PageResult<Product>;
  loading: boolean;
  error: string;
}

/** Süzülmüş, sıralanmış ve sayfalanmış ürün listesini backend'den yükler. */
export function useProducts(query: ProductQuery): ProductsState {
  const { services } = useRuntime();
  const key = JSON.stringify(query);
  const [last, setLast] = useState<{ key: string; page?: PageResult<Product>; error: string }>({ key: '', error: '' });

  useEffect(() => {
    let active = true;
    services.catalog.getProducts(JSON.parse(key) as ProductQuery)
      .then((page) => { remember(key, page); if (active) setLast({ key, page, error: '' }); })
      .catch((caught) => { if (active) setLast({ key, error: caught instanceof Error ? caught.message : 'Ürünler yüklenemedi.' }); });
    return () => { active = false; };
  }, [key, services.catalog]);

  const current = remembered.get(key);
  return { page: current ?? last.page, loading: !current && last.key !== key, error: !current && last.key === key ? last.error : '' };
}
