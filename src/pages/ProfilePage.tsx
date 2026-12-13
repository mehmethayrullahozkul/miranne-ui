import { Icon } from '../components/Icon';
import { AccountGate, PageTitle } from '../components/PageTitle';
import { PasswordForm } from '../components/PasswordForm';
import { ProfileForm } from '../components/ProfileForm';
import { ROUTES } from '../constants/app';
import { useApp } from '../hooks/useApp';

export function ProfilePage() {
  const { data, user, logout, navigate } = useApp();
  if (!data) return null;
  const copy = data.content.profile;
  if (!user) return <AccountGate title={copy.title} text={copy.guestText} onLogin={() => navigate(ROUTES.LOGIN)} />;
  const items = [{ label: copy.orders, route: ROUTES.ORDERS }, { label: copy.coupons, route: ROUTES.COUPONS }, { label: copy.addresses, route: ROUTES.ADDRESSES }, { label: copy.favorites, route: ROUTES.FAVORITES }];
  return (
    <main className="account-page">
      <PageTitle title={`${copy.greeting} ${user.firstName}`} />
      <div className="profile-layout">
        <nav className="profile-menu" aria-label={copy.title}>
          {items.map((item) => <button key={item.route} onClick={() => navigate(item.route)}>{item.label}<Icon name="chevron" size={20} /></button>)}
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
