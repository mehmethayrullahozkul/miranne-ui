import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AppProvider } from './context/AppContext';
import { RuntimeProvider } from './context/RuntimeContext';
import { loadRuntimeEnvironment } from './config/runtimeConfig';
import { createServices } from './services/serviceFactory';
import './styles/fonts.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';

async function bootstrap() {
  const root = createRoot(document.getElementById('root')!);
  try {
    const environment = await loadRuntimeEnvironment();
    const services = await createServices(environment);
    const App = environment.shell === 'admin' ? (await import('./apps/admin/AdminApp')).default : (await import('./App')).default;
    document.documentElement.dataset.shell = environment.shell;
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
