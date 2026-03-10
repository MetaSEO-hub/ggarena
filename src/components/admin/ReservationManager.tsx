import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { formatDate } from '@/lib/utils/format';

interface Reservation {
  id: number;
  customer_name: string;
  customer_email: string | null;
  customer_phone: string | null;
  date: string;
  time_start: string;
  time_end: string;
  status: string;
  notes: string | null;
  token: string;
}

interface Row {
  reservation: Reservation;
  equipment: { id: number; name: string; type: string } | null;
}

const STATUS_COLORS: Record<string, string> = {
  pending: 'background:#f59e0b20;color:#fcd34d;border:1px solid #f59e0b40;',
  confirmed: 'background:#22c55e20;color:#86efac;border:1px solid #22c55e40;',
  cancelled: 'background:#ef444420;color:#fca5a5;border:1px solid #ef444440;',
  completed: 'background:#06b6d420;color:#67e8f9;border:1px solid #06b6d440;',
};
const STATUS_LABELS: Record<string, string> = {
  pending: 'Pendiente', confirmed: 'Confirmada', cancelled: 'Cancelada', completed: 'Completada',
};

export default function ReservationManager() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterDate, setFilterDate] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [expanded, setExpanded] = useState<number | null>(null);
  const [updating, setUpdating] = useState<number | null>(null);

  const today = new Date().toISOString().split('T')[0];

  async function fetchRows() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterDate) params.set('date', filterDate);
      if (filterStatus !== 'all') params.set('status', filterStatus);
      const res = await fetch(`/api/reservations?${params}`);
      const data = await res.json();
      setRows(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchRows(); }, [filterDate, filterStatus]);

  async function updateStatus(id: number, status: string) {
    setUpdating(id);
    try {
      await fetch(`/api/reservations/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      fetchRows();
    } finally {
      setUpdating(null);
    }
  }

  return (
    <div>
      {/* Filtros */}
      <div style="display:flex;gap:1rem;flex-wrap:wrap;margin-bottom:1.5rem;align-items:flex-end;">
        <div>
          <label style="display:block;color:#9090a8;font-size:0.75rem;font-weight:500;margin-bottom:0.375rem;">Fecha</label>
          <input
            type="date"
            value={filterDate}
            onChange={e => setFilterDate(e.target.value)}
            style="background:#0a0a0f;border:1px solid #2a2a3e;border-radius:0.5rem;padding:0.5rem 0.75rem;color:#e8e8f0;font-size:0.875rem;outline:none;"
          />
        </div>
        <div>
          <label style="display:block;color:#9090a8;font-size:0.75rem;font-weight:500;margin-bottom:0.375rem;">Estado</label>
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            style="background:#0a0a0f;border:1px solid #2a2a3e;border-radius:0.5rem;padding:0.5rem 0.75rem;color:#e8e8f0;font-size:0.875rem;outline:none;"
          >
            <option value="all">Todos</option>
            <option value="pending">Pendiente</option>
            <option value="confirmed">Confirmada</option>
            <option value="cancelled">Cancelada</option>
            <option value="completed">Completada</option>
          </select>
        </div>
        {filterDate && (
          <Button variant="ghost" size="sm" onClick={() => setFilterDate('')}>✕ Quitar fecha</Button>
        )}
      </div>

      {/* Tabla */}
      {loading ? (
        <div style="text-align:center;padding:3rem;color:#9090a8;">Cargando...</div>
      ) : rows.length === 0 ? (
        <div style="text-align:center;padding:3rem;color:#9090a8;background:#1a1a2e;border:1px solid #2a2a3e;border-radius:0.75rem;">
          No hay reservas con los filtros seleccionados.
        </div>
      ) : (
        <div style="border-radius:0.75rem;border:1px solid #2a2a3e;overflow:hidden;">
          <table style="width:100%;border-collapse:collapse;">
            <thead>
              <tr style="background:#ffffff04;border-bottom:1px solid #2a2a3e;">
                {['#', 'Cliente', 'Equipo', 'Fecha', 'Hora', 'Estado', 'Acciones'].map(h => (
                  <th key={h} style="padding:0.75rem 1rem;text-align:left;font-size:0.75rem;font-weight:600;color:#9090a8;white-space:nowrap;">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ reservation: r, equipment: eq }) => (
                <>
                  <tr
                    key={r.id}
                    style="border-bottom:1px solid #2a2a3e;cursor:pointer;"
                    onClick={() => setExpanded(expanded === r.id ? null : r.id)}
                  >
                    <td style="padding:0.75rem 1rem;color:#606078;font-size:0.8rem;font-family:'JetBrains Mono',monospace;">#{r.id}</td>
                    <td style="padding:0.75rem 1rem;color:#e8e8f0;font-weight:500;font-size:0.875rem;">{r.customer_name}</td>
                    <td style="padding:0.75rem 1rem;color:#9090a8;font-size:0.875rem;">{eq?.name ?? '—'}</td>
                    <td style="padding:0.75rem 1rem;color:#9090a8;font-size:0.875rem;white-space:nowrap;">{formatDate(r.date)}</td>
                    <td style="padding:0.75rem 1rem;color:#9090a8;font-size:0.875rem;white-space:nowrap;font-family:'JetBrains Mono',monospace;">{r.time_start}–{r.time_end}</td>
                    <td style="padding:0.75rem 1rem;">
                      <span style={`font-size:0.75rem;font-weight:600;padding:0.2rem 0.6rem;border-radius:999px;${STATUS_COLORS[r.status] ?? ''}`}>
                        {STATUS_LABELS[r.status] ?? r.status}
                      </span>
                    </td>
                    <td style="padding:0.75rem 1rem;" onClick={e => e.stopPropagation()}>
                      <div style="display:flex;gap:0.375rem;flex-wrap:wrap;">
                        {r.status === 'pending' && <>
                          <Button size="sm" loading={updating === r.id} onClick={() => updateStatus(r.id, 'confirmed')}>✓ Confirmar</Button>
                          <Button size="sm" variant="danger" loading={updating === r.id} onClick={() => updateStatus(r.id, 'cancelled')}>✕</Button>
                        </>}
                        {r.status === 'confirmed' && <>
                          <Button size="sm" variant="outline" loading={updating === r.id} onClick={() => updateStatus(r.id, 'completed')}>✓ Completar</Button>
                          <Button size="sm" variant="danger" loading={updating === r.id} onClick={() => updateStatus(r.id, 'cancelled')}>✕</Button>
                        </>}
                      </div>
                    </td>
                  </tr>
                  {expanded === r.id && (
                    <tr key={`${r.id}-detail`} style="background:#ffffff03;">
                      <td colSpan={7} style="padding:1rem 1.5rem;">
                        <div style="display:flex;flex-wrap:wrap;gap:2rem;font-size:0.875rem;">
                          {r.customer_email && <div><span style="color:#9090a8;">📧 </span><span style="color:#e8e8f0;">{r.customer_email}</span></div>}
                          {r.customer_phone && <div><span style="color:#9090a8;">📞 </span><span style="color:#e8e8f0;">{r.customer_phone}</span></div>}
                          {r.notes && <div><span style="color:#9090a8;">📝 </span><span style="color:#e8e8f0;">{r.notes}</span></div>}
                          <div><span style="color:#9090a8;">Token: </span><span style="color:#606078;font-family:'JetBrains Mono',monospace;font-size:0.75rem;">{r.token.slice(0, 12)}...</span></div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
