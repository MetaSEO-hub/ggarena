import { useState, useEffect } from 'react';
import AvailabilityGrid from './AvailabilityGrid';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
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

  // Cargar precios
  useEffect(() => {
    fetch(`/api/prices?active=true`)
      .then(r => r.json())
      .then(setPrices)
      .catch(() => {});
  }, []);

  // Cargar disponibilidad al cambiar tipo o fecha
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

  // Calcular precio para 1 hora del tipo seleccionado
  const priceFor1h = prices.find(p => p.equipment_type === equipType && p.duration_minutes === 60);

  async function handleSubmit() {
    if (!selected) return;
    if (!form.name.trim()) { setError('El nombre es requerido'); return; }
    if (!form.email && !form.phone) { setError('Email o teléfono requerido'); return; }

    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          equipment_id: selected.equipment_id,
          customer_name: form.name,
          customer_email: form.email || null,
          customer_phone: form.phone || null,
          date,
          time_start: selected.time_start,
          time_end: selected.time_end,
          notes: form.notes || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? 'Error al crear reserva'); return; }
      setSuccessHasEmail(!!form.email);
      setStep('success');
    } finally {
      setSubmitting(false);
    }
  }

  if (step === 'success') {
    return (
      <div style="text-align:center;padding:3rem 1rem;">
        <div style="font-size:4rem;margin-bottom:1rem;">🎮</div>
        <h2 style="font-size:1.75rem;font-weight:700;color:#e8e8f0;margin:0 0 1rem;">¡Reserva recibida!</h2>
        {successHasEmail ? (
          <p style="color:#9090a8;font-size:1rem;max-width:400px;margin:0 auto 2rem;line-height:1.6;">
            Te hemos enviado un email para confirmar tu reserva. Revisa tu bandeja de entrada.
          </p>
        ) : (
          <p style="color:#9090a8;font-size:1rem;max-width:400px;margin:0 auto 2rem;line-height:1.6;">
            Reserva recibida. Te confirmaremos por teléfono lo antes posible.
          </p>
        )}
        <div style="background:#1a1a2e;border:1px solid #2a2a3e;border-radius:1rem;padding:1.5rem;max-width:360px;margin:0 auto 2rem;">
          <div style="color:#9090a8;font-size:0.875rem;margin-bottom:0.5rem;">📍 {selected?.equipment_name}</div>
          <div style="color:#e8e8f0;font-weight:600;">{date} · {selected?.time_start} – {selected?.time_end}</div>
        </div>
        <Button onClick={() => { setStep('select'); setSelected(null); setForm({ name: '', email: '', phone: '', notes: '' }); }}>
          Hacer otra reserva
        </Button>
      </div>
    );
  }

  return (
    <div>
      {/* Step 1: Selección */}
      <div>
        {/* Tipo de equipo */}
        <div style="display:flex;gap:0.75rem;flex-wrap:wrap;margin-bottom:1.5rem;">
          {[
            { key: 'pc', label: '🖥️ PC Gaming' },
            { key: 'console', label: '🎮 Consola' },
            { key: 'vr', label: '🥽 VR' },
          ].map(t => (
            <button
              key={t.key}
              onClick={() => setEquipType(t.key)}
              style={`padding:0.625rem 1.25rem;border-radius:0.75rem;font-size:0.9rem;font-weight:600;cursor:pointer;transition:all 0.15s;border:1px solid;${equipType === t.key ? 'background:#7c3aed20;border-color:#7c3aed;color:#a78bfa;' : 'background:transparent;border-color:#2a2a3e;color:#9090a8;'}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Fecha */}
        <div style="margin-bottom:1.5rem;">
          <label style="display:block;color:#9090a8;font-size:0.8rem;font-weight:500;margin-bottom:0.5rem;">Fecha</label>
          <input
            type="date"
            value={date}
            min={today}
            onChange={e => setDate(e.target.value)}
            style="background:#0a0a0f;border:1px solid #2a2a3e;border-radius:0.5rem;padding:0.625rem 0.75rem;color:#e8e8f0;font-size:0.875rem;outline:none;"
          />
          {priceFor1h && (
            <span style="margin-left:1rem;color:#a78bfa;font-size:0.875rem;">
              desde {formatPrice(priceFor1h.price_cents)}/h
            </span>
          )}
        </div>

        {/* Grid disponibilidad */}
        <div style="background:#1a1a2e;border:1px solid #2a2a3e;border-radius:1rem;padding:1.25rem;margin-bottom:1.5rem;">
          <h3 style="color:#e8e8f0;font-size:0.95rem;font-weight:600;margin:0 0 1rem;">Disponibilidad</h3>
          {loadingGrid ? (
            <div style="text-align:center;padding:2rem;color:#9090a8;">Cargando...</div>
          ) : (
            <AvailabilityGrid
              data={availability}
              selected={selected}
              onSelect={handleSlotSelect}
            />
          )}
        </div>

        {/* Selección actual */}
        {selected && (
          <div style="background:#7c3aed15;border:1px solid #7c3aed30;border-radius:0.75rem;padding:1rem;margin-bottom:1.5rem;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem;">
            <div>
              <div style="color:#a78bfa;font-weight:600;font-size:0.95rem;">{selected.equipment_name}</div>
              <div style="color:#9090a8;font-size:0.875rem;">{date} · {selected.time_start} – {selected.time_end}</div>
            </div>
            <Button onClick={() => setStep('contact')}>Continuar →</Button>
          </div>
        )}
      </div>

      {/* Step 2: Datos de contacto */}
      {step === 'contact' && (
        <div style="position:fixed;inset:0;z-index:200;display:flex;align-items:center;justify-content:center;padding:1rem;background:rgba(0,0,0,0.7);backdrop-filter:blur(4px);">
          <div style="background:#1a1a2e;border:1px solid #2a2a3e;border-radius:1rem;padding:2rem;width:100%;max-width:480px;max-height:90vh;overflow-y:auto;">
            <h3 style="color:#e8e8f0;font-size:1.125rem;font-weight:600;margin:0 0 0.5rem;">Datos de contacto</h3>
            <div style="background:#0a0a0f;border:1px solid #2a2a3e;border-radius:0.5rem;padding:0.75rem;margin-bottom:1.5rem;font-size:0.875rem;color:#9090a8;">
              📍 {selected?.equipment_name} · {date} · {selected?.time_start} – {selected?.time_end}
            </div>

            {error && (
              <div style="background:#ef444415;border:1px solid #ef444430;border-radius:0.5rem;padding:0.75rem;color:#ef4444;font-size:0.85rem;margin-bottom:1rem;">{error}</div>
            )}

            <Input label="Nombre *" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Tu nombre" />
            <Input label="Email" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="tu@email.com" />
            <Input label="Teléfono" type="tel" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="612 345 678" />
            <Input label="Notas (opcional)" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="¿Algún comentario?" />

            <p style="color:#606078;font-size:0.75rem;margin-bottom:1.5rem;">
              * Email o teléfono requerido. Si dejas email, recibirás un enlace para confirmar.
            </p>

            <div style="display:flex;gap:0.75rem;justify-content:flex-end;">
              <Button variant="ghost" onClick={() => setStep('select')}>Volver</Button>
              <Button onClick={handleSubmit} loading={submitting}>Reservar</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
