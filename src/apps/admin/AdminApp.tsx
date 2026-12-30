import { useCallback, useEffect, useRef, useState } from 'react';
import { BeadString } from '../../components/BeadString';
import { PrimaryButton } from '../../components/PrimaryButton';
import { useRuntime } from '../../context/RuntimeContext';
import { ToastProvider, ToastRegion } from '../../context/ToastContext';
import type { User } from '../../models';
import { isOAuthCallback } from '../../services/authSession';
import { errorText } from './adminHooks';
import { ADMIN_SECTIONS, adminHref, listHref, useAdminRoute, type AdminRoute } from './adminRoute';
import { AuditSection } from './AuditSection';
import { CategoriesSection } from './CategoriesSection';
import { CouponEditor } from './CouponEditor';
import { CouponsSection } from './CouponsSection';
import { DashboardSection } from './DashboardSection';
import { HomeSection } from './HomeSection';
import { LegalTextEditor, LegalTextsSection } from './LegalTextsSection';
import { OrderDetail } from './OrderDetail';
import { OrdersSection } from './OrdersSection';
import { ProductEditor } from './ProductEditor';
import { ProductsSection } from './ProductsSection';
import { ReviewsSection } from './ReviewsSection';
import { ShippingSection } from './ShippingSection';
import { SizesSection } from './SizesSection';
import { StoreInfoSection } from './StoreInfoSection';
import { ConfirmDialog } from './adminUi';
import { leaveWithConfirmation, usePendingLeave } from './unsavedChanges';
import { UsersSection } from './UsersSection';
import './admin.css';

const BRAND = 'Miranne';

function requireAdmin(profile: User): User {
  if (profile.role !== 'ADMIN') throw new Error('Bu hesabın yönetim paneline erişimi yok.');
  return profile;
}

export default function AdminApp() {
  const { services } = useRuntime();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const started = useRef(false);

  const restoreSession = useCallback(async () => {
    if (services.auth.isAuthenticated()) setUser(requireAdmin(await services.auth.getProfile()));
  }, [services.auth]);
  const completeLogin = useCallback(async () => {
    try {
      const profile = requireAdmin(await services.auth.completeLoginCallback());
      window.history.replaceState({}, '', `/${adminHref('dashboard')}`);
      setUser(profile);
    } catch (caught) {
      // Kod tek kullanımlık: adreste kalırsa sayfa yenilendiğinde aynı kodla tekrar denenir.
      window.history.replaceState({}, '', '/');
      throw caught;
    }
  }, [services.auth]);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    (isOAuthCallback() ? completeLogin() : restoreSession())
      .catch((caught: unknown) => setError(errorText(caught, 'Giriş tamamlanamadı.')))
      .finally(() => setLoading(false));
  }, [completeLogin, restoreSession]);

  useEffect(() => services.auth.onSessionExpired(() => {
    setUser(null);
    setError('Oturum süreniz doldu. Lütfen tekrar giriş yapın.');
  }), [services.auth]);

  const login = async () => {
    setLoading(true); setError('');
    try { await services.auth.beginLogin('/admin/dashboard'); } catch (caught) { setError(errorText(caught)); setLoading(false); }
  };
  const logout = async () => { await services.auth.logout(); setUser(null); };

  if (loading) return <main className="state-page" aria-busy="true"><BeadString text={BRAND} threading /><p>Yükleniyor</p></main>;
  if (!user) {
    return (
      <main className="state-page admin-login">
        <BeadString text={BRAND} before={4} after={4} />
        <h1>Yönetim paneli</h1>
        <p>Siparişleri, ürünleri ve kuponları yönetmek için yönetici hesabınızla girin.</p>
        {error && <p className="page-error" role="alert">{error}</p>}
        <PrimaryButton fullWidth={false} onClick={() => void login()}>Giriş yap</PrimaryButton>
      </main>
    );
  }
  return <ToastProvider><AdminShell user={user} onLogout={() => void logout()} /><ToastRegion /></ToastProvider>;
}

function AdminShell({ user, onLogout }: { user: User; onLogout: () => void }) {
  const route = useAdminRoute();
  const { section, id } = route;
  const pending = usePendingLeave();
  const label = ADMIN_SECTIONS.find((item) => item.id === section)?.label;
  useEffect(() => { document.title = `${label} - ${BRAND} yönetim`; }, [label]);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [section, id]);
  // Dar ekranda menü yana kayar; seçili bölüm görünür kalsın.
  const menu = useRef<HTMLElement>(null);
  useEffect(() => {
    const current = menu.current?.querySelector<HTMLElement>('[aria-current]');
    if (menu.current && current) menu.current.scrollLeft = current.offsetLeft - (menu.current.clientWidth - current.offsetWidth) / 2;
  }, [section]);
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <a className="admin-brand" href={adminHref('dashboard')}>{BRAND}<span>Yönetim</span></a>
        <nav ref={menu} aria-label="Panel">
          {ADMIN_SECTIONS.map((item) => <a key={item.id} href={item.id === section ? adminHref(item.id) : listHref(item.id)} aria-current={item.id === section ? 'page' : undefined}>{item.label}</a>)}
        </nav>
        <div className="admin-user"><b>{user.firstName} {user.lastName}</b><button type="button" className="text-link" onClick={() => leaveWithConfirmation(onLogout)}>Çıkış yap</button></div>
      </aside>
      <main className="admin-main" key={`${section}/${id ?? ''}`}><Section route={route} /></main>
      {pending.leave && (
        <ConfirmDialog
          request={{ title: 'Değişiklikler kaydedilmedi', text: 'Bu sayfadan çıkarsanız yaptığınız değişiklikler kaybolur.', actionLabel: 'Kaydetmeden çık', danger: true, onConfirm: async () => pending.leave?.() }}
          onClose={pending.cancel}
        />
      )}
    </div>
  );
}

function Section({ route }: { route: AdminRoute }) {
  const { section, id } = route;
  switch (section) {
    case 'orders': return id ? <OrderDetail id={id} /> : <OrdersSection route={route} />;
    case 'products': return id ? <ProductEditor id={id} /> : <ProductsSection route={route} />;
    case 'coupons': return id ? <CouponEditor id={id} /> : <CouponsSection route={route} />;
    case 'reviews': return <ReviewsSection route={route} />;
    case 'categories': return <CategoriesSection />;
    case 'sizes': return <SizesSection />;
    case 'home': return <HomeSection />;
    case 'shipping': return <ShippingSection />;
    case 'store': return <StoreInfoSection />;
    case 'texts': return id ? <LegalTextEditor id={id} /> : <LegalTextsSection />;
    case 'users': return <UsersSection route={route} />;
    case 'audit': return <AuditSection route={route} />;
    default: return <DashboardSection />;
  }
}
