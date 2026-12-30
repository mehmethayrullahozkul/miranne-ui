import { useLogin } from '../hooks/useLogin';
import { DocumentTitle } from './DocumentTitle';
import { EmptyState } from './EmptyState';

export function PageTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return <div className="page-title"><DocumentTitle title={title} /><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>;
}

/** Üyelik isteyen sayfaların giriş yapılmamış hâli. */
export function AccountGate({ title, text }: { title: string; text: string }) {
  const login = useLogin();
  return <main className="account-page"><PageTitle title={title} /><EmptyState title="Önce giriş yapın" text={text} actionLabel="Giriş yap" onAction={login} /></main>;
}
