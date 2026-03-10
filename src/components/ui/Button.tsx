import type { ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

const styles: Record<string, string> = {
  primary: 'background:linear-gradient(135deg,#7c3aed,#6d28d9);color:#fff;border:none;',
  outline: 'background:transparent;color:#a78bfa;border:1px solid #7c3aed;',
  danger: 'background:linear-gradient(135deg,#ef4444,#dc2626);color:#fff;border:none;',
  ghost: 'background:transparent;color:#9090a8;border:1px solid #2a2a3e;',
};

const sizes: Record<string, string> = {
  sm: 'padding:0.375rem 0.75rem;font-size:0.8rem;',
  md: 'padding:0.5rem 1.25rem;font-size:0.875rem;',
  lg: 'padding:0.75rem 1.75rem;font-size:1rem;',
};

export function Button({ variant = 'primary', size = 'md', loading, children, disabled, style, ...props }: ButtonProps) {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      style={`${styles[variant]}${sizes[size]}border-radius:0.5rem;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:0.5rem;transition:opacity 0.15s;${(disabled || loading) ? 'opacity:0.6;cursor:not-allowed;' : ''}${style || ''}`}
    >
      {loading && <span style="display:inline-block;width:14px;height:14px;border:2px solid currentColor;border-top-color:transparent;border-radius:50%;animation:spin 0.6s linear infinite;"></span>}
      {children}
    </button>
  );
}
