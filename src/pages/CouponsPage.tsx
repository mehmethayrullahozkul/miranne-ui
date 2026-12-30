import { CopyButton } from '../components/CopyButton';
import { EmptyState } from '../components/EmptyState';
import { PageTitle } from '../components/PageTitle';
import { ListSkeleton } from '../components/Skeleton';
import { ROUTES } from '../constants/app';
import { useApp } from '../hooks/useApp';
import { useCustomerCoupons } from '../hooks/useCustomerCoupons';
import { useLogin } from '../hooks/useLogin';
import type { Category, CustomerCoupon } from '../models';
import { couponDiscount, couponTexts } from '../utils/coupons';
import { formatCurrency, formatLongDate } from '../utils/formatters';

export function CouponsPage() {
  const { data, user } = useApp();
  const { coupons, error } = useCustomerCoupons();
  const login = useLogin();
  if (!data) return null;
  const title = data.content.profile.coupons;
  const copy = data.content.coupon;
  const categories = [...data.categories, ...data.subcategories];
  return (
    <main className="account-page">
      <PageTitle title={title} subtitle={coupons?.length ? copy.pageHint : undefined} />
      {!user && <p>{copy.guestText} <button type="button" className="text-link" onClick={login}>{data.content.auth.loginAction}</button></p>}
      {error ? <p className="page-error" role="alert">{error}</p>
        : !coupons ? <ListSkeleton label="Kuponlar yükleniyor" />
        : coupons.length ? <section className="coupon-list">{coupons.map((coupon) => <CouponCard key={coupon.code} coupon={coupon} categories={categories} />)}</section>
        : <EmptyState title={copy.empty} text={copy.emptyHint} actionLabel={data.content.cart.startShopping} actionRoute={ROUTES.PRODUCTS} />}
    </main>
  );
}

function CouponCard({ coupon, categories }: { coupon: CustomerCoupon; categories: Category[] }) {
  const { maxDiscountAmount, usageLimitPerUser, validUntil } = coupon;
  return (
    <article className="coupon-card">
      <h2>{couponDiscount(coupon)} indirim</h2>
      <p className="coupon-code"><b>{coupon.code}</b><CopyButton value={coupon.code} label="Kupon kodu" /></p>
      <ul>
        {maxDiscountAmount !== undefined && <li>En fazla {formatCurrency(maxDiscountAmount)} indirim yapar</li>}
        {couponTexts(coupon, [], categories).map(({ label }) => <li key={label}>{label}</li>)}
        {usageLimitPerUser > 1 && <li>Toplam {usageLimitPerUser} siparişte kullanılabilir</li>}
      </ul>
      <p>{formatLongDate(validUntil)} sonuna kadar geçerli</p>
    </article>
  );
}
