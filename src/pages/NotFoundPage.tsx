import { BeadString } from '../components/BeadString';
import { DocumentTitle } from '../components/DocumentTitle';
import { PrimaryLink } from '../components/PrimaryButton';
import { ROUTES } from '../constants/app';
import { useApp } from '../hooks/useApp';

export function NotFoundPage() {
  const { data } = useApp();
  if (!data) return null;
  const { common } = data.content;
  return <main className="state-page"><DocumentTitle title={common.notFoundTitle} /><BeadString text={common.notFoundCode} before={4} after={4} /><h1>{common.notFoundTitle}</h1><p>{common.notFoundHint}</p><PrimaryLink fullWidth={false} to={ROUTES.HOME}>{common.notFoundAction}</PrimaryLink></main>;
}
