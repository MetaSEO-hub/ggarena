import type { APIRoute } from 'astro';
import { db } from '@/lib/db';
import { teams, tournaments } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export const GET: APIRoute = async ({ params }) => {
  const id = Number(params.id);
  const rows = await db.select().from(teams).where(eq(teams.tournament_id, id));
  return new Response(JSON.stringify(rows), { headers: { 'Content-Type': 'application/json' } });
};

export const POST: APIRoute = async ({ params, request }) => {
  const id = Number(params.id);
  if (isNaN(id)) return new Response(JSON.stringify({ error: 'ID inválido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });

  const [tournament] = await db.select().from(tournaments).where(eq(tournaments.id, id));
  if (!tournament) return new Response(JSON.stringify({ error: 'Torneo no encontrado' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
  if (tournament.status !== 'registration') return new Response(JSON.stringify({ error: 'Solo se pueden añadir equipos durante la inscripción' }), { status: 409, headers: { 'Content-Type': 'application/json' } });

  const currentTeams = await db.select().from(teams).where(eq(teams.tournament_id, id));
  if (currentTeams.length >= tournament.max_teams) return new Response(JSON.stringify({ error: 'Torneo lleno' }), { status: 409, headers: { 'Content-Type': 'application/json' } });

  let body: any;
  try { body = await request.json(); } catch {
    return new Response(JSON.stringify({ error: 'JSON inválido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }

  if (!body.name?.trim()) return new Response(JSON.stringify({ error: 'Nombre requerido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });

  const [created] = await db.insert(teams).values({
    tournament_id: id,
    name: body.name.trim(),
    players: body.players ? JSON.stringify(body.players) : null,
    seed: body.seed ?? null,
  }).returning();

  return new Response(JSON.stringify(created), { status: 201, headers: { 'Content-Type': 'application/json' } });
};
