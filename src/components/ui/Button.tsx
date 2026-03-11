import type { ButtonHTMLAttributes, CSSProperties } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

const variantStyles: Record<string, CSSProperties> = {
  primary: { background: 'linear-gradient(135deg,#7c3aed,#6d28d9)', color: '#fff', border: 'none' },
  outline: { background: 'transparent', color: '#a78bfa', border: '1px solid #7c3aed' },
  danger: { background: 'linear-gradient(135deg,#ef4444,#dc2626)', color: '#fff', border: 'none' },
  ghost: { background: 'transparent', color: '#9090a8', border: '1px solid #2a2a3e' },
};

const sizeStyles: Record<string, CSSProperties> = {
  sm: { padding: '0.375rem 0.75rem', fontSize: '0.8rem' },
  md: { padding: '0.5rem 1.25rem', fontSize: '0.875rem' },
  lg: { padding: '0.75rem 1.75rem', fontSize: '1rem' },
};

export function Button({ variant = 'primary', size = 'md', loading, children, disabled, style, ...props }: ButtonProps) {
  const isDisabled = disabled || loading;
  return (
    <button
      {...props}
      disabled={isDisabled}
      style={{
        ...variantStyles[variant],
        ...sizeStyles[size],
        borderRadius: '0.5rem',
        fontWeight: 600,
        cursor: isDisabled ? 'not-allowed' : 'pointer',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.5rem',
        transition: 'opacity 0.15s',
        opacity: isDisabled ? 0.6 : 1,
        ...(style as CSSProperties),
      }}
    >
      {loading && (
        <span style={{
          display: 'inline-block', width: 14, height: 14,
          border: '2px solid currentColor', borderTopColor: 'transparent',
          borderRadius: '50%', animation: 'spin 0.6s linear infinite',
        }} />
      )}
      {children}
    </button>
  );
}
