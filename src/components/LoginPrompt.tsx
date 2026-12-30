import { content } from '../content/storefrontContent';
import { useLogin } from '../hooks/useLogin';
import { DocumentTitle } from './DocumentTitle';
import { Icon } from './Icon';
import { PrimaryButton } from './PrimaryButton';

/** Başarıyla biten ve ardından giriş isteyen işlemlerin sonuç sayfası (e-posta doğrulama, şifre yenileme). */
export function LoginPrompt({ title, text }: { title: string; text: string }) {
  const login = useLogin();
  return <main className="state-page"><DocumentTitle title={title} /><span className="success-check"><Icon name="check" size={32} /></span><h1>{title}</h1><p>{text}</p><PrimaryButton type="button" fullWidth={false} onClick={login}>{content.auth.loginAction}</PrimaryButton></main>;
}
