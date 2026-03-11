import { useState, useEffect, type CSSProperties } from 'react';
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
  { value: '30', label: '30 minutos' }, { value: '60', label: '1 hora' },
  { value: '90', label: '1h 30min' },   { value: '120', label: '2 horas' },
  { value: '180', label: '3 horas' },   { value: '240', label: '4 horas' },
];

interface FormData { equipment_type: string; duration_minutes: string; price_euros: string; label: string; active: boolean; }

const cellBase: CSSProperties = { padding: '0.75rem 1rem' };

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
    setPrices(await res.json());
  }

  useEffect(() => { fetchPrices(); }, []);

  function openCreate() {
    setEditing(null); setForm({ equipment_type: tab, duration_minutes: '60', price_euros: '', label: '', active: true }); setError(''); setModalOpen(true);
  }
  function openEdit(p: Price) {
    setEditing(p); setForm({ equipment_type: p.equipment_type, duration_minutes: String(p.duration_minutes), price_euros: (p.price_cents / 100).toFixed(2), label: p.label ?? '', active: p.active }); setError(''); setModalOpen(true);
  }

  async function handleSave() {
    const priceCents = Math.round(parseFloat(form.price_euros) * 100);
    if (isNaN(priceCents) || priceCents <= 0) { setError('Introduce un precio válido'); return; }
    setSaving(true); setError('');
    try {
      const url = editing ? `/api/prices/${editing.id}` : '/api/prices';
      const method = editing ? 'PUT' : 'POST';
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ equipment_type: form.equipment_type, duration_minutes: Number(form.duration_minutes), price_cents: priceCents, label: form.label || null, active: form.active }) });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? 'Error al guardar'); return; }
      setModalOpen(false); fetchPrices();
    } finally { setSaving(false); }
  }

  async function handleToggle(p: Price) {
    await fetch(`/api/prices/${p.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ active: !p.active }) });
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
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', borderBottom: '1px solid #2a2a3e' }}>
        {TABS.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} style={{
            padding: '0.625rem 1.25rem', fontSize: '0.875rem', fontWeight: 500, cursor: 'pointer',
            background: 'none', border: 'none', borderBottom: `2px solid ${tab === t.key ? '#7c3aed' : 'transparent'}`,
            marginBottom: -1, transition: 'all 0.15s', color: tab === t.key ? '#a78bfa' : '#9090a8',
          }}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <p style={{ color: '#9090a8', fontSize: '0.875rem', margin: 0 }}>{tabPrices.length} tarifas para {equipmentTypeLabel(tab)}</p>
        <Button size="sm" onClick={openCreate}>+ Añadir tarifa</Button>
      </div>

      {tabPrices.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2rem', color: '#9090a8', background: '#1a1a2e', border: '1px solid #2a2a3e', borderRadius: '0.75rem' }}>
          No hay tarifas. Añade una.
        </div>
      ) : (
        <div style={{ borderRadius: '0.75rem', border: '1px solid #2a2a3e', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #2a2a3e', background: '#ffffff04' }}>
                {['Duración', 'Precio', 'Etiqueta', 'Activo', 'Acciones'].map(h => (
                  <th key={h} style={{ ...cellBase, textAlign: 'left', fontSize: '0.8rem', fontWeight: 600, color: '#9090a8' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tabPrices.map(p => (
                <tr key={p.id} style={{ borderBottom: '1px solid #2a2a3e', opacity: p.active ? 1 : 0.5 }}>
                  <td style={{ ...cellBase, color: '#e8e8f0', fontWeight: 600, fontFamily: "'JetBrains Mono',monospace" }}>{formatDuration(p.duration_minutes)}</td>
                  <td style={{ ...cellBase, color: '#a78bfa', fontWeight: 700, fontFamily: "'JetBrains Mono',monospace" }}>{formatPrice(p.price_cents)}</td>
                  <td style={{ ...cellBase, color: '#9090a8', fontSize: '0.875rem' }}>{p.label || '—'}</td>
                  <td style={cellBase}>
                    {/* Toggle */}
                    <button onClick={() => handleToggle(p)} title={p.active ? 'Desactivar' : 'Activar'}
                      style={{ width: 40, height: 22, borderRadius: '999px', border: 'none', cursor: 'pointer', transition: 'all 0.2s', position: 'relative', background: p.active ? '#7c3aed' : '#2a2a3e' }}>
                      <span style={{ position: 'absolute', top: 3, left: p.active ? 21 : 3, width: 16, height: 16, background: '#fff', borderRadius: '50%', transition: 'left 0.2s' }} />
                    </button>
                  </td>
                  <td style={cellBase}>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Editar tarifa' : 'Nueva tarifa'}>
        {error && <div style={{ background: '#ef444415', border: '1px solid #ef444430', borderRadius: '0.5rem', padding: '0.75rem', color: '#ef4444', fontSize: '0.85rem', marginBottom: '1rem' }}>{error}</div>}
        <Select label="Tipo de equipo" value={form.equipment_type} onChange={e => setForm(f => ({ ...f, equipment_type: e.target.value }))} options={[{ value: 'pc', label: 'PC Gaming' }, { value: 'console', label: 'Consola' }, { value: 'vr', label: 'VR' }]} />
        <Select label="Duración" value={form.duration_minutes} onChange={e => setForm(f => ({ ...f, duration_minutes: e.target.value }))} options={DURATION_OPTIONS} />
        <Input label="Precio (€) *" type="number" min="0" step="0.50" value={form.price_euros} onChange={e => setForm(f => ({ ...f, price_euros: e.target.value }))} placeholder="5.00" />
        <Input label="Etiqueta" value={form.label} onChange={e => setForm(f => ({ ...f, label: e.target.value }))} placeholder="1 hora, Pack tarde..." />
        <div style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <input type="checkbox" id="active-cb" checked={form.active} onChange={e => setForm(f => ({ ...f, active: e.target.checked }))} />
          <label htmlFor="active-cb" style={{ color: '#9090a8', fontSize: '0.875rem' }}>Tarifa activa</label>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
          <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancelar</Button>
          <Button onClick={handleSave} loading={saving}>{editing ? 'Guardar' : 'Crear'}</Button>
        </div>
      </Modal>
    </div>
  );
}
