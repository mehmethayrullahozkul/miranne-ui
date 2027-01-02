import { AppFooter } from './components/AppFooter';
import { AppHeader } from './components/AppHeader';
import { ErrorView, LoadingView } from './components/AsyncState';
import { CartPanel } from './components/CartPanel';
import { SessionNotice } from './components/SessionNotice';
import { SideMenu } from './components/SideMenu';
import { LEGAL_PREFIX, PRODUCT_DETAIL_PREFIX, ROUTES } from './constants/app';
import { FavoritesProvider } from './context/FavoritesContext';
import { ToastProvider, ToastRegion } from './context/ToastContext';
import { useApp } from './hooks/useApp';
import { content } from './content/storefrontContent';
import { focusPage } from './utils/pageFocus';
import { pathOf, slugOf } from './utils/routes';
import { isOAuthCallback } from './services/authSession';
import { CartPage } from './pages/CartPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ProductsPage } from './pages/ProductsPage';
import { ProfilePage } from './pages/ProfilePage';
import { RegisterPage } from './pages/RegisterPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { ResetSuccessPage } from './pages/ResetSuccessPage';
import { SearchPage } from './pages/SearchPage';
import { OAuthCallbackPage } from './pages/OAuthCallbackPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { AddressesPage } from './pages/AddressesPage';
import { OrdersPage } from './pages/OrdersPage';
import { CouponsPage } from './pages/CouponsPage';
import { TrackOrderPage } from './pages/TrackOrderPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { ContactPage } from './pages/ContactPage';
import { LegalPage } from './pages/LegalPage';
import { VerifyEmailPage } from './pages/VerifyEmailPage';
import './styles/layout.css';
import './styles/home.css';
import './styles/catalog.css';
import './styles/product.css';
import './styles/cart.css';
import './styles/account.css';
import './styles/checkout.css';
import './styles/info.css';

function RouteView() {
  const { route, openCategory } = useApp();
  if (isOAuthCallback()) return <OAuthCallbackPage />;
  const path = pathOf(route);
  const productSlug = slugOf(route, PRODUCT_DETAIL_PREFIX);
  if (productSlug) return <ProductDetailPage key={productSlug} slug={productSlug} />;
  const legalSlug = slugOf(route, LEGAL_PREFIX);
  if (legalSlug) return <LegalPage slug={legalSlug} />;
  if (path === ROUTES.HOME) return <HomePage />;
  if (path === ROUTES.PRODUCTS || openCategory) return <ProductsPage category={openCategory} />;
  if (path === ROUTES.SEARCH) return <SearchPage />;
  if (path === ROUTES.REGISTER) return <RegisterPage />;
  if (path === ROUTES.FORGOT_PASSWORD) return <ForgotPasswordPage />;
  if (path === ROUTES.RESET_PASSWORD) return <ResetPasswordPage />;
  if (path === ROUTES.RESET_SUCCESS) return <ResetSuccessPage />;
  if (path === ROUTES.VERIFY_EMAIL) return <VerifyEmailPage />;
  if (path === ROUTES.CART) return <CartPage />;
  // Giriş formu backend'dedir; eski `/login` adresi hesap sayfasını açar.
  if (path === ROUTES.PROFILE || path === ROUTES.LOGIN) return <ProfilePage />;
  if (path === ROUTES.FAVORITES) return <FavoritesPage />;
  if (path === ROUTES.ADDRESSES) return <AddressesPage />;
  if (path === ROUTES.ORDERS) return <OrdersPage />;
  if (path === ROUTES.COUPONS) return <CouponsPage />;
  if (path === ROUTES.TRACK_ORDER) return <TrackOrderPage />;
  if (path === ROUTES.CHECKOUT) return <CheckoutPage />;
  if (path === ROUTES.CONTACT) return <ContactPage />;
  return <NotFoundPage />;
}

export default function App() {
  const { loading, error, drawerOpen } = useApp();

  return (
    <ToastProvider>
      <FavoritesProvider>
        <div className="app-shell">
          <div className="app-scroll" inert={drawerOpen}>
            {!loading && !error && <button type="button" className="skip-link" onClick={focusPage}>{content.common.skipToContent}</button>}
            {!loading && !error && <AppHeader />}
            <SessionNotice />
            {/* Sayfadan hemen önce durur: odak başlıktayken Shift+Tab bildirimin düğmesine gider. */}
            <ToastRegion />
            <div className="app-body">
              {loading ? <LoadingView /> : error ? <ErrorView /> : <RouteView />}
              {!loading && !error && <CartPanel />}
            </div>
            {!loading && !error && <AppFooter />}
          </div>
          <SideMenu />
        </div>
      </FavoritesProvider>
    </ToastProvider>
  );
}
