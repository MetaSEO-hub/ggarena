import { useEffect, type ReactNode } from 'react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

export function Modal({ open, onClose, title, children }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      style="position:fixed;inset:0;z-index:200;display:flex;align-items:center;justify-content:center;padding:1rem;"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      {/* Overlay */}
      <div style="position:fixed;inset:0;background:rgba(0,0,0,0.7);backdrop-filter:blur(4px);" />

      {/* Panel */}
      <div style="position:relative;background:#1a1a2e;border:1px solid #2a2a3e;border-radius:1rem;padding:1.5rem;width:100%;max-width:500px;max-height:90vh;overflow-y:auto;box-shadow:0 20px 60px rgba(0,0,0,0.5);">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1.5rem;">
          <h2 style="font-size:1.125rem;font-weight:600;color:#e8e8f0;margin:0;">{title}</h2>
          <button
            onClick={onClose}
            style="background:none;border:none;color:#9090a8;font-size:1.25rem;cursor:pointer;padding:0.25rem;line-height:1;"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
