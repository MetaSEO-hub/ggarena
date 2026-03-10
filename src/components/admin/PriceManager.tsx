import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { formatPrice, formatDuration, equipmentTypeLabel } from '@/lib/utils/format';
import type { Price } from '@/lib/db/schema';

type TabType = 'pc' | 'console' | 'vr';

const TABS: { key: TabType; label: string; icon: string }[] = [
  { key: 'pc', label: 'PC Gaming', icon: '🖥️' },
  { key: 'console', label: 'Consola', icon: '🎮' },
  { key: 'vr', label: 'VR', icon: '🥽' },
];

const DURATION_OPTIONS = [
  { value: '30', label: '30 minutos' },
  { value: '60', label: '1 hora' },
  { value: '90', label: '1h 30min' },
  { value: '120', label: '2 horas' },
  { value: '180', label: '3 horas' },
  { value: '240', label: '4 horas' },
];

interface FormData {
  equipment_type: string;
  duration_minutes: string;
  price_euros: string;
  label: string;
  active: boolean;
}

export default function PriceManager() {
  const [prices, setPrices] = useState<Price[]>([]);
  const [tab, setTab] = useState<TabType>('pc');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Price | null>(null);
  const [form, setForm] = useState<FormData>({ equipment_type: 'pc', duration_minutes: '60', price_euros: '', label: '', active: true });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function fetchPrices() {
    const res = await fetch('/api/prices');
    const data = await res.json();
    setPrices(data);
  }

  useEffect(() => { fetchPrices(); }, []);

  function openCreate() {
    setEditing(null);
    setForm({ equipment_type: tab, duration_minutes: '60', price_euros: '', label: '', active: true });
    setError('');
    setModalOpen(true);
  }

  function openEdit(p: Price) {
    setEditing(p);
    setForm({
      equipment_type: p.equipment_type,
      duration_minutes: String(p.duration_minutes),
      price_euros: (p.price_cents / 100).toFixed(2),
      label: p.label ?? '',
      active: p.active,
    });
    setError('');
    setModalOpen(true);
  }

  async function handleSave() {
    const priceCents = Math.round(parseFloat(form.price_euros) * 100);
    if (isNaN(priceCents) || priceCents <= 0) { setError('Introduce un precio válido'); return; }
    setSaving(true);
    setError('');
    try {
      const url = editing ? `/api/prices/${editing.id}` : '/api/prices';
      const method = editing ? 'PUT' : 'POST';
      const body = {
        equipment_type: form.equipment_type,
        duration_minutes: Number(form.duration_minutes),
        price_cents: priceCents,
        label: form.label || null,
        active: form.active,
      };
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? 'Error al guardar'); return; }
      setModalOpen(false);
      fetchPrices();
    } finally { setSaving(false); }
  }

  async function handleToggle(p: Price) {
    await fetch(`/api/prices/${p.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active: !p.active }),
    });
    fetchPrices();
  }

  async function handleDelete(p: Price) {
    if (!confirm(`¿Eliminar precio ${formatDuration(p.duration_minutes)} - ${formatPrice(p.price_cents)}?`)) return;
    await fetch(`/api/prices/${p.id}`, { method: 'DELETE' });
    fetchPrices();
  }

  const tabPrices = prices.filter(p => p.equipment_type === tab).sort((a, b) => a.duration_minutes - b.duration_minutes);

  return (
    <div>
      {/* Tabs */}
      <div style="display:flex;gap:0.5rem;margin-bottom:1.5rem;border-bottom:1px solid #2a2a3e;padding-bottom:0;">
        {TABS.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            style={`padding:0.625rem 1.25rem;font-size:0.875rem;font-weight:500;cursor:pointer;background:none;border:none;border-bottom:2px solid;margin-bottom:-1px;transition:all 0.15s;${tab === t.key ? 'color:#a78bfa;border-color:#7c3aed;' : 'color:#9090a8;border-color:transparent;'}`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* Header sección */}
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1rem;">
        <p style="color:#9090a8;font-size:0.875rem;margin:0;">{tabPrices.length} tarifas para {equipmentTypeLabel(tab)}</p>
        <Button size="sm" onClick={openCreate}>+ Añadir tarifa</Button>
      </div>

      {/* Tabla */}
      {tabPrices.length === 0 ? (
        <div style="text-align:center;padding:2rem;color:#9090a8;background:#1a1a2e;border:1px solid #2a2a3e;border-radius:0.75rem;">
          No hay tarifas. Añade una.
        </div>
      ) : (
        <div style="border-radius:0.75rem;border:1px solid #2a2a3e;overflow:hidden;">
          <table style="width:100%;border-collapse:collapse;">
            <thead>
              <tr style="border-bottom:1px solid #2a2a3e;background:#ffffff04;">
                {['Duración', 'Precio', 'Etiqueta', 'Activo', 'Acciones'].map(h => (
                  <th key={h} style="padding:0.75rem 1rem;text-align:left;font-size:0.8rem;font-weight:600;color:#9090a8;">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tabPrices.map(p => (
                <tr key={p.id} style={`border-bottom:1px solid #2a2a3e;${!p.active ? 'opacity:0.5;' : ''}`}>
                  <td style="padding:0.75rem 1rem;color:#e8e8f0;font-weight:600;font-family:'JetBrains Mono',monospace;">{formatDuration(p.duration_minutes)}</td>
                  <td style="padding:0.75rem 1rem;color:#a78bfa;font-weight:700;font-family:'JetBrains Mono',monospace;">{formatPrice(p.price_cents)}</td>
                  <td style="padding:0.75rem 1rem;color:#9090a8;font-size:0.875rem;">{p.label || '—'}</td>
                  <td style="padding:0.75rem 1rem;">
                    <button
                      onClick={() => handleToggle(p)}
                      style={`width:40px;height:22px;border-radius:999px;border:none;cursor:pointer;transition:all 0.2s;position:relative;${p.active ? 'background:#7c3aed;' : 'background:#2a2a3e;'}`}
                      title={p.active ? 'Desactivar' : 'Activar'}
                    >
                      <span style={`position:absolute;top:3px;width:16px;height:16px;background:#fff;border-radius:50%;transition:left 0.2s;${p.active ? 'left:21px;' : 'left:3px;'}`}></span>
                    </button>
                  </td>
                  <td style="padding:0.75rem 1rem;">
                    <div style="display:flex;gap:0.5rem;">
                      <Button variant="ghost" size="sm" onClick={() => openEdit(p)}>✏️</Button>
                      <Button variant="danger" size="sm" onClick={() => handleDelete(p)}>🗑️</Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Editar tarifa' : 'Nueva tarifa'}>
        {error && <div style="background:#ef444415;border:1px solid #ef444430;border-radius:0.5rem;padding:0.75rem;color:#ef4444;font-size:0.85rem;margin-bottom:1rem;">{error}</div>}
        <Select
          label="Tipo de equipo"
          value={form.equipment_type}
          onChange={e => setForm(f => ({ ...f, equipment_type: e.target.value }))}
          options={[
            { value: 'pc', label: 'PC Gaming' },
            { value: 'console', label: 'Consola' },
            { value: 'vr', label: 'VR' },
          ]}
        />
        <Select
          label="Duración"
          value={form.duration_minutes}
          onChange={e => setForm(f => ({ ...f, duration_minutes: e.target.value }))}
          options={DURATION_OPTIONS}
        />
        <Input
          label="Precio (€) *"
          type="number"
          min="0"
          step="0.50"
          value={form.price_euros}
          onChange={e => setForm(f => ({ ...f, price_euros: e.target.value }))}
          placeholder="5.00"
        />
        <Input
          label="Etiqueta"
          value={form.label}
          onChange={e => setForm(f => ({ ...f, label: e.target.value }))}
          placeholder="1 hora, Pack tarde..."
        />
        <div style="margin-bottom:1rem;display:flex;align-items:center;gap:0.75rem;">
          <input type="checkbox" id="active-cb" checked={form.active} onChange={e => setForm(f => ({ ...f, active: e.target.checked }))} />
          <label htmlFor="active-cb" style="color:#9090a8;font-size:0.875rem;">Tarifa activa</label>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:0.75rem;margin-top:1rem;">
          <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancelar</Button>
          <Button onClick={handleSave} loading={saving}>{editing ? 'Guardar' : 'Crear'}</Button>
        </div>
      </Modal>
    </div>
  );
}
