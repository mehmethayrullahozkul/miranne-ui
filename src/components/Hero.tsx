import { ROUTES } from '../constants/app';
import { useApp } from '../hooks/useApp';
import { BeadString } from './BeadString';
import { PrimaryButton } from './PrimaryButton';

export function Hero() {
  const { data, navigate } = useApp();
  if (!data) return null;
  const { home } = data.content;
  return (
    <section className="hero">
      <h1 aria-label={`${home.heroFirst} ${home.heroSecond}`}>
        <BeadString text={home.heroFirst} before={3} after={40} />
        <BeadString text={home.heroSecond} before={7} after={40} />
      </h1>
      <div className="hero-copy">
        <p>{home.heroText}</p>
        <PrimaryButton fullWidth={false} onClick={() => navigate(ROUTES.PRODUCTS)}>{home.heroAction}</PrimaryButton>
      </div>
    </section>
  );
}
