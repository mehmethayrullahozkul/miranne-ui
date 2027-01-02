import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { PRODUCT_DETAIL_PREFIX, STORE_ACCENT, STORE_THEME } from './constants/app';
import { AppProvider, readRoute } from './context/AppContext';
import { RuntimeProvider } from './context/RuntimeContext';
import { loadRuntimeEnvironment } from './config/runtimeConfig';
import { createHttpServices } from './services/httpServices';
import { slugOf } from './utils/routes';
import './styles/fonts.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';

async function bootstrap() {
  const root = createRoot(document.getElementById('root')!);
  try {
    const environment = await loadRuntimeEnvironment();
    const services = createHttpServices(environment);
    if (environment.shell === 'storefront') services.catalog.startLoading(slugOf(readRoute(), PRODUCT_DETAIL_PREFIX));
    // Başlık yazı tipi, sunucu yanıtı beklenirken iner; sonra ürün fotoğrafını yavaşlatmaz. 'İ' ek karakter dosyasını da ister.
    void document.fonts.load('800 1em "Baloo 2"', 'Mİ');
    const App = environment.shell === 'admin' ? (await import('./apps/admin/AdminApp')).default : (await import('./App')).default;
    document.documentElement.dataset.shell = environment.shell;
    if (environment.shell === 'storefront') {
      document.documentElement.dataset.theme = STORE_THEME;
      document.documentElement.dataset.accent = STORE_ACCENT;
    }
    root.render(
      <StrictMode>
        <RuntimeProvider value={{ environment, services }}>
          {environment.shell === 'storefront' ? <AppProvider><App /></AppProvider> : <App />}
        </RuntimeProvider>
      </StrictMode>,
    );
  } catch (error) {
    root.render(<main className="configuration-error"><h1>Miranne başlatılamadı</h1><p>{error instanceof Error ? error.message : 'Bilinmeyen yapılandırma hatası.'}</p></main>);
  }
}

void bootstrap();
