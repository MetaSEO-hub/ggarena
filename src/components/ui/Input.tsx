import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';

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

const fieldStyle = 'width:100%;background:#0a0a0f;border:1px solid #2a2a3e;border-radius:0.5rem;padding:0.625rem 0.75rem;color:#e8e8f0;font-size:0.875rem;box-sizing:border-box;outline:none;font-family:inherit;';

export function Input({ label, error, style, ...props }: InputProps) {
  return (
    <div style="margin-bottom:1rem;">
      {label && <label style="display:block;color:#9090a8;font-size:0.8rem;font-weight:500;margin-bottom:0.375rem;">{label}</label>}
      <input style={`${fieldStyle}${error ? 'border-color:#ef4444;' : ''}${style || ''}`} {...props} />
      {error && <p style="color:#ef4444;font-size:0.75rem;margin-top:0.25rem;">{error}</p>}
    </div>
  );
}

export function Select({ label, error, options, style, ...props }: SelectProps) {
  return (
    <div style="margin-bottom:1rem;">
      {label && <label style="display:block;color:#9090a8;font-size:0.8rem;font-weight:500;margin-bottom:0.375rem;">{label}</label>}
      <select style={`${fieldStyle}${error ? 'border-color:#ef4444;' : ''}${style || ''}`} {...props}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {error && <p style="color:#ef4444;font-size:0.75rem;margin-top:0.25rem;">{error}</p>}
    </div>
  );
}

export function Textarea({ label, error, style, ...props }: TextareaProps) {
  return (
    <div style="margin-bottom:1rem;">
      {label && <label style="display:block;color:#9090a8;font-size:0.8rem;font-weight:500;margin-bottom:0.375rem;">{label}</label>}
      <textarea style={`${fieldStyle}min-height:80px;resize:vertical;${error ? 'border-color:#ef4444;' : ''}${style || ''}`} {...props} />
      {error && <p style="color:#ef4444;font-size:0.75rem;margin-top:0.25rem;">{error}</p>}
    </div>
  );
}
