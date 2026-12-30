import { useEffect, useRef } from 'react';
import { ROUTES } from '../constants/app';
import { useApp } from '../hooks/useApp';
import { useLogin } from '../hooks/useLogin';
import { Icon } from './Icon';
import { Link } from './Link';

export function SideMenu() {
  const { data, drawerOpen, setDrawerOpen, route, user } = useApp();
  const login = useLogin();
  const closeButton = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  // Açılınca odak menüye geçer, kapanınca menüyü açan düğmeye döner. Bağlantı seçildiyse odağı yeni sayfa alır.
  useEffect(() => {
    if (!drawerOpen) { opener.current?.focus({ preventScroll: true }); opener.current = null; return; }
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeButton.current?.focus({ preventScroll: true });
  }, [drawerOpen]);
  if (!data) return null;

  return (
    <div className={`drawer-layer ${drawerOpen ? 'is-open' : ''}`} inert={!drawerOpen} onKeyDown={(event) => { if (event.key === 'Escape') setDrawerOpen(false); }}>
      <div className="drawer-scrim" onClick={() => setDrawerOpen(false)} />
      <aside className="drawer" id="side-menu" role="dialog" aria-modal="true" aria-label={data.content.header.menuTitle}>
        <div className="drawer-brand-row">
          <span className="drawer-brand">{data.content.brandName}</span>
          <button ref={closeButton} className="icon-button" aria-label={data.content.common.close} onClick={() => setDrawerOpen(false)}><Icon name="close" /></button>
        </div>
        <nav className="drawer-nav">
          {data.menuItems.filter((item) => !user || item.route !== ROUTES.LOGIN).map((item) => (item.route === ROUTES.LOGIN
            ? <button type="button" className="drawer-link" key={item.id} onClick={() => { setDrawerOpen(false); login(); }}>{item.label}</button>
            : <Link className="drawer-link" key={item.id} aria-current={item.route === route ? 'page' : undefined} to={item.route}>{item.label}</Link>
          ))}
        </nav>
      </aside>
    </div>
  );
}
