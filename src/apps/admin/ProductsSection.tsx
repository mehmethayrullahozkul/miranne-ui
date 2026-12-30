import { Badge } from '../../components/Badge';
import { PrimaryButton } from '../../components/PrimaryButton';
import { Photo } from '../../components/Photo';
import { useRuntime } from '../../context/RuntimeContext';
import { formatCurrency } from '../../utils/formatters';
import { PHOTO_FRAMES } from '../../utils/photoFrames';
import { useLoad } from './adminHooks';
import { adminHref, openAdmin, pageOf, type AdminRoute } from './adminRoute';
import { AdminHeader, FilterSelect, Loaded, PagedList, SearchBox } from './adminUi';
import { StockState } from './StockEditor';

const STATES: Array<[string, string]> = [['', 'Tüm ürünler'], ['acik', 'Satışta'], ['kapali', 'Satıştan kaldırılmış']];
const ACTIVE: Record<string, boolean | undefined> = { acik: true, kapali: false };

export function ProductsSection({ route }: { route: AdminRoute }) {
  const { services } = useRuntime();
  const keyword = route.params.get('ara') ?? ''; const active = ACTIVE[route.params.get('satis') ?? '']; const page = pageOf(route);
  const state = useLoad(() => services.admin.searchProducts({ keyword, active, page }), [active, keyword, page, services]);
  return (
    <>
      <AdminHeader title="Ürünler" note={state.data && `${state.data.totalElements} ürün`}>
        <PrimaryButton fullWidth={false} onClick={() => openAdmin(adminHref('products', 'yeni'))}>Yeni ürün</PrimaryButton>
      </AdminHeader>
      <div className="admin-toolbar">
        <SearchBox route={route} label="Ürün adı veya SKU" />
        <FilterSelect route={route} name="satis" label="Satış durumu" options={STATES} />
      </div>
      <Loaded {...state}>
        {(result) => (
          <PagedList route={route} result={result} empty="Henüz ürün yok">
            <table className="admin-table">
              <thead><tr><th>Ürün</th><th className="number">Fiyat</th><th>Stok</th><th>Satış</th></tr></thead>
              <tbody>
                {result.content.map((product) => (
                  <tr key={product.id}>
                    <td><div className="product-cell"><Photo image={product.image} frame={PHOTO_FRAMES.adminCell} alt="" loading="lazy" /><span><a className="row-link" href={adminHref('products', product.id)}>{product.name}</a><small>{product.sku}</small></span></div></td>
                    <td data-label="Fiyat" className="number"><b>{formatCurrency(product.price)}</b>{product.originalPrice && <small><del>{formatCurrency(product.originalPrice)}</del></small>}</td>
                    <td data-label="Stok"><b>{product.stockQuantity}</b> <StockState product={product} /><small>{product.sizes.map((size) => `${size.name}: ${size.stockQuantity}`).join(', ')}</small></td>
                    <td data-label="Satış"><Badge tone={product.active ? 'success' : undefined}>{product.active ? 'Satışta' : 'Kaldırıldı'}</Badge>{product.featured && <small>Öne çıkan</small>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </PagedList>
        )}
      </Loaded>
    </>
  );
}
