import { LEGAL_PREFIX, LEGAL_SLUGS, ROUTES } from '../constants/app';
import { useApp } from '../hooks/useApp';
import { useStoreInfo } from '../hooks/useStoreInfo';
import { phoneHref } from '../utils/phone';
import { shippingText } from '../utils/shipping';
import { BeadString } from './BeadString';

export function AppFooter() {
  const { data, navigate } = useApp();
  const { info } = useStoreInfo();
  if (!data) return null;
  const { contact, footer, header, profile } = data.content;
  const columns = [
    { title: footer.shop, links: data.categories.map((category) => ({ label: category.label, route: `${ROUTES.PRODUCTS}?category=${encodeURIComponent(category.id)}` })) },
    { title: footer.order, links: [{ label: footer.tracking, route: ROUTES.TRACK_ORDER }, { label: header.cart, route: ROUTES.CART }, { label: profile.orders, route: ROUTES.ORDERS }] },
    { title: footer.account, links: [{ label: profile.title, route: ROUTES.PROFILE }, { label: profile.favorites, route: ROUTES.FAVORITES }, { label: profile.coupons, route: ROUTES.COUPONS }, { label: profile.addresses, route: ROUTES.ADDRESSES }] },
    { title: footer.info, links: [{ label: footer.returns, route: `${LEGAL_PREFIX}${LEGAL_SLUGS.RETURNS}` }, { label: footer.distanceSales, route: `${LEGAL_PREFIX}${LEGAL_SLUGS.DISTANCE_SALES}` }, { label: footer.privacy, route: `${LEGAL_PREFIX}${LEGAL_SLUGS.PRIVACY}` }] },
  ];

  return (
    <footer className="app-footer">
      <BeadString text={data.content.brandName} before={40} after={40} className="footer-string" />
      <div className="footer-inner">
        <div className="footer-columns">
          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2>{column.title}</h2>
              <ul>{column.links.map((link) => <li key={link.route}><button onClick={() => navigate(link.route)}>{link.label}</button></li>)}</ul>
            </nav>
          ))}
          <div className="footer-contact">
            <h2><button onClick={() => navigate(ROUTES.CONTACT)}>{contact.title}</button></h2>
            {info && <ul><li><a href={`mailto:${info.email}`}>{info.email}</a></li><li><a href={phoneHref(info.phone)}>{info.phone}</a></li><li>{info.workingHours}</li></ul>}
          </div>
          <div className="footer-facts">
            <h2>{footer.facts}</h2>
            <ul><li>{shippingText(data.shipping)}</li><li>{footer.payment}</li><li>{footer.gift}</li></ul>
          </div>
        </div>
        <p className="footer-legal">© {new Date().getFullYear()} {data.content.brandName}</p>
      </div>
    </footer>
  );
}
