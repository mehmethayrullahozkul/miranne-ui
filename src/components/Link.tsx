import type { AnchorHTMLAttributes, MouseEvent } from 'react';
import { useApp } from '../hooks/useApp';

export interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> { to: string }

/** Mağaza içi bağlantı. Düz tıklama sayfayı yeniden yüklemeden açar; yeni sekmede açma tarayıcıya bırakılır. */
export function Link({ to, onClick, ...props }: LinkProps) {
  const { navigate } = useApp();
  const open = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onClick?.(event);
    navigate(to);
  };
  return <a {...props} href={to} onClick={open} />;
}
