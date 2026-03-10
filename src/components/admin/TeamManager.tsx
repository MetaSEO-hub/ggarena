import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';

interface Team { id: number; name: string; players: string | null; seed: number | null; }
interface Props {
  tournamentId: number;
  initialTeams: Team[];
  maxTeams: number;
  onUpdate: () => void;
  onGenerateBracket: () => void;
  generating: boolean;
}

export default function TeamManager({ tournamentId, initialTeams, maxTeams, onUpdate, onGenerateBracket, generating }: Props) {
  const [teams, setTeams] = useState<Team[]>(initialTeams);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Team | null>(null);
  const [name, setName] = useState('');
  const [players, setPlayers] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function fetchTeams() {
    const res = await fetch(`/api/tournaments/${tournamentId}/teams`);
    setTeams(await res.json());
    onUpdate();
  }

  function openCreate() {
    setEditing(null); setName(''); setPlayers(''); setError(''); setModalOpen(true);
  }
  function openEdit(t: Team) {
    setEditing(t);
    setName(t.name);
    let pl: string[] = [];
    try { pl = t.players ? JSON.parse(t.players) : []; } catch {}
    setPlayers(pl.join(', '));
    setError('');
    setModalOpen(true);
  }

  async function handleSave() {
    if (!name.trim()) { setError('Nombre requerido'); return; }
    setSaving(true); setError('');
    try {
      const playersArr = players.split(',').map(p => p.trim()).filter(Boolean);
      const url = editing ? `/api/tournaments/${tournamentId}/teams/${editing.id}` : `/api/tournaments/${tournamentId}/teams`;
      const method = editing ? 'PUT' : 'POST';
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: name.trim(), players: playersArr }) });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? 'Error'); return; }
      setModalOpen(false);
      fetchTeams();
    } finally { setSaving(false); }
  }

  async function handleDelete(t: Team) {
    if (!confirm(`¿Eliminar equipo "${t.name}"?`)) return;
    await fetch(`/api/tournaments/${tournamentId}/teams/${t.id}`, { method: 'DELETE' });
    fetchTeams();
  }

  return (
    <div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1rem;flex-wrap:wrap;gap:0.75rem;">
        <p style="color:#9090a8;font-size:0.875rem;margin:0;">{teams.length}/{maxTeams} equipos inscritos</p>
        <div style="display:flex;gap:0.75rem;">
          {teams.length >= 2 && (
            <Button variant="outline" loading={generating} onClick={onGenerateBracket}>
              ⚡ Generar bracket
            </Button>
          )}
          {teams.length < maxTeams && <Button size="sm" onClick={openCreate}>+ Añadir equipo</Button>}
        </div>
      </div>

      {teams.length === 0 ? (
        <div style="text-align:center;padding:2rem;color:#9090a8;background:#1a1a2e;border:1px solid #2a2a3e;border-radius:0.75rem;">
          No hay equipos inscritos. Añade el primero.
        </div>
      ) : (
        <div style="display:flex;flex-direction:column;gap:0.75rem;">
          {teams.map((t, i) => {
            let pl: string[] = [];
            try { pl = t.players ? JSON.parse(t.players) : []; } catch {}
            return (
              <div key={t.id} style="background:#1a1a2e;border:1px solid #2a2a3e;border-radius:0.75rem;padding:1rem 1.25rem;display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap;">
                <div>
                  <div style="display:flex;align-items:center;gap:0.75rem;">
                    <span style="font-size:0.75rem;font-weight:700;color:#606078;font-family:'JetBrains Mono',monospace;">#{t.seed ?? i + 1}</span>
                    <span style="color:#e8e8f0;font-weight:600;">{t.name}</span>
                  </div>
                  {pl.length > 0 && <div style="color:#9090a8;font-size:0.8rem;margin-top:0.25rem;">{pl.join(' · ')}</div>}
                </div>
                <div style="display:flex;gap:0.5rem;">
                  <Button variant="ghost" size="sm" onClick={() => openEdit(t)}>✏️</Button>
                  <Button variant="danger" size="sm" onClick={() => handleDelete(t)}>🗑️</Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Editar equipo' : 'Nuevo equipo'}>
        {error && <div style="background:#ef444415;border:1px solid #ef444430;border-radius:0.5rem;padding:0.75rem;color:#ef4444;font-size:0.85rem;margin-bottom:1rem;">{error}</div>}
        <Input label="Nombre del equipo *" value={name} onChange={e => setName(e.target.value)} placeholder="Phoenix Squad" />
        <Input label="Jugadores (separados por coma)" value={players} onChange={e => setPlayers(e.target.value)} placeholder="Jugador1, Jugador2, Jugador3" />
        <div style="display:flex;justify-content:flex-end;gap:0.75rem;margin-top:1rem;">
          <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancelar</Button>
          <Button onClick={handleSave} loading={saving}>{editing ? 'Guardar' : 'Añadir'}</Button>
        </div>
      </Modal>
    </div>
  );
}
