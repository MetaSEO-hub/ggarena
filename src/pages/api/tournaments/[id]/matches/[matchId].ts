import type { APIRoute } from 'astro';
import { db } from '@/lib/db';
import { matches, tournaments } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { getNextMatch, calculateRounds } from '@/lib/utils/brackets';

export const PUT: APIRoute = async ({ params, request }) => {
  const matchId = Number(params.matchId);
  const tournamentId = Number(params.id);
  if (isNaN(matchId)) return new Response(JSON.stringify({ error: 'ID inválido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });

  let body: any;
  try { body = await request.json(); } catch {
    return new Response(JSON.stringify({ error: 'JSON inválido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }

  const { score1, score2, winner_id } = body;
  if (winner_id === undefined) return new Response(JSON.stringify({ error: 'winner_id requerido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });

  // Actualizar match
  const [updatedMatch] = await db.update(matches)
    .set({ score1: score1 ?? null, score2: score2 ?? null, winner_id, status: 'completed' })
    .where(eq(matches.id, matchId))
    .returning();

  if (!updatedMatch) return new Response(JSON.stringify({ error: 'Match no encontrado' }), { status: 404, headers: { 'Content-Type': 'application/json' } });

  // Obtener todos los matches del torneo para calcular rondas
  const allMatches = await db.select().from(matches).where(eq(matches.tournament_id, tournamentId));
  const maxRound = Math.max(...allMatches.map(m => m.round));

  // Avanzar ganador al siguiente match
  const next = getNextMatch(updatedMatch.round, updatedMatch.match_number, maxRound);
  if (next) {
    const nextMatch = allMatches.find(m => m.round === next.round && m.match_number === next.matchNumber);
    if (nextMatch) {
      await db.update(matches)
        .set({ [next.slot === 'team1' ? 'team1_id' : 'team2_id']: winner_id })
        .where(eq(matches.id, nextMatch.id));
    }
  }

  // Si era la final, completar torneo
  if (updatedMatch.round === maxRound) {
    await db.update(tournaments).set({ status: 'completed' }).where(eq(tournaments.id, tournamentId));
  }

  return new Response(JSON.stringify(updatedMatch), { headers: { 'Content-Type': 'application/json' } });
};
