import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import type { Equipment } from '@/lib/db/schema';

type FilterType = 'all' | 'pc' | 'console' | 'vr';

const TYPE_LABELS: Record<string, string> = { pc: 'PC', console: 'Consola', vr: 'VR' };
const TYPE_COLORS: Record<string, string> = {
  pc: 'background:#7c3aed20;color:#a78bfa;border:1px solid #7c3aed40;',
  console: 'background:#06b6d420;color:#67e8f9;border:1px solid #06b6d440;',
  vr: 'background:#22c55e20;color:#86efac;border:1px solid #22c55e40;',
};
const STATUS_COLORS: Record<string, string> = {
  available: 'background:#22c55e20;color:#86efac;border:1px solid #22c55e40;',
  occupied: 'background:#f59e0b20;color:#fcd34d;border:1px solid #f59e0b40;',
  maintenance: 'background:#ef444420;color:#fca5a5;border:1px solid #ef444440;',
};
const STATUS_LABELS: Record<string, string> = { available: 'Disponible', occupied: 'Ocupado', maintenance: 'Mantenimiento' };

interface FormData {
  name: string;
  type: string;
  specs: string;
  status: string;
  image_url: string;
}

const EMPTY_FORM: FormData = { name: '', type: 'pc', specs: '', status: 'available', image_url: '' };

export default function EquipmentManager() {
  const [items, setItems] = useState<Equipment[]>([]);
  const [filter, setFilter] = useState<FilterType>('all');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Equipment | null>(null);
  const [form, setForm] = useState<FormData>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function fetchItems() {
    setLoading(true);
    try {
      const url = filter === 'all' ? '/api/equipment' : `/api/equipment?type=${filter}`;
      const res = await fetch(url);
      const data = await res.json();
      setItems(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchItems(); }, [filter]);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setError('');
    setModalOpen(true);
  }

  function openEdit(item: Equipment) {
    setEditing(item);
    setForm({
      name: item.name,
      type: item.type,
      specs: item.specs ?? '',
      status: item.status,
      image_url: item.image_url ?? '',
    });
    setError('');
    setModalOpen(true);
  }

  async function handleSave() {
    if (!form.name.trim()) { setError('El nombre es requerido'); return; }
    setSaving(true);
    setError('');
    try {
      const url = editing ? `/api/equipment/${editing.id}` : '/api/equipment';
      const method = editing ? 'PUT' : 'POST';
      const body = { ...form, specs: form.specs || null, image_url: form.image_url || null };
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? 'Error al guardar'); return; }
      setModalOpen(false);
      fetchItems();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: Equipment) {
    if (!confirm(`¿Eliminar "${item.name}"?`)) return;
    const res = await fetch(`/api/equipment/${item.id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) { alert(data.error ?? 'Error al eliminar'); return; }
    fetchItems();
  }

  const filters: { key: FilterType; label: string }[] = [
    { key: 'all', label: 'Todos' },
    { key: 'pc', label: '🖥️ PCs' },
    { key: 'console', label: '🎮 Consolas' },
    { key: 'vr', label: '🥽 VR' },
  ];

  return (
    <div>
      {/* Header */}
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem;margin-bottom:1.5rem;">
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
          {filters.map(f => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              style={`padding:0.5rem 1rem;border-radius:0.5rem;font-size:0.875rem;font-weight:500;cursor:pointer;transition:all 0.15s;border:1px solid;${filter === f.key ? 'background:#7c3aed20;color:#a78bfa;border-color:#7c3aed40;' : 'background:transparent;color:#9090a8;border-color:#2a2a3e;'}`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <Button onClick={openCreate}>+ Añadir equipo</Button>
      </div>

      {/* Tabla */}
      {loading ? (
        <div style="text-align:center;padding:3rem;color:#9090a8;">Cargando...</div>
      ) : items.length === 0 ? (
        <div style="text-align:center;padding:3rem;color:#9090a8;">No hay equipos</div>
      ) : (
        <div style="overflow-x:auto;border-radius:0.75rem;border:1px solid #2a2a3e;">
          <table style="width:100%;border-collapse:collapse;">
            <thead>
              <tr style="border-bottom:1px solid #2a2a3e;">
                {['Nombre', 'Tipo', 'Specs', 'Estado', 'Acciones'].map(h => (
                  <th key={h} style="padding:0.875rem 1rem;text-align:left;font-size:0.8rem;font-weight:600;color:#9090a8;white-space:nowrap;">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map((item, i) => {
                let specs: any = {};
                try { specs = item.specs ? JSON.parse(item.specs) : {}; } catch {}
                return (
                  <tr key={item.id} style={`border-bottom:1px solid #2a2a3e;${i % 2 === 0 ? 'background:#ffffff04;' : ''}`}>
                    <td style="padding:0.875rem 1rem;color:#e8e8f0;font-weight:500;">{item.name}</td>
                    <td style="padding:0.875rem 1rem;">
                      <span style={`font-size:0.75rem;font-weight:600;padding:0.2rem 0.6rem;border-radius:999px;${TYPE_COLORS[item.type] || ''}`}>
                        {TYPE_LABELS[item.type] ?? item.type}
                      </span>
                    </td>
                    <td style="padding:0.875rem 1rem;color:#9090a8;font-size:0.8rem;max-width:200px;">
                      {Object.entries(specs).slice(0, 2).map(([k, v]) => `${v}`).join(' · ') || '—'}
                    </td>
                    <td style="padding:0.875rem 1rem;">
                      <span style={`font-size:0.75rem;font-weight:600;padding:0.2rem 0.6rem;border-radius:999px;${STATUS_COLORS[item.status] || ''}`}>
                        {STATUS_LABELS[item.status] ?? item.status}
                      </span>
                    </td>
                    <td style="padding:0.875rem 1rem;">
                      <div style="display:flex;gap:0.5rem;">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(item)}>✏️</Button>
                        <Button variant="danger" size="sm" onClick={() => handleDelete(item)}>🗑️</Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Editar equipo' : 'Nuevo equipo'}>
        {error && (
          <div style="background:#ef444415;border:1px solid #ef444430;border-radius:0.5rem;padding:0.75rem;color:#ef4444;font-size:0.85rem;margin-bottom:1rem;">
            {error}
          </div>
        )}
        <Input
          label="Nombre *"
          value={form.name}
          onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
          placeholder="PC Gamer 1"
        />
        <Select
          label="Tipo *"
          value={form.type}
          onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
          options={[
            { value: 'pc', label: 'PC Gaming' },
            { value: 'console', label: 'Consola' },
            { value: 'vr', label: 'VR' },
          ]}
        />
        <Select
          label="Estado"
          value={form.status}
          onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
          options={[
            { value: 'available', label: 'Disponible' },
            { value: 'occupied', label: 'Ocupado' },
            { value: 'maintenance', label: 'Mantenimiento' },
          ]}
        />
        <Textarea
          label="Specs (JSON)"
          value={form.specs}
          onChange={e => setForm(f => ({ ...f, specs: e.target.value }))}
          placeholder='{"cpu":"i9","gpu":"RTX 4080"}'
        />
        <Input
          label="URL imagen"
          value={form.image_url}
          onChange={e => setForm(f => ({ ...f, image_url: e.target.value }))}
          placeholder="https://..."
          type="url"
        />
        <div style="display:flex;justify-content:flex-end;gap:0.75rem;margin-top:1.5rem;">
          <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancelar</Button>
          <Button onClick={handleSave} loading={saving}>
            {editing ? 'Guardar cambios' : 'Crear equipo'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
