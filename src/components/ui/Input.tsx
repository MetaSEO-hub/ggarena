import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes, CSSProperties } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { value: string; label: string }[];
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

const fieldBase: CSSProperties = {
  width: '100%', background: '#0a0a0f', border: '1px solid #2a2a3e',
  borderRadius: '0.5rem', padding: '0.625rem 0.75rem', color: '#e8e8f0',
  fontSize: '0.875rem', boxSizing: 'border-box', outline: 'none', fontFamily: 'inherit',
};

const labelStyle: CSSProperties = { display: 'block', color: '#9090a8', fontSize: '0.8rem', fontWeight: 500, marginBottom: '0.375rem' };
const wrapStyle: CSSProperties = { marginBottom: '1rem' };
const errorStyle: CSSProperties = { color: '#ef4444', fontSize: '0.75rem', marginTop: '0.25rem' };
const errorBorder: CSSProperties = { borderColor: '#ef4444' };

export function Input({ label, error, style, ...props }: InputProps) {
  return (
    <div style={wrapStyle}>
      {label && <label style={labelStyle}>{label}</label>}
      <input style={{ ...fieldBase, ...(error ? errorBorder : {}), ...(style as CSSProperties) }} {...props} />
      {error && <p style={errorStyle}>{error}</p>}
    </div>
  );
}

export function Select({ label, error, options, style, ...props }: SelectProps) {
  return (
    <div style={wrapStyle}>
      {label && <label style={labelStyle}>{label}</label>}
      <select style={{ ...fieldBase, ...(error ? errorBorder : {}), ...(style as CSSProperties) }} {...props}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {error && <p style={errorStyle}>{error}</p>}
    </div>
  );
}

export function Textarea({ label, error, style, ...props }: TextareaProps) {
  return (
    <div style={wrapStyle}>
      {label && <label style={labelStyle}>{label}</label>}
      <textarea style={{ ...fieldBase, minHeight: '80px', resize: 'vertical', ...(error ? errorBorder : {}), ...(style as CSSProperties) }} {...props} />
      {error && <p style={errorStyle}>{error}</p>}
    </div>
  );
}
