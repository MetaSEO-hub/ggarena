import { useState, useEffect, type CSSProperties } from 'react';
import AvailabilityGrid from './AvailabilityGrid';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { formatPrice } from '@/lib/utils/format';

type Step = 'select' | 'contact' | 'success';

interface EquipmentSlots {
  id: number;
  name: string;
  slots: { start: string; end: string; available: boolean }[];
}

interface Price {
  id: number;
  equipment_type: string;
  duration_minutes: number;
  price_cents: number;
  label: string | null;
  active: boolean;
}

interface Selected {
  equipment_id: number;
  equipment_name: string;
  time_start: string;
  time_end: string;
}

const today = new Date().toISOString().split('T')[0];

const typeOptions = [
  { key: 'pc', label: '🖥️ PC Gaming' },
  { key: 'console', label: '🎮 Consola' },
  { key: 'vr', label: '🥽 VR' },
];

export default function ReservationForm() {
  const [step, setStep] = useState<Step>('select');
  const [equipType, setEquipType] = useState('pc');
  const [date, setDate] = useState(today);
  const [availability, setAvailability] = useState<EquipmentSlots[]>([]);
  const [loadingGrid, setLoadingGrid] = useState(false);
  const [prices, setPrices] = useState<Price[]>([]);
  const [selected, setSelected] = useState<Selected | null>(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', notes: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successHasEmail, setSuccessHasEmail] = useState(false);

  useEffect(() => {
    fetch('/api/prices?active=true').then(r => r.json()).then(setPrices).catch(() => {});
  }, []);

  useEffect(() => {
    if (!date) return;
    setLoadingGrid(true);
    setSelected(null);
    fetch(`/api/reservations/availability?date=${date}&type=${equipType}`)
      .then(r => r.json())
      .then(data => setAvailability(data.equipment ?? []))
      .catch(() => setAvailability([]))
      .finally(() => setLoadingGrid(false));
  }, [equipType, date]);

  function handleSlotSelect(equipment_id: number, time_start: string, time_end: string) {
    const eq = availability.find(e => e.id === equipment_id);
    setSelected({ equipment_id, equipment_name: eq?.name ?? '', time_start, time_end });
  }

  const priceFor1h = prices.find(p => p.equipment_type === equipType && p.duration_minutes === 60);

  async function handleSubmit() {
    if (!selected) return;
    if (!form.name.trim()) { setError('El nombre es requerido'); return; }
    if (!form.email && !form.phone) { setError('Email o teléfono requerido'); return; }
    setSubmitting(true); setError('');
    try {
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          equipment_id: selected.equipment_id,
          customer_name: form.name,
          customer_email: form.email || null,
          customer_phone: form.phone || null,
          date, time_start: selected.time_start, time_end: selected.time_end,
          notes: form.notes || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? 'Error al crear reserva'); return; }
      setSuccessHasEmail(!!form.email);
      setStep('success');
    } finally { setSubmitting(false); }
  }

  if (step === 'success') {
    return (
      <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🎮</div>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#e8e8f0', margin: '0 0 1rem' }}>¡Reserva recibida!</h2>
        <p style={{ color: '#9090a8', fontSize: '1rem', maxWidth: 400, margin: '0 auto 2rem', lineHeight: 1.6 }}>
          {successHasEmail
            ? 'Te hemos enviado un email para confirmar tu reserva. Revisa tu bandeja de entrada.'
            : 'Reserva recibida. Te confirmaremos por teléfono lo antes posible.'}
        </p>
        <div style={{ background: '#1a1a2e', border: '1px solid #2a2a3e', borderRadius: '1rem', padding: '1.5rem', maxWidth: 360, margin: '0 auto 2rem' }}>
          <div style={{ color: '#9090a8', fontSize: '0.875rem', marginBottom: '0.5rem' }}>📍 {selected?.equipment_name}</div>
          <div style={{ color: '#e8e8f0', fontWeight: 600 }}>{date} · {selected?.time_start} – {selected?.time_end}</div>
        </div>
        <Button onClick={() => { setStep('select'); setSelected(null); setForm({ name: '', email: '', phone: '', notes: '' }); }}>
          Hacer otra reserva
        </Button>
      </div>
    );
  }

  const typeBtnBase: CSSProperties = { padding: '0.625rem 1.25rem', borderRadius: '0.75rem', fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s', border: '1px solid' };

  return (
    <div>
      {/* Tipo de equipo */}
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        {typeOptions.map(t => (
          <button key={t.key} onClick={() => setEquipType(t.key)} style={equipType === t.key
            ? { ...typeBtnBase, background: '#7c3aed20', borderColor: '#7c3aed', color: '#a78bfa' }
            : { ...typeBtnBase, background: 'transparent', borderColor: '#2a2a3e', color: '#9090a8' }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Fecha */}
      <div style={{ marginBottom: '1.5rem' }}>
        <label style={{ display: 'block', color: '#9090a8', fontSize: '0.8rem', fontWeight: 500, marginBottom: '0.5rem' }}>Fecha</label>
        <input
          type="date" value={date} min={today} onChange={e => setDate(e.target.value)}
          style={{ background: '#0a0a0f', border: '1px solid #2a2a3e', borderRadius: '0.5rem', padding: '0.625rem 0.75rem', color: '#e8e8f0', fontSize: '0.875rem', outline: 'none' }}
        />
        {priceFor1h && (
          <span style={{ marginLeft: '1rem', color: '#a78bfa', fontSize: '0.875rem' }}>
            desde {formatPrice(priceFor1h.price_cents)}/h
          </span>
        )}
      </div>

      {/* Grid disponibilidad */}
      <div style={{ background: '#1a1a2e', border: '1px solid #2a2a3e', borderRadius: '1rem', padding: '1.25rem', marginBottom: '1.5rem' }}>
        <h3 style={{ color: '#e8e8f0', fontSize: '0.95rem', fontWeight: 600, margin: '0 0 1rem' }}>Disponibilidad</h3>
        {loadingGrid ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#9090a8' }}>Cargando...</div>
        ) : (
          <AvailabilityGrid data={availability} selected={selected} onSelect={handleSlotSelect} />
        )}
      </div>

      {/* Selección actual */}
      {selected && (
        <div style={{ background: '#7c3aed15', border: '1px solid #7c3aed30', borderRadius: '0.75rem', padding: '1rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ color: '#a78bfa', fontWeight: 600, fontSize: '0.95rem' }}>{selected.equipment_name}</div>
            <div style={{ color: '#9090a8', fontSize: '0.875rem' }}>{date} · {selected.time_start} – {selected.time_end}</div>
          </div>
          <Button onClick={() => setStep('contact')}>Continuar →</Button>
        </div>
      )}

      {/* Modal datos de contacto */}
      {step === 'contact' && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}>
          <div style={{ background: '#1a1a2e', border: '1px solid #2a2a3e', borderRadius: '1rem', padding: '2rem', width: '100%', maxWidth: 480, maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 style={{ color: '#e8e8f0', fontSize: '1.125rem', fontWeight: 600, margin: '0 0 0.5rem' }}>Datos de contacto</h3>
            <div style={{ background: '#0a0a0f', border: '1px solid #2a2a3e', borderRadius: '0.5rem', padding: '0.75rem', marginBottom: '1.5rem', fontSize: '0.875rem', color: '#9090a8' }}>
              📍 {selected?.equipment_name} · {date} · {selected?.time_start} – {selected?.time_end}
            </div>

            {error && (
              <div style={{ background: '#ef444415', border: '1px solid #ef444430', borderRadius: '0.5rem', padding: '0.75rem', color: '#ef4444', fontSize: '0.85rem', marginBottom: '1rem' }}>{error}</div>
            )}

            <Input label="Nombre *" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Tu nombre" />
            <Input label="Email" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="tu@email.com" />
            <Input label="Teléfono" type="tel" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="612 345 678" />
            <Input label="Notas (opcional)" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="¿Algún comentario?" />

            <p style={{ color: '#606078', fontSize: '0.75rem', marginBottom: '1.5rem' }}>
              * Email o teléfono requerido. Si dejas email, recibirás un enlace para confirmar.
            </p>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <Button variant="ghost" onClick={() => setStep('select')}>Volver</Button>
              <Button onClick={handleSubmit} loading={submitting}>Reservar</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
