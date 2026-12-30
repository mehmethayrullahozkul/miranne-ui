import { LoginPrompt } from '../components/LoginPrompt';
import { PASSWORD_CHANGED } from '../constants/app';
import { useApp } from '../hooks/useApp';

export function ResetSuccessPage() {
  const { data, route } = useApp();
  if (!data) return null;
  const { auth, profile } = data.content;
  return <LoginPrompt title={auth.successMessage} text={route === PASSWORD_CHANGED ? profile.passwordChanged : auth.successHint} />;
}
