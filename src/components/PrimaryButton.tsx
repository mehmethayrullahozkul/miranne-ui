import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link, type LinkProps } from './Link';

interface LookProps {
  children: ReactNode;
  variant?: 'primary' | 'secondary';
  fullWidth?: boolean;
  className?: string;
}

const lookOf = ({ variant = 'primary', fullWidth = true, className = '' }: Omit<LookProps, 'children'>) => `primary-button ${variant === 'secondary' ? 'secondary-button' : ''} ${fullWidth ? 'button-full' : ''} ${className}`;

export function PrimaryButton({ children, variant, fullWidth, className, ...props }: LookProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button className={lookOf({ variant, fullWidth, className })} {...props}>{children}</button>;
}

/** Düğme gibi görünen bağlantı: başka bir sayfa açar. */
export function PrimaryLink({ children, variant, fullWidth, className, ...props }: LookProps & LinkProps) {
  return <Link className={lookOf({ variant, fullWidth, className })} {...props}>{children}</Link>;
}
