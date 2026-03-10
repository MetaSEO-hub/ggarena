import type { APIRoute } from 'astro';
import { db } from '@/lib/db';
import { tournaments, teams, matches } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { generateBracket, getNextMatch, calculateRounds, nextPowerOf2 } from '@/lib/utils/brackets';

export const POST: APIRoute = async ({ params }) => {
  const id = Number(params.id);
  if (isNaN(id)) return new Response(JSON.stringify({ error: 'ID inválido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });

  const [tournament] = await db.select().from(tournaments).where(eq(tournaments.id, id));
  if (!tournament) return new Response(JSON.stringify({ error: 'Torneo no encontrado' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
  if (tournament.status !== 'registration') return new Response(JSON.stringify({ error: 'El torneo ya tiene bracket generado' }), { status: 409, headers: { 'Content-Type': 'application/json' } });

  const teamList = await db.select().from(teams).where(eq(teams.tournament_id, id));
  if (teamList.length < 2) return new Response(JSON.stringify({ error: 'Se necesitan al menos 2 equipos' }), { status: 400, headers: { 'Content-Type': 'application/json' } });

  // Asignar seeds si faltan
  const teamsWithSeeds = teamList.map((t, i) => ({ ...t, seed: t.seed ?? i + 1 }));

  // Generar matches
  const matchDefs = generateBracket(id, teamsWithSeeds);
  const createdMatches = await db.insert(matches).values(matchDefs).returning();

  // Auto-resolver byes en ronda 1
  const totalRounds = calculateRounds(nextPowerOf2(teamList.length));
  const round1 = createdMatches.filter(m => m.round === 1);

  for (const match of round1) {
    // Si un equipo es bye (null), el otro avanza automáticamente
    if (match.team1_id === null && match.team2_id !== null) {
      const winner = match.team2_id;
      await db.update(matches).set({ winner_id: winner, status: 'completed' }).where(eq(matches.id, match.id));
      const next = getNextMatch(match.round, match.match_number, totalRounds);
      if (next) {
        const [nextMatch] = createdMatches.filter(m => m.round === next.round && m.match_number === next.matchNumber);
        if (nextMatch) {
          await db.update(matches).set({ [next.slot === 'team1' ? 'team1_id' : 'team2_id']: winner }).where(eq(matches.id, nextMatch.id));
        }
      }
    } else if (match.team2_id === null && match.team1_id !== null) {
      const winner = match.team1_id;
      await db.update(matches).set({ winner_id: winner, status: 'completed' }).where(eq(matches.id, match.id));
      const next = getNextMatch(match.round, match.match_number, totalRounds);
      if (next) {
        const [nextMatch] = createdMatches.filter(m => m.round === next.round && m.match_number === next.matchNumber);
        if (nextMatch) {
          await db.update(matches).set({ [next.slot === 'team1' ? 'team1_id' : 'team2_id']: winner }).where(eq(matches.id, nextMatch.id));
        }
      }
    }
  }

  // Cambiar status a in_progress
  await db.update(tournaments).set({ status: 'in_progress' }).where(eq(tournaments.id, id));

  return new Response(JSON.stringify({ success: true, matches: createdMatches.length }), {
    status: 201,
    headers: { 'Content-Type': 'application/json' },
  });
};
