import type { NewMatch } from '@/lib/db/schema';

export function nextPowerOf2(n: number): number {
  let p = 1;
  while (p < n) p *= 2;
  return p;
}

export function calculateRounds(numTeams: number): number {
  return Math.ceil(Math.log2(nextPowerOf2(numTeams)));
}

export function getRoundName(round: number, totalRounds: number): string {
  const diff = totalRounds - round;
  if (diff === 0) return 'Final';
  if (diff === 1) return 'Semifinal';
  if (diff === 2) return 'Cuartos de final';
  return `Ronda ${round}`;
}

export function getNextMatch(
  round: number,
  matchNumber: number,
  totalRounds: number
): { round: number; matchNumber: number; slot: 'team1' | 'team2' } | null {
  if (round >= totalRounds) return null;
  const nextMatchNumber = Math.ceil(matchNumber / 2);
  const slot: 'team1' | 'team2' = matchNumber % 2 === 1 ? 'team1' : 'team2';
  return { round: round + 1, matchNumber: nextMatchNumber, slot };
}

export function generateBracket(
  tournamentId: number,
  teams: { id: number; seed: number | null }[]
): Omit<NewMatch, 'id'>[] {
  const sorted = [...teams].sort((a, b) => (a.seed ?? 999) - (b.seed ?? 999));
  const bracketSize = nextPowerOf2(sorted.length);
  const totalRounds = calculateRounds(bracketSize);

  // Rellenar con byes (null) hasta potencia de 2
  const paddedTeams: (number | null)[] = sorted.map(t => t.id);
  while (paddedTeams.length < bracketSize) paddedTeams.push(null);

  const matches: Omit<NewMatch, 'id'>[] = [];
  const firstRoundMatches = bracketSize / 2;

  // Generar ronda 1
  for (let i = 0; i < firstRoundMatches; i++) {
    const team1Id = paddedTeams[i * 2] ?? null;
    const team2Id = paddedTeams[i * 2 + 1] ?? null;
    matches.push({
      tournament_id: tournamentId,
      round: 1,
      match_number: i + 1,
      team1_id: team1Id,
      team2_id: team2Id,
      score1: null,
      score2: null,
      winner_id: null,
      status: 'pending',
      scheduled_at: null,
    });
  }

  // Generar rondas vacías siguientes
  for (let round = 2; round <= totalRounds; round++) {
    const matchesInRound = bracketSize / Math.pow(2, round);
    for (let i = 0; i < matchesInRound; i++) {
      matches.push({
        tournament_id: tournamentId,
        round,
        match_number: i + 1,
        team1_id: null,
        team2_id: null,
        score1: null,
        score2: null,
        winner_id: null,
        status: 'pending',
        scheduled_at: null,
      });
    }
  }

  return matches;
}
