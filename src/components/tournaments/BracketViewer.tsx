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
    <div style="text-align:center;padding:2rem;color:#9090a8;">No hay matches generados aún.</div>
  );

  const teamMap = new Map(teams.map(t => [t.id, t.name]));
  const maxRound = Math.max(...matches.map(m => m.round));
  const rounds = Array.from({ length: maxRound }, (_, i) => i + 1);

  return (
    <div style="overflow-x:auto;padding-bottom:1rem;">
      <div style="display:flex;gap:1.5rem;min-width:max-content;align-items:flex-start;">
        {rounds.map(round => {
          const roundMatches = matches.filter(m => m.round === round).sort((a, b) => a.match_number - b.match_number);
          const roundName = getRoundName(round, maxRound);
          const matchesCount = roundMatches.length;
          const totalHeight = matchesCount * 100 + (matchesCount - 1) * 24;

          return (
            <div key={round} style="display:flex;flex-direction:column;gap:0;flex-shrink:0;">
              {/* Round label */}
              <div style="text-align:center;margin-bottom:0.75rem;">
                <span style="font-size:0.75rem;font-weight:600;color:#9090a8;text-transform:uppercase;letter-spacing:0.1em;">{roundName}</span>
              </div>

              {/* Matches */}
              <div style={`display:flex;flex-direction:column;justify-content:space-around;height:${totalHeight}px;gap:0;`}>
                {roundMatches.map(match => {
                  const t1 = match.team1_id ? teamMap.get(match.team1_id) : null;
                  const t2 = match.team2_id ? teamMap.get(match.team2_id) : null;
                  const isClickable = !!onMatchClick && match.team1_id && match.team2_id && match.status !== 'completed';
                  const isCompleted = match.status === 'completed';

                  return (
                    <div
                      key={match.id}
                      onClick={() => isClickable && onMatchClick(match)}
                      style={`width:180px;background:#1a1a2e;border:1px solid ${isCompleted ? '#7c3aed40' : '#2a2a3e'};border-radius:0.5rem;overflow:hidden;${isClickable ? 'cursor:pointer;' : ''}transition:border-color 0.15s;`}
                    >
                      {/* Team 1 */}
                      <div style={`display:flex;align-items:center;justify-content:space-between;padding:0.5rem 0.75rem;border-bottom:1px solid #2a2a3e;${match.winner_id === match.team1_id ? 'background:#7c3aed15;' : ''}`}>
                        <span style={`font-size:0.8rem;font-weight:${match.winner_id === match.team1_id ? '700' : '400'};color:${t1 ? (match.winner_id && match.winner_id !== match.team1_id ? '#606078' : '#e8e8f0') : '#606078'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:120px;`}>
                          {t1 ?? 'TBD'}
                        </span>
                        {match.score1 !== null && (
                          <span style={`font-size:0.875rem;font-weight:700;font-family:'JetBrains Mono',monospace;color:${match.winner_id === match.team1_id ? '#a78bfa' : '#9090a8'};`}>{match.score1}</span>
                        )}
                      </div>
                      {/* Team 2 */}
                      <div style={`display:flex;align-items:center;justify-content:space-between;padding:0.5rem 0.75rem;${match.winner_id === match.team2_id ? 'background:#7c3aed15;' : ''}`}>
                        <span style={`font-size:0.8rem;font-weight:${match.winner_id === match.team2_id ? '700' : '400'};color:${t2 ? (match.winner_id && match.winner_id !== match.team2_id ? '#606078' : '#e8e8f0') : '#606078'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:120px;`}>
                          {t2 ?? 'TBD'}
                        </span>
                        {match.score2 !== null && (
                          <span style={`font-size:0.875rem;font-weight:700;font-family:'JetBrains Mono',monospace;color:${match.winner_id === match.team2_id ? '#a78bfa' : '#9090a8'};`}>{match.score2}</span>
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
