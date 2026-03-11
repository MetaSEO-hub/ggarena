import { getRoundName } from '@/lib/utils/brackets';

interface Team { id: number; name: string; }
interface Match {
  id: number; round: number; match_number: number;
  team1_id: number | null; team2_id: number | null;
  score1: number | null; score2: number | null;
  winner_id: number | null; status: string;
}

interface Props {
  matches: Match[];
  teams: Team[];
  onMatchClick?: (match: Match) => void;
}

export default function BracketViewer({ matches, teams, onMatchClick }: Props) {
  if (!matches.length) return (
    <div style={{ textAlign: 'center', padding: '2rem', color: '#9090a8' }}>No hay matches generados aún.</div>
  );

  const teamMap = new Map(teams.map(t => [t.id, t.name]));
  const maxRound = Math.max(...matches.map(m => m.round));
  const rounds = Array.from({ length: maxRound }, (_, i) => i + 1);

  return (
    <div style={{ overflowX: 'auto', paddingBottom: '1rem' }}>
      <div style={{ display: 'flex', gap: '1.5rem', minWidth: 'max-content', alignItems: 'flex-start' }}>
        {rounds.map(round => {
          const roundMatches = matches.filter(m => m.round === round).sort((a, b) => a.match_number - b.match_number);
          const roundName = getRoundName(round, maxRound);
          const matchesCount = roundMatches.length;
          const totalHeight = matchesCount * 100 + (matchesCount - 1) * 24;

          return (
            <div key={round} style={{ display: 'flex', flexDirection: 'column', gap: 0, flexShrink: 0 }}>
              <div style={{ textAlign: 'center', marginBottom: '0.75rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#9090a8', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{roundName}</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-around', height: totalHeight, gap: 0 }}>
                {roundMatches.map(match => {
                  const t1 = match.team1_id ? teamMap.get(match.team1_id) : null;
                  const t2 = match.team2_id ? teamMap.get(match.team2_id) : null;
                  const isClickable = !!onMatchClick && match.team1_id && match.team2_id && match.status !== 'completed';
                  const isCompleted = match.status === 'completed';

                  return (
                    <div
                      key={match.id}
                      onClick={() => isClickable && onMatchClick!(match)}
                      style={{
                        width: 180,
                        background: '#1a1a2e',
                        border: `1px solid ${isCompleted ? '#7c3aed40' : '#2a2a3e'}`,
                        borderRadius: '0.5rem',
                        overflow: 'hidden',
                        cursor: isClickable ? 'pointer' : 'default',
                        transition: 'border-color 0.15s',
                      }}
                    >
                      {/* Team 1 */}
                      <div style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        padding: '0.5rem 0.75rem', borderBottom: '1px solid #2a2a3e',
                        background: match.winner_id === match.team1_id ? '#7c3aed15' : 'transparent',
                      }}>
                        <span style={{
                          fontSize: '0.8rem',
                          fontWeight: match.winner_id === match.team1_id ? 700 : 400,
                          color: t1 ? (match.winner_id && match.winner_id !== match.team1_id ? '#606078' : '#e8e8f0') : '#606078',
                          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 120,
                        }}>
                          {t1 ?? 'TBD'}
                        </span>
                        {match.score1 !== null && (
                          <span style={{
                            fontSize: '0.875rem', fontWeight: 700, fontFamily: "'JetBrains Mono',monospace",
                            color: match.winner_id === match.team1_id ? '#a78bfa' : '#9090a8',
                          }}>{match.score1}</span>
                        )}
                      </div>
                      {/* Team 2 */}
                      <div style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        padding: '0.5rem 0.75rem',
                        background: match.winner_id === match.team2_id ? '#7c3aed15' : 'transparent',
                      }}>
                        <span style={{
                          fontSize: '0.8rem',
                          fontWeight: match.winner_id === match.team2_id ? 700 : 400,
                          color: t2 ? (match.winner_id && match.winner_id !== match.team2_id ? '#606078' : '#e8e8f0') : '#606078',
                          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 120,
                        }}>
                          {t2 ?? 'TBD'}
                        </span>
                        {match.score2 !== null && (
                          <span style={{
                            fontSize: '0.875rem', fontWeight: 700, fontFamily: "'JetBrains Mono',monospace",
                            color: match.winner_id === match.team2_id ? '#a78bfa' : '#9090a8',
                          }}>{match.score2}</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
