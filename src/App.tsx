import { AppFooter } from './components/AppFooter';
import { AppHeader } from './components/AppHeader';
import { ErrorView, LoadingView } from './components/AsyncState';
import { SessionNotice } from './components/SessionNotice';
import { SideMenu } from './components/SideMenu';
import { getLegalSlugFromRoute, getProductIdFromRoute } from './context/AppContext';
import { ROUTES } from './constants/app';
import { FavoritesProvider } from './context/FavoritesContext';
import { ToastProvider } from './context/ToastContext';
import { useApp } from './hooks/useApp';
import { content } from './content/storefrontContent';
import { focusPage } from './utils/pageFocus';
import { isOAuthCallback } from './services/authSession';
import { CartPage } from './pages/CartPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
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
  const { route } = useApp();
  if (isOAuthCallback()) return <OAuthCallbackPage />;
  const path = route.split('?')[0];
  const productId = getProductIdFromRoute(path);
  if (productId) return <ProductDetailPage key={productId} productId={productId} />;
  const legalSlug = getLegalSlugFromRoute(path);
  if (legalSlug) return <LegalPage slug={legalSlug} />;
  if (path === ROUTES.HOME || path.startsWith('/#')) return <HomePage />;
  if (path === ROUTES.PRODUCTS) return <ProductsPage />;
  if (path === ROUTES.SEARCH) return <SearchPage />;
  if (path === ROUTES.LOGIN) return <LoginPage />;
  if (path === ROUTES.REGISTER) return <RegisterPage />;
  if (path === ROUTES.FORGOT_PASSWORD) return <ForgotPasswordPage />;
  if (path === ROUTES.RESET_PASSWORD) return <ResetPasswordPage />;
  if (path === ROUTES.RESET_SUCCESS) return <ResetSuccessPage />;
  if (path === ROUTES.VERIFY_EMAIL) return <VerifyEmailPage />;
  if (path === ROUTES.CART) return <CartPage />;
  if (path === ROUTES.PROFILE) return <ProfilePage />;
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
            {loading ? <LoadingView /> : error ? <ErrorView /> : <RouteView />}
            {!loading && !error && <AppFooter />}
          </div>
          <SideMenu />
        </div>
      </FavoritesProvider>
    </ToastProvider>
  );
}
