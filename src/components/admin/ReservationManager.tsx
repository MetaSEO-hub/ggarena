import { useState, useEffect, type CSSProperties } from 'react';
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

const STATUS_STYLES: Record<string, CSSProperties> = {
  pending:   { background: '#f59e0b20', color: '#fcd34d',  border: '1px solid #f59e0b40' },
  confirmed: { background: '#22c55e20', color: '#86efac',  border: '1px solid #22c55e40' },
  cancelled: { background: '#ef444420', color: '#fca5a5',  border: '1px solid #ef444440' },
  completed: { background: '#06b6d420', color: '#67e8f9',  border: '1px solid #06b6d440' },
};
const STATUS_LABELS: Record<string, string> = {
  pending: 'Pendiente', confirmed: 'Confirmada', cancelled: 'Cancelada', completed: 'Completada',
};

const cellBase: CSSProperties = { padding: '0.75rem 1rem' };
const thStyle: CSSProperties = { ...cellBase, textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: '#9090a8', whiteSpace: 'nowrap' };
const fieldBase: CSSProperties = { background: '#0a0a0f', border: '1px solid #2a2a3e', borderRadius: '0.5rem', padding: '0.5rem 0.75rem', color: '#e8e8f0', fontSize: '0.875rem', outline: 'none' };
const labelStyle: CSSProperties = { display: 'block', color: '#9090a8', fontSize: '0.75rem', fontWeight: 500, marginBottom: '0.375rem' };
const badgeBase: CSSProperties = { fontSize: '0.75rem', fontWeight: 600, padding: '0.2rem 0.6rem', borderRadius: '999px' };

export default function ReservationManager() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterDate, setFilterDate] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [expanded, setExpanded] = useState<number | null>(null);
  const [updating, setUpdating] = useState<number | null>(null);

  async function fetchRows() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterDate) params.set('date', filterDate);
      if (filterStatus !== 'all') params.set('status', filterStatus);
      const res = await fetch(`/api/reservations?${params}`);
      setRows(await res.json());
    } finally { setLoading(false); }
  }

  useEffect(() => { fetchRows(); }, [filterDate, filterStatus]);

  async function updateStatus(id: number, status: string) {
    setUpdating(id);
    try {
      await fetch(`/api/reservations/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) });
      fetchRows();
    } finally { setUpdating(null); }
  }

  return (
    <div>
      {/* Filtros */}
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.5rem', alignItems: 'flex-end' }}>
        <div>
          <label style={labelStyle}>Fecha</label>
          <input type="date" value={filterDate} onChange={e => setFilterDate(e.target.value)} style={fieldBase} />
        </div>
        <div>
          <label style={labelStyle}>Estado</label>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={fieldBase}>
            <option value="all">Todos</option>
            <option value="pending">Pendiente</option>
            <option value="confirmed">Confirmada</option>
            <option value="cancelled">Cancelada</option>
            <option value="completed">Completada</option>
          </select>
        </div>
        {filterDate && <Button variant="ghost" size="sm" onClick={() => setFilterDate('')}>✕ Quitar fecha</Button>}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#9090a8' }}>Cargando...</div>
      ) : rows.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#9090a8', background: '#1a1a2e', border: '1px solid #2a2a3e', borderRadius: '0.75rem' }}>
          No hay reservas con los filtros seleccionados.
        </div>
      ) : (
        <div style={{ borderRadius: '0.75rem', border: '1px solid #2a2a3e', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#ffffff04', borderBottom: '1px solid #2a2a3e' }}>
                {['#', 'Cliente', 'Equipo', 'Fecha', 'Hora', 'Estado', 'Acciones'].map(h => (
                  <th key={h} style={thStyle}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ reservation: r, equipment: eq }) => (
                <>
                  <tr key={r.id} style={{ borderBottom: '1px solid #2a2a3e', cursor: 'pointer' }} onClick={() => setExpanded(expanded === r.id ? null : r.id)}>
                    <td style={{ ...cellBase, color: '#606078', fontSize: '0.8rem', fontFamily: "'JetBrains Mono',monospace" }}>#{r.id}</td>
                    <td style={{ ...cellBase, color: '#e8e8f0', fontWeight: 500, fontSize: '0.875rem' }}>{r.customer_name}</td>
                    <td style={{ ...cellBase, color: '#9090a8', fontSize: '0.875rem' }}>{eq?.name ?? '—'}</td>
                    <td style={{ ...cellBase, color: '#9090a8', fontSize: '0.875rem', whiteSpace: 'nowrap' }}>{formatDate(r.date)}</td>
                    <td style={{ ...cellBase, color: '#9090a8', fontSize: '0.875rem', whiteSpace: 'nowrap', fontFamily: "'JetBrains Mono',monospace" }}>{r.time_start}–{r.time_end}</td>
                    <td style={cellBase}>
                      <span style={{ ...badgeBase, ...STATUS_STYLES[r.status] }}>
                        {STATUS_LABELS[r.status] ?? r.status}
                      </span>
                    </td>
                    <td style={cellBase} onClick={e => e.stopPropagation()}>
                      <div style={{ display: 'flex', gap: '0.375rem', flexWrap: 'wrap' }}>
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
                    <tr key={`${r.id}-detail`} style={{ background: '#ffffff03' }}>
                      <td colSpan={7} style={{ padding: '1rem 1.5rem' }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', fontSize: '0.875rem' }}>
                          {r.customer_email && <div><span style={{ color: '#9090a8' }}>📧 </span><span style={{ color: '#e8e8f0' }}>{r.customer_email}</span></div>}
                          {r.customer_phone && <div><span style={{ color: '#9090a8' }}>📞 </span><span style={{ color: '#e8e8f0' }}>{r.customer_phone}</span></div>}
                          {r.notes && <div><span style={{ color: '#9090a8' }}>📝 </span><span style={{ color: '#e8e8f0' }}>{r.notes}</span></div>}
                          <div><span style={{ color: '#9090a8' }}>Token: </span><span style={{ color: '#606078', fontFamily: "'JetBrains Mono',monospace", fontSize: '0.75rem' }}>{r.token.slice(0, 12)}...</span></div>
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
