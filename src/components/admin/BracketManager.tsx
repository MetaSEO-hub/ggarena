import { useState } from 'react';
import BracketViewer from '@/components/tournaments/BracketViewer';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

interface Team { id: number; name: string; }
interface Match {
  id: number; round: number; match_number: number;
  team1_id: number | null; team2_id: number | null;
  score1: number | null; score2: number | null;
  winner_id: number | null; status: string;
}
interface Props {
  tournamentId: number;
  initialMatches: Match[];
  teams: Team[];
}

export default function BracketManager({ tournamentId, initialMatches, teams }: Props) {
  const [matches, setMatches] = useState<Match[]>(initialMatches);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [score1, setScore1] = useState('');
  const [score2, setScore2] = useState('');
  const [winnerId, setWinnerId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [completed, setCompleted] = useState(false);

  const teamMap = new Map(teams.map(t => [t.id, t.name]));

  function openMatch(match: Match) {
    setSelectedMatch(match);
    setScore1(match.score1 !== null ? String(match.score1) : '');
    setScore2(match.score2 !== null ? String(match.score2) : '');
    setWinnerId(match.winner_id);
    setError('');
  }

  async function fetchMatches() {
    const res = await fetch(`/api/tournaments/${tournamentId}`);
    if (!res.ok) return;
    const data = await res.json();
    setMatches(data.matches ?? []);
    if (data.tournament?.status === 'completed') setCompleted(true);
  }

  async function handleSave() {
    if (!selectedMatch) return;
    if (!winnerId) { setError('Selecciona un ganador'); return; }
    setSaving(true);
    setError('');
    try {
      const res = await fetch(`/api/tournaments/${tournamentId}/matches/${selectedMatch.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          score1: score1 !== '' ? Number(score1) : null,
          score2: score2 !== '' ? Number(score2) : null,
          winner_id: winnerId,
        }),
      });
      if (!res.ok) { const d = await res.json(); setError(d.error ?? 'Error'); return; }
      setSelectedMatch(null);
      await fetchMatches();
    } finally { setSaving(false); }
  }

  const pendingMatches = matches.filter(m => m.status === 'pending' && m.team1_id && m.team2_id);

  return (
    <div>
      {completed && (
        <div style={{ background: '#22c55e15', border: '1px solid #22c55e30', borderRadius: '0.75rem', padding: '1rem', marginBottom: '1.5rem', textAlign: 'center', color: '#86efac', fontWeight: 600 }}>
          🏆 ¡Torneo finalizado! Recarga la página para ver el resultado oficial.
        </div>
      )}

      {!completed && pendingMatches.length > 0 && (
        <div style={{ background: '#f59e0b15', border: '1px solid #f59e0b30', borderRadius: '0.75rem', padding: '0.875rem 1rem', marginBottom: '1.5rem', fontSize: '0.875rem', color: '#fcd34d' }}>
          ⏳ {pendingMatches.length} match{pendingMatches.length > 1 ? 'es' : ''} pendiente{pendingMatches.length > 1 ? 's' : ''}. Haz click en un match para registrar resultado.
        </div>
      )}

      {!completed && pendingMatches.length === 0 && matches.length > 0 && (
        <div style={{ background: '#06b6d415', border: '1px solid #06b6d430', borderRadius: '0.75rem', padding: '0.875rem 1rem', marginBottom: '1.5rem', fontSize: '0.875rem', color: '#67e8f9' }}>
          ✅ Todos los matches completados.
        </div>
      )}

      <BracketViewer matches={matches} teams={teams} onMatchClick={openMatch} />

      <Modal open={!!selectedMatch} onClose={() => setSelectedMatch(null)} title="Registrar resultado">
        {selectedMatch && (
          <div>
            {error && <div style={{ background: '#ef444415', border: '1px solid #ef444430', borderRadius: '0.5rem', padding: '0.75rem', color: '#ef4444', fontSize: '0.85rem', marginBottom: '1rem' }}>{error}</div>}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: '0.75rem', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ color: '#e8e8f0', fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.5rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {selectedMatch.team1_id ? teamMap.get(selectedMatch.team1_id) : 'TBD'}
                </div>
                <input type="number" min="0" value={score1} onChange={e => setScore1(e.target.value)}
                  style={{ width: 60, background: '#0a0a0f', border: '1px solid #2a2a3e', borderRadius: '0.5rem', padding: '0.5rem', color: '#e8e8f0', fontSize: '1.25rem', fontWeight: 700, textAlign: 'center', outline: 'none' }} />
              </div>
              <div style={{ color: '#606078', fontWeight: 700 }}>vs</div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ color: '#e8e8f0', fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.5rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {selectedMatch.team2_id ? teamMap.get(selectedMatch.team2_id) : 'TBD'}
                </div>
                <input type="number" min="0" value={score2} onChange={e => setScore2(e.target.value)}
                  style={{ width: 60, background: '#0a0a0f', border: '1px solid #2a2a3e', borderRadius: '0.5rem', padding: '0.5rem', color: '#e8e8f0', fontSize: '1.25rem', fontWeight: 700, textAlign: 'center', outline: 'none' }} />
              </div>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', color: '#9090a8', fontSize: '0.8rem', fontWeight: 500, marginBottom: '0.5rem' }}>Ganador *</label>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                {[selectedMatch.team1_id, selectedMatch.team2_id].map(tid => tid && (
                  <button key={tid} onClick={() => setWinnerId(tid)}
                    style={{
                      flex: 1, padding: '0.625rem', borderRadius: '0.5rem', fontSize: '0.875rem', fontWeight: 600,
                      cursor: 'pointer', border: '1px solid', transition: 'all 0.15s',
                      background: winnerId === tid ? '#7c3aed' : 'transparent',
                      borderColor: winnerId === tid ? '#7c3aed' : '#2a2a3e',
                      color: winnerId === tid ? '#fff' : '#9090a8',
                    }}>
                    🏆 {teamMap.get(tid)}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <Button variant="ghost" onClick={() => setSelectedMatch(null)}>Cancelar</Button>
              <Button onClick={handleSave} loading={saving}>Guardar resultado</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
