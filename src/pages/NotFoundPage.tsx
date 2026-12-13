import { BeadString } from '../components/BeadString';
import { PrimaryButton } from '../components/PrimaryButton';
import { ROUTES } from '../constants/app';
import { useApp } from '../hooks/useApp';

export function NotFoundPage() {
  const { data, navigate } = useApp();
  if (!data) return null;
  const { common } = data.content;
  return <main className="state-page"><BeadString text={common.notFoundCode} before={4} after={4} /><h1>{common.notFoundTitle}</h1><p>{common.notFoundHint}</p><PrimaryButton fullWidth={false} onClick={() => navigate(ROUTES.HOME)}>{common.notFoundAction}</PrimaryButton></main>;
}
