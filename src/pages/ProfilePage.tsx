import { Icon } from '../components/Icon';
import { Link } from '../components/Link';
import { AccountGate, PageTitle } from '../components/PageTitle';
import { PasswordForm } from '../components/PasswordForm';
import { ProfileForm } from '../components/ProfileForm';
import { ROUTES } from '../constants/app';
import { useApp } from '../hooks/useApp';

export function ProfilePage() {
  const { data, user, logout } = useApp();
  if (!data) return null;
  const copy = data.content.profile;
  if (!user) return <AccountGate title={copy.title} text={copy.guestText} />;
  const items = [{ label: copy.orders, route: ROUTES.ORDERS }, { label: copy.coupons, route: ROUTES.COUPONS }, { label: copy.addresses, route: ROUTES.ADDRESSES }, { label: copy.favorites, route: ROUTES.FAVORITES }];
  return (
    <main className="account-page">
      <PageTitle title={`${copy.greeting} ${user.firstName}`} />
      <div className="profile-layout">
        <nav className="profile-menu" aria-label={copy.title}>
          {items.map((item) => <Link key={item.route} to={item.route}>{item.label}<Icon name="chevron" size={20} /></Link>)}
          <button onClick={() => void logout()}>{copy.logout}</button>
        </nav>
        <div className="profile-forms">
          <ProfileForm user={user} />
          <PasswordForm email={user.email} />
        </div>
      </div>
    </main>
  );
}
