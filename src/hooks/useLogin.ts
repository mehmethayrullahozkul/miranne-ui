import { useToast } from '../context/ToastContext';
import { content } from '../content/storefrontContent';
import { useApp } from './useApp';

/** Giriş formunu açar; giriş yapan ziyaretçi bulunduğu sayfaya döner. */
export function useLogin(): () => void {
  const { loginUser } = useApp();
  const showToast = useToast();
  return () => { loginUser().catch((caught) => showToast(caught instanceof Error ? caught.message : content.checkout.loginError, { tone: 'error' })); };
}
