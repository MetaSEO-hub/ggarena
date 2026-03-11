import type { CSSProperties } from 'react';

interface Slot { start: string; end: string; available: boolean; }
interface EquipmentSlots { id: number; name: string; slots: Slot[]; }
interface Props {
  data: EquipmentSlots[];
  selected: { equipment_id: number; time_start: string; time_end: string } | null;
  onSelect: (equipment_id: number, time_start: string, time_end: string) => void;
}

export default function AvailabilityGrid({ data, selected, onSelect }: Props) {
  if (!data.length) return (
    <div style={{ textAlign: 'center', padding: '2rem', color: '#9090a8', background: '#1a1a2e', border: '1px solid #2a2a3e', borderRadius: '0.75rem' }}>
      No hay equipos disponibles para este tipo y fecha.
    </div>
  );

  const allSlots = data[0]?.slots.map(s => s.start) ?? [];

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 400 }}>
        <thead>
          <tr>
            <th style={{ padding: '0.625rem', textAlign: 'left', color: '#9090a8', fontSize: '0.75rem', fontWeight: 600, whiteSpace: 'nowrap', minWidth: 70 }}>Hora</th>
            {data.map(eq => (
              <th key={eq.id} style={{ padding: '0.625rem', textAlign: 'center', color: '#e8e8f0', fontSize: '0.8rem', fontWeight: 600, whiteSpace: 'nowrap' }}>
                {eq.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {allSlots.map(slotStart => (
            <tr key={slotStart} style={{ borderTop: '1px solid #2a2a3e10' }}>
              <td style={{ padding: '0.5rem 0.625rem', color: '#9090a8', fontSize: '0.8rem', fontFamily: "'JetBrains Mono',monospace", whiteSpace: 'nowrap' }}>
                {slotStart}
              </td>
              {data.map(eq => {
                const slot = eq.slots.find(s => s.start === slotStart);
                const isSelected = selected?.equipment_id === eq.id && selected?.time_start === slotStart;
                const available = slot?.available ?? false;

                const btnStyle: CSSProperties = isSelected
                  ? { width: '100%', minWidth: 60, padding: '0.375rem 0.25rem', borderRadius: '0.375rem', fontSize: '0.75rem', fontWeight: 600, border: '1px solid #7c3aed', cursor: 'pointer', transition: 'all 0.15s', background: '#7c3aed', color: '#fff', boxShadow: '0 0 12px rgba(124,58,237,0.4)' }
                  : available
                  ? { width: '100%', minWidth: 60, padding: '0.375rem 0.25rem', borderRadius: '0.375rem', fontSize: '0.75rem', fontWeight: 600, border: '1px solid #22c55e40', cursor: 'pointer', transition: 'all 0.15s', background: '#22c55e15', color: '#86efac' }
                  : { width: '100%', minWidth: 60, padding: '0.375rem 0.25rem', borderRadius: '0.375rem', fontSize: '0.75rem', fontWeight: 600, border: '1px solid #ef444420', cursor: 'not-allowed', transition: 'all 0.15s', background: '#ef444410', color: '#606078' };

                return (
                  <td key={eq.id} style={{ padding: '0.375rem 0.625rem', textAlign: 'center' }}>
                    <button onClick={() => available && onSelect(eq.id, slotStart, slot?.end ?? '')} disabled={!available} style={btnStyle}>
                      {isSelected ? '✓' : available ? 'Libre' : 'Ocup.'}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
