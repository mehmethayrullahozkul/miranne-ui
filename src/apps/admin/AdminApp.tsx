import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import type { Category, Coupon, DashboardStats, Order, PageResult, Product, User } from '../../models';
import { useRuntime } from '../../context/RuntimeContext';
import { formatCurrency } from '../../utils/formatters';
import { PrimaryButton } from '../../components/PrimaryButton';

type AdminSection = 'dashboard' | 'users' | 'products' | 'categories' | 'orders' | 'coupons';
const sections: Array<{ id: AdminSection; label: string }> = [
  { id: 'dashboard', label: 'Genel Bakış' }, { id: 'users', label: 'Kullanıcılar' }, { id: 'products', label: 'Ürünler' },
  { id: 'categories', label: 'Kategoriler' }, { id: 'orders', label: 'Siparişler' }, { id: 'coupons', label: 'Kuponlar' },
];

function currentSection(): AdminSection {
  const value = window.location.hash.replace('#/admin/', '').replace('#/admin', '') as AdminSection;
  return sections.some((item) => item.id === value) ? value : 'dashboard';
}

function PanelState({ loading, error, children }: { loading: boolean; error: string; children: ReactNode }) {
  if (loading) return <div className="admin-state"><span className="loading-orbit" /><p>Veriler yükleniyor…</p></div>;
  if (error) return <div className="admin-state admin-error"><b>İşlem tamamlanamadı</b><p>{error}</p></div>;
  return <>{children}</>;
}

export default function AdminApp() {
  const { services, environment } = useRuntime();
  const [section, setSection] = useState(currentSection);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const callbackStarted = useRef(false);

  const loadSession = useCallback(async () => {
    if (!services.auth.isAuthenticated()) { setLoading(false); return; }
    try {
      const profile = await services.auth.getProfile();
      if (profile.role !== 'ADMIN') throw new Error('Bu hesap admin paneline erişemez.');
      setUser(profile);
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Oturum yüklenemedi.'); }
    finally { setLoading(false); }
  }, [services.auth]);

  useEffect(() => { void loadSession(); }, [loadSession]);
  useEffect(() => { const handler = () => setSection(currentSection()); window.addEventListener('hashchange', handler); return () => window.removeEventListener('hashchange', handler); }, []);
  useEffect(() => {
    if (window.location.pathname !== '/callback' || callbackStarted.current) return;
    callbackStarted.current = true; setLoading(true);
    void services.auth.completeLoginCallback().then((profile) => {
      if (profile.role !== 'ADMIN') throw new Error('Bu hesap admin yetkisine sahip değil.');
      setUser(profile); window.history.replaceState({}, '', '/'); window.location.hash = '/admin/dashboard';
    }).catch((caught) => setError(caught instanceof Error ? caught.message : 'Giriş tamamlanamadı.')).finally(() => setLoading(false));
  }, [services.auth]);

  const login = async () => { setLoading(true); await services.auth.beginLogin('/admin/dashboard'); if (environment.profile === 'mock') await loadSession(); };
  const logout = async () => { await services.auth.logout(); setUser(null); };

  if (loading) return <main className="admin-login"><span className="loading-orbit" /><p>Miranne Admin hazırlanıyor…</p></main>;
  if (!user) return <main className="admin-login"><div className="admin-login-card"><span className="admin-kicker">MIRANNE</span><h1>Yönetim paneli</h1><p>Ürünleri, siparişleri ve müşterileri güvenli admin hesabınızla yönetin.</p>{error && <p className="admin-inline-error">{error}</p>}<PrimaryButton onClick={() => void login()}>Admin hesabıyla giriş yap</PrimaryButton></div></main>;

  const navigate = (id: AdminSection) => { window.location.hash = `/admin/${id}`; setSection(id); };
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand"><span>M</span><div><b>Miranne</b><small>Yönetim</small></div></div>
        <nav>{sections.map((item) => <button key={item.id} className={section === item.id ? 'active' : ''} onClick={() => navigate(item.id)}>{item.label}</button>)}</nav>
        <div className="admin-user"><span>{user.firstName.slice(0, 1)}{user.lastName.slice(0, 1)}</span><div><b>{user.firstName} {user.lastName}</b><small>{user.email}</small></div><button onClick={() => void logout()}>Çıkış</button></div>
      </aside>
      <main className="admin-main">
        <header className="admin-topbar"><div><span>Miranne operasyon merkezi</span><h1>{sections.find((item) => item.id === section)?.label}</h1></div><span className={`profile-pill ${environment.profile}`}>{environment.profile === 'mock' ? 'Mock profil' : 'Canlı API'}</span></header>
        {section === 'dashboard' && <Dashboard />}
        {section === 'users' && <Users />}
        {section === 'products' && <Products />}
        {section === 'categories' && <Categories />}
        {section === 'orders' && <Orders />}
        {section === 'coupons' && <Coupons />}
      </main>
    </div>
  );
}

function Dashboard() {
  const { services } = useRuntime(); const [data, setData] = useState<DashboardStats | null>(null); const [error, setError] = useState('');
  useEffect(() => { void services.admin.getDashboard().then(setData).catch((e) => setError(e instanceof Error ? e.message : 'Dashboard yüklenemedi.')); }, [services]);
  return <PanelState loading={!data && !error} error={error}>{data && <><section className="admin-metrics"><Metric label="Toplam sipariş" value={String(data.totalOrders)} /><Metric label="Bekleyen sipariş" value={String(data.pendingOrders)} /><Metric label="Bugünkü ciro" value={formatCurrency(data.todayRevenue.amount)} /><Metric label="Aylık ciro" value={formatCurrency(data.monthRevenue.amount)} /></section><section className="admin-card"><div className="admin-card-title"><div><span>Stok sağlığı</span><h2>Düşük stok uyarıları</h2></div></div>{data.lowStockAlerts.length ? <ul className="alert-list">{data.lowStockAlerts.map((item) => <li key={item.productId}><span>{item.productName}</span><b>{item.quantity} adet</b></li>)}</ul> : <Empty text="Düşük stok uyarısı bulunmuyor." />}</section></>}</PanelState>;
}
function Metric({ label, value }: { label: string; value: string }) { return <article className="metric-card"><span>{label}</span><strong>{value}</strong><i /></article>; }
function Empty({ text }: { text: string }) { return <div className="admin-empty">{text}</div>; }

function Users() {
  const { services } = useRuntime(); const [result, setResult] = useState<PageResult<User> | null>(null); const [keyword, setKeyword] = useState(''); const [role, setRole] = useState(''); const [enabled, setEnabled] = useState(''); const [error, setError] = useState('');
  const search = useCallback(async () => { setError(''); try { setResult(await services.admin.searchUsers({ keyword, role: role ? role as User['role'] : undefined, enabled: enabled === '' ? undefined : enabled === 'true', size: 50 })); } catch (e) { setError(e instanceof Error ? e.message : 'Kullanıcılar yüklenemedi.'); } }, [enabled, keyword, role, services]);
  useEffect(() => { const timer = window.setTimeout(() => void search(), 250); return () => window.clearTimeout(timer); }, [search]);
  return <section className="admin-card"><Toolbar title="Kullanıcı dizini" subtitle={`${result?.totalElements ?? 0} kullanıcı`}><input aria-label="Kullanıcı ara" placeholder="Ad, e-posta veya telefon" value={keyword} onChange={(e) => setKeyword(e.target.value)} /><select aria-label="Rol" value={role} onChange={(e) => setRole(e.target.value)}><option value="">Tüm roller</option><option>CUSTOMER</option><option>ADMIN</option></select><select aria-label="Durum" value={enabled} onChange={(e) => setEnabled(e.target.value)}><option value="">Tüm durumlar</option><option value="true">Aktif</option><option value="false">Pasif</option></select></Toolbar><PanelState loading={!result && !error} error={error}>{result && <div className="admin-table-wrap"><table><thead><tr><th>Kullanıcı</th><th>Telefon</th><th>Rol</th><th>Durum</th><th>Kayıt</th></tr></thead><tbody>{result.content.map((item) => <tr key={item.id}><td><b>{item.firstName} {item.lastName}</b><small>{item.email}</small></td><td>{item.phone}</td><td><span className="table-tag">{item.role}</span></td><td><span className={`status-dot ${item.enabled ? 'ok' : ''}`}>{item.enabled ? 'Aktif' : 'Pasif'}</span></td><td>{item.createdAt ? new Date(item.createdAt).toLocaleDateString('tr-TR') : '—'}</td></tr>)}</tbody></table></div>}</PanelState></section>;
}

function Products() {
  const { services } = useRuntime(); const [result, setResult] = useState<PageResult<Product> | null>(null); const [keyword, setKeyword] = useState(''); const [error, setError] = useState(''); const [creating, setCreating] = useState(false);
  const load = useCallback(async () => { try { setResult(await services.admin.searchProducts({ keyword, size: 100 })); } catch (e) { setError(e instanceof Error ? e.message : 'Ürünler yüklenemedi.'); } }, [keyword, services]);
  useEffect(() => { void load(); }, [load]);
  const remove = async (id: string) => { await services.admin.deleteProduct(id); await load(); };
  return <><section className="admin-card"><Toolbar title="Ürün kataloğu" subtitle={`${result?.totalElements ?? 0} ürün`}><input aria-label="Ürün ara" placeholder="Ürün veya SKU ara" value={keyword} onChange={(e) => setKeyword(e.target.value)} /><button className="admin-action" onClick={() => setCreating((value) => !value)}>Yeni ürün</button></Toolbar>{creating && <ProductForm onSaved={() => { setCreating(false); void load(); }} />}<PanelState loading={!result && !error} error={error}>{result && <div className="admin-table-wrap"><table><thead><tr><th>Ürün</th><th>SKU</th><th>Fiyat</th><th>Stok</th><th /></tr></thead><tbody>{result.content.map((item) => <tr key={item.id}><td><div className="product-cell"><img src={item.imageUrl} alt="" /><div><b>{item.name}</b><small>{item.slug}</small></div></div></td><td>{item.sku}</td><td>{formatCurrency(item.price)}</td><td><span className={`status-dot ${item.stockQuantity > 0 ? 'ok' : ''}`}>{item.stockQuantity}</span></td><td><button className="table-link danger" onClick={() => void remove(item.id)}>Sil</button></td></tr>)}</tbody></table></div>}</PanelState></section></>;
}
function ProductForm({ onSaved }: { onSaved: () => void }) {
  const { services } = useRuntime(); const [categories, setCategories] = useState<Category[]>([]); const [values, setValues] = useState({ name: '', sku: '', price: '', categoryId: '', description: '' }); const [error, setError] = useState('');
  useEffect(() => { void services.admin.getCategories().then(setCategories); }, [services]);
  const submit = async (e: FormEvent) => { e.preventDefault(); try { await services.admin.createProduct({ ...values, price: Number(values.price), active: true, featured: false }); onSaved(); } catch (caught) { setError(caught instanceof Error ? caught.message : 'Ürün oluşturulamadı.'); } };
  return <form className="admin-inline-form" onSubmit={(e) => void submit(e)}><input required placeholder="Ürün adı" value={values.name} onChange={(e) => setValues({ ...values, name: e.target.value })} /><input required placeholder="SKU" value={values.sku} onChange={(e) => setValues({ ...values, sku: e.target.value })} /><input required type="number" placeholder="Fiyat" value={values.price} onChange={(e) => setValues({ ...values, price: e.target.value })} /><select required value={values.categoryId} onChange={(e) => setValues({ ...values, categoryId: e.target.value })}><option value="">Kategori</option>{categories.map((item) => <option value={item.id} key={item.id}>{item.label}</option>)}</select><input placeholder="Açıklama" value={values.description} onChange={(e) => setValues({ ...values, description: e.target.value })} /><button className="admin-action">Kaydet</button>{error && <small className="admin-inline-error">{error}</small>}</form>;
}

function Categories() {
  const { services } = useRuntime(); const [items, setItems] = useState<Category[]>([]); const [name, setName] = useState(''); const [error, setError] = useState('');
  const load = useCallback(async () => { try { setItems(await services.admin.getCategories()); } catch (e) { setError(e instanceof Error ? e.message : 'Kategoriler yüklenemedi.'); } }, [services]); useEffect(() => { void load(); }, [load]);
  const create = async (e: FormEvent) => { e.preventDefault(); await services.admin.createCategory({ name, displayOrder: items.length }); setName(''); await load(); };
  return <section className="admin-card"><Toolbar title="Kategori ağacı" subtitle={`${items.length} kategori`}><form className="toolbar-form" onSubmit={(e) => void create(e)}><input required placeholder="Yeni kategori" value={name} onChange={(e) => setName(e.target.value)} /><button className="admin-action">Ekle</button></form></Toolbar><PanelState loading={!items.length && !error} error={error}><div className="category-admin-grid">{items.map((item) => <article key={item.id}><span>{item.displayOrder}</span><div><b>{item.label}</b><small>{item.slug}</small></div><button onClick={() => void services.admin.deleteCategory(item.id).then(load)}>Sil</button></article>)}</div></PanelState></section>;
}

function Orders() {
  const { services } = useRuntime(); const [result, setResult] = useState<PageResult<Order> | null>(null); const [keyword, setKeyword] = useState(''); const [status, setStatus] = useState(''); const [error, setError] = useState('');
  const load = useCallback(async () => { try { setResult(await services.admin.searchOrders({ keyword, status, size: 100 })); } catch (e) { setError(e instanceof Error ? e.message : 'Siparişler yüklenemedi.'); } }, [keyword, services, status]); useEffect(() => { void load(); }, [load]);
  const changeStatus = async (order: Order, next: string) => { await services.admin.updateOrderStatus(order.id, next); await load(); };
  return <section className="admin-card"><Toolbar title="Sipariş operasyonu" subtitle={`${result?.totalElements ?? 0} sipariş`}><input aria-label="Sipariş ara" placeholder="Sipariş no" value={keyword} onChange={(e) => setKeyword(e.target.value)} /><select aria-label="Sipariş durumu" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">Tüm durumlar</option><option>PENDING_PAYMENT</option><option>PAYMENT_RECEIVED</option><option>PREPARING</option><option>SHIPPED</option><option>DELIVERED</option><option>CANCELLED</option></select></Toolbar><PanelState loading={!result && !error} error={error}>{result && (result.content.length ? <div className="admin-table-wrap"><table><thead><tr><th>Sipariş</th><th>Tarih</th><th>Tutar</th><th>Ödeme</th><th>Durum</th></tr></thead><tbody>{result.content.map((item) => <tr key={item.id}><td><b>{item.orderNumber}</b><small>{item.items.length} kalem</small></td><td>{new Date(item.createdAt).toLocaleDateString('tr-TR')}</td><td>{formatCurrency(item.totalAmount.amount)}</td><td>{item.paymentStatus}</td><td><select value={item.status} onChange={(e) => void changeStatus(item, e.target.value)}><option>PENDING_PAYMENT</option><option>PAYMENT_RECEIVED</option><option>PREPARING</option><option>SHIPPED</option><option>DELIVERED</option><option>CANCELLED</option></select></td></tr>)}</tbody></table></div> : <Empty text="Henüz sipariş bulunmuyor." />)}</PanelState></section>;
}

function Coupons() {
  const { services } = useRuntime(); const [result, setResult] = useState<PageResult<Coupon> | null>(null); const [keyword, setKeyword] = useState(''); const [showForm, setShowForm] = useState(false); const [error, setError] = useState('');
  const load = useCallback(async () => { try { setResult(await services.admin.searchCoupons({ keyword, size: 100 })); } catch (e) { setError(e instanceof Error ? e.message : 'Kuponlar yüklenemedi.'); } }, [keyword, services]); useEffect(() => { void load(); }, [load]);
  return <section className="admin-card"><Toolbar title="Kupon merkezi" subtitle={`${result?.totalElements ?? 0} kupon`}><input placeholder="Kupon ara" value={keyword} onChange={(e) => setKeyword(e.target.value)} /><button className="admin-action" onClick={() => setShowForm((value) => !value)}>Yeni kupon</button></Toolbar>{showForm && <CouponForm onSaved={() => { setShowForm(false); void load(); }} />}<PanelState loading={!result && !error} error={error}>{result && <div className="admin-table-wrap"><table><thead><tr><th>Kod</th><th>İndirim</th><th>Atama</th><th>Kullanım</th><th>Durum</th><th /></tr></thead><tbody>{result.content.map((item) => <tr key={item.id}><td><b>{item.code}</b><small>{item.description}</small></td><td>{item.discountType === 'PERCENTAGE' ? `%${item.discountValue}` : formatCurrency(item.discountValue)}</td><td>{item.assignmentType}</td><td>{item.currentUsageCount}/{item.maxTotalUsage ?? '∞'}</td><td><span className={`status-dot ${item.active ? 'ok' : ''}`}>{item.active ? 'Aktif' : 'Pasif'}</span></td><td>{item.active && <button className="table-link danger" onClick={() => void services.admin.deactivateCoupon(item.id).then(load)}>Pasifleştir</button>}</td></tr>)}</tbody></table></div>}</PanelState></section>;
}
function CouponForm({ onSaved }: { onSaved: () => void }) {
  const { services } = useRuntime(); const [values, setValues] = useState({ code: '', description: '', discountType: 'PERCENTAGE', discountValue: '', assignmentType: 'ALL_USERS' });
  const submit = async (e: FormEvent) => { e.preventDefault(); await services.admin.createCoupon({ ...values, discountValue: Number(values.discountValue) }); onSaved(); };
  return <form className="admin-inline-form" onSubmit={(e) => void submit(e)}><input required placeholder="Kupon kodu" value={values.code} onChange={(e) => setValues({ ...values, code: e.target.value.toUpperCase() })} /><input placeholder="Açıklama" value={values.description} onChange={(e) => setValues({ ...values, description: e.target.value })} /><select value={values.discountType} onChange={(e) => setValues({ ...values, discountType: e.target.value })}><option value="PERCENTAGE">Yüzde</option><option value="FIXED_AMOUNT">Sabit tutar</option></select><input required type="number" placeholder="Değer" value={values.discountValue} onChange={(e) => setValues({ ...values, discountValue: e.target.value })} /><button className="admin-action">Kaydet</button></form>;
}

function Toolbar({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return <div className="admin-card-title"><div><span>{subtitle}</span><h2>{title}</h2></div><div className="admin-toolbar">{children}</div></div>;
}
