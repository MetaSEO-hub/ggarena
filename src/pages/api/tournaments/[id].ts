import type { APIRoute } from 'astro';
import { db } from '@/lib/db';
import { tournaments, teams, matches } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export const GET: APIRoute = async ({ params }) => {
  const id = Number(params.id);
  if (isNaN(id)) return new Response(JSON.stringify({ error: 'ID inválido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });

  const [tournament] = await db.select().from(tournaments).where(eq(tournaments.id, id));
  if (!tournament) return new Response(JSON.stringify({ error: 'No encontrado' }), { status: 404, headers: { 'Content-Type': 'application/json' } });

  const tournamentTeams = await db.select().from(teams).where(eq(teams.tournament_id, id));
  const tournamentMatches = await db.select().from(matches).where(eq(matches.tournament_id, id));

  return new Response(JSON.stringify({ tournament, teams: tournamentTeams, matches: tournamentMatches }), {
    headers: { 'Content-Type': 'application/json' },
  });
};

export const PUT: APIRoute = async ({ params, request }) => {
  const id = Number(params.id);
  if (isNaN(id)) return new Response(JSON.stringify({ error: 'ID inválido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });

  let body: any;
  try { body = await request.json(); } catch {
    return new Response(JSON.stringify({ error: 'JSON inválido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }

  const updates: Record<string, any> = {};
  if (body.name !== undefined) updates.name = body.name;
  if (body.game !== undefined) updates.game = body.game;
  if (body.description !== undefined) updates.description = body.description;
  if (body.max_teams !== undefined) updates.max_teams = Number(body.max_teams);
  if (body.status !== undefined) updates.status = body.status;
  if (body.start_date !== undefined) updates.start_date = body.start_date;
  if (body.image_url !== undefined) updates.image_url = body.image_url;

  const [updated] = await db.update(tournaments).set(updates).where(eq(tournaments.id, id)).returning();
  if (!updated) return new Response(JSON.stringify({ error: 'No encontrado' }), { status: 404, headers: { 'Content-Type': 'application/json' } });

  return new Response(JSON.stringify(updated), { headers: { 'Content-Type': 'application/json' } });
};

export const DELETE: APIRoute = async ({ params }) => {
  const id = Number(params.id);
  if (isNaN(id)) return new Response(JSON.stringify({ error: 'ID inválido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });

  const [tournament] = await db.select().from(tournaments).where(eq(tournaments.id, id));
  if (!tournament) return new Response(JSON.stringify({ error: 'No encontrado' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
  if (tournament.status !== 'registration') return new Response(JSON.stringify({ error: 'Solo se pueden eliminar torneos en inscripción' }), { status: 409, headers: { 'Content-Type': 'application/json' } });

  await db.delete(matches).where(eq(matches.tournament_id, id));
  await db.delete(teams).where(eq(teams.tournament_id, id));
  await db.delete(tournaments).where(eq(tournaments.id, id));

  return new Response(JSON.stringify({ success: true }), { headers: { 'Content-Type': 'application/json' } });
};
