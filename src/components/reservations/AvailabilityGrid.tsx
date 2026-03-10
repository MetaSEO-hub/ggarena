interface Slot {
  start: string;
  end: string;
  available: boolean;
}

interface EquipmentSlots {
  id: number;
  name: string;
  slots: Slot[];
}

interface Props {
  data: EquipmentSlots[];
  selected: { equipment_id: number; time_start: string; time_end: string } | null;
  onSelect: (equipment_id: number, time_start: string, time_end: string) => void;
}

export default function AvailabilityGrid({ data, selected, onSelect }: Props) {
  if (!data.length) return (
    <div style="text-align:center;padding:2rem;color:#9090a8;background:#1a1a2e;border:1px solid #2a2a3e;border-radius:0.75rem;">
      No hay equipos disponibles para este tipo y fecha.
    </div>
  );

  // Obtener todos los slots únicos
  const allSlots = data[0]?.slots.map(s => s.start) ?? [];

  return (
    <div style="overflow-x:auto;">
      <table style="width:100%;border-collapse:collapse;min-width:400px;">
        <thead>
          <tr>
            <th style="padding:0.625rem;text-align:left;color:#9090a8;font-size:0.75rem;font-weight:600;white-space:nowrap;min-width:70px;">Hora</th>
            {data.map(eq => (
              <th key={eq.id} style="padding:0.625rem;text-align:center;color:#e8e8f0;font-size:0.8rem;font-weight:600;white-space:nowrap;">
                {eq.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {allSlots.map(slotStart => (
            <tr key={slotStart} style="border-top:1px solid #2a2a3e10;">
              <td style="padding:0.5rem 0.625rem;color:#9090a8;font-size:0.8rem;font-family:'JetBrains Mono',monospace;white-space:nowrap;">
                {slotStart}
              </td>
              {data.map(eq => {
                const slot = eq.slots.find(s => s.start === slotStart);
                const isSelected = selected?.equipment_id === eq.id && selected?.time_start === slotStart;
                const available = slot?.available ?? false;

                return (
                  <td key={eq.id} style="padding:0.375rem 0.625rem;text-align:center;">
                    <button
                      onClick={() => available && onSelect(eq.id, slotStart, slot?.end ?? '')}
                      disabled={!available}
                      style={`width:100%;min-width:60px;padding:0.375rem 0.25rem;border-radius:0.375rem;font-size:0.75rem;font-weight:600;border:1px solid;cursor:${available ? 'pointer' : 'not-allowed'};transition:all 0.15s;
                        ${isSelected ? 'background:#7c3aed;border-color:#7c3aed;color:#fff;box-shadow:0 0 12px rgba(124,58,237,0.4);' :
                          available ? 'background:#22c55e15;border-color:#22c55e40;color:#86efac;' :
                          'background:#ef444410;border-color:#ef444420;color:#606078;'}`}
                    >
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
