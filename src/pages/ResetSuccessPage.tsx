import { Icon } from '../components/Icon';
import { PrimaryButton } from '../components/PrimaryButton';
import { ROUTES } from '../constants/app';
import { useApp } from '../hooks/useApp';

export function ResetSuccessPage() {
  const { data, navigate } = useApp();
  if (!data) return null;
  const { auth } = data.content;
  return <main className="state-page"><span className="success-check"><Icon name="check" size={32} /></span><h1>{auth.successMessage}</h1><p>{auth.successHint}</p><PrimaryButton fullWidth={false} onClick={() => navigate(ROUTES.LOGIN)}>{auth.loginAction}</PrimaryButton></main>;
}
