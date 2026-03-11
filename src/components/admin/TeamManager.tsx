import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

interface Team { id: number; name: string; players: string | null; seed: number | null; }
interface Props {
  tournamentId: number;
  initialTeams: Team[];
  maxTeams: number;
  teamSize: number;
}

function emptyPlayers(n: number): string[] {
  return Array.from({ length: n }, () => '');
}

function parsePlayers(raw: string | null): string[] {
  try { return raw ? JSON.parse(raw) : []; } catch { return []; }
}

export default function TeamManager({ tournamentId, initialTeams, maxTeams, teamSize }: Props) {
  const [teams, setTeams] = useState<Team[]>(initialTeams);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Team | null>(null);
  const [teamName, setTeamName] = useState('');
  const [players, setPlayers] = useState<string[]>(emptyPlayers(teamSize));
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [genError, setGenError] = useState('');

  async function fetchTeams() {
    const res = await fetch(`/api/tournaments/${tournamentId}/teams`);
    setTeams(await res.json());
  }

  function openCreate() {
    setEditing(null);
    setTeamName('');
    setPlayers(emptyPlayers(teamSize));
    setError('');
    setModalOpen(true);
  }

  function openEdit(t: Team) {
    setEditing(t);
    setTeamName(t.name);
    const pl = parsePlayers(t.players);
    // pad or trim to match teamSize
    const filled = Array.from({ length: teamSize }, (_, i) => pl[i] ?? '');
    setPlayers(filled);
    setError('');
    setModalOpen(true);
  }

  function setPlayer(index: number, value: string) {
    setPlayers(prev => prev.map((p, i) => i === index ? value : p));
  }

  async function handleSave() {
    if (!teamName.trim()) { setError('Nombre del equipo requerido'); return; }
    const filledPlayers = players.map(p => p.trim()).filter(Boolean);
    setSaving(true); setError('');
    try {
      const url = editing
        ? `/api/tournaments/${tournamentId}/teams/${editing.id}`
        : `/api/tournaments/${tournamentId}/teams`;
      const method = editing ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: teamName.trim(), players: filledPlayers }),
      });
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

  async function handleGenerateBracket() {
    if (!confirm('¿Generar bracket? El torneo pasará a "En curso" y no se podrán añadir más equipos.')) return;
    setGenerating(true); setGenError('');
    try {
      const res = await fetch(`/api/tournaments/${tournamentId}/bracket`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) { setGenError(data.error ?? 'Error al generar bracket'); return; }
      window.location.reload();
    } finally { setGenerating(false); }
  }

  const sizeLabel = teamSize === 1 ? 'individual' : `${teamSize} miembros`;

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <p style={{ color: '#9090a8', fontSize: '0.875rem', margin: 0 }}>
          {teams.length}/{maxTeams} equipos · {sizeLabel} por equipo
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          {teams.length >= 2 && (
            <Button variant="outline" loading={generating} onClick={handleGenerateBracket}>
              ⚡ Generar bracket
            </Button>
          )}
          {teams.length < maxTeams && (
            <Button size="sm" onClick={openCreate}>+ Añadir equipo</Button>
          )}
        </div>
      </div>

      {genError && (
        <div style={{ background: '#ef444415', border: '1px solid #ef444430', borderRadius: '0.5rem', padding: '0.75rem', color: '#ef4444', fontSize: '0.85rem', marginBottom: '1rem' }}>
          {genError}
        </div>
      )}

      {teams.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2rem', color: '#9090a8', background: '#0a0a0f', border: '1px solid #2a2a3e', borderRadius: '0.75rem' }}>
          No hay equipos inscritos. Añade el primero.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {teams.map((t, i) => {
            const pl = parsePlayers(t.players);
            return (
              <div key={t.id} style={{ background: '#0a0a0f', border: '1px solid #2a2a3e', borderRadius: '0.75rem', padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: pl.length > 0 ? '0.5rem' : 0 }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#606078', fontFamily: "'JetBrains Mono',monospace", flexShrink: 0 }}>#{t.seed ?? i + 1}</span>
                    <span style={{ color: '#e8e8f0', fontWeight: 700, fontSize: '0.95rem' }}>{t.name}</span>
                  </div>
                  {pl.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem' }}>
                      {pl.map((p, pi) => (
                        <span key={pi} style={{ fontSize: '0.78rem', color: '#a78bfa', background: '#7c3aed15', border: '1px solid #7c3aed30', borderRadius: '0.375rem', padding: '0.125rem 0.5rem' }}>
                          {p}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                  <Button variant="ghost" size="sm" onClick={() => openEdit(t)}>✏️</Button>
                  <Button variant="danger" size="sm" onClick={() => handleDelete(t)}>🗑️</Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Editar equipo' : 'Añadir equipo'}>
        {error && (
          <div style={{ background: '#ef444415', border: '1px solid #ef444430', borderRadius: '0.5rem', padding: '0.75rem', color: '#ef4444', fontSize: '0.85rem', marginBottom: '1rem' }}>
            {error}
          </div>
        )}

        {/* Nombre del equipo */}
        <div style={{ marginBottom: '1.25rem' }}>
          <label style={{ display: 'block', color: '#9090a8', fontSize: '0.8rem', fontWeight: 500, marginBottom: '0.375rem' }}>
            Nombre del equipo *
          </label>
          <input
            type="text"
            value={teamName}
            onChange={e => setTeamName(e.target.value)}
            placeholder={teamSize === 1 ? 'Nombre del jugador' : 'Nombre del equipo'}
            style={{ width: '100%', background: '#0a0a0f', border: '1px solid #2a2a3e', borderRadius: '0.5rem', padding: '0.625rem 0.75rem', color: '#e8e8f0', fontSize: '0.875rem', boxSizing: 'border-box', outline: 'none', fontFamily: 'inherit' }}
          />
        </div>

        {/* Jugadores */}
        <div style={{ marginBottom: '1.25rem' }}>
          <label style={{ display: 'block', color: '#9090a8', fontSize: '0.8rem', fontWeight: 500, marginBottom: '0.75rem' }}>
            {teamSize === 1 ? 'Usuario / nickname' : `Jugadores (${teamSize} miembros)`}
          </label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {players.map((p, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                <span style={{ fontSize: '0.75rem', color: '#606078', fontFamily: "'JetBrains Mono',monospace", minWidth: '1.5rem', textAlign: 'right' }}>
                  {teamSize === 1 ? '' : `${i + 1}.`}
                </span>
                <input
                  type="text"
                  value={p}
                  onChange={e => setPlayer(i, e.target.value)}
                  placeholder={teamSize === 1 ? 'nickname / usuario' : `Jugador ${i + 1}`}
                  style={{ flex: 1, background: '#0a0a0f', border: '1px solid #2a2a3e', borderRadius: '0.5rem', padding: '0.5rem 0.75rem', color: '#e8e8f0', fontSize: '0.875rem', outline: 'none', fontFamily: 'inherit' }}
                />
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
          <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancelar</Button>
          <Button onClick={handleSave} loading={saving}>{editing ? 'Guardar' : 'Añadir'}</Button>
        </div>
      </Modal>
    </div>
  );
}
