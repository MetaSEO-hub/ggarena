import type { APIRoute } from 'astro';
import { db } from '@/lib/db';
import { teams, tournaments } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export const PUT: APIRoute = async ({ params, request }) => {
  const teamId = Number(params.teamId);
  if (isNaN(teamId)) return new Response(JSON.stringify({ error: 'ID inválido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });

  let body: any;
  try { body = await request.json(); } catch {
    return new Response(JSON.stringify({ error: 'JSON inválido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }

  const updates: Record<string, any> = {};
  if (body.name !== undefined) updates.name = body.name;
  if (body.players !== undefined) updates.players = JSON.stringify(body.players);
  if (body.seed !== undefined) updates.seed = body.seed;

  const [updated] = await db.update(teams).set(updates).where(eq(teams.id, teamId)).returning();
  if (!updated) return new Response(JSON.stringify({ error: 'No encontrado' }), { status: 404, headers: { 'Content-Type': 'application/json' } });

  return new Response(JSON.stringify(updated), { headers: { 'Content-Type': 'application/json' } });
};

export const DELETE: APIRoute = async ({ params }) => {
  const teamId = Number(params.teamId);
  const tournamentId = Number(params.id);
  if (isNaN(teamId)) return new Response(JSON.stringify({ error: 'ID inválido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });

  const [tournament] = await db.select().from(tournaments).where(eq(tournaments.id, tournamentId));
  if (tournament?.status !== 'registration') return new Response(JSON.stringify({ error: 'No se puede eliminar equipos después de generar el bracket' }), { status: 409, headers: { 'Content-Type': 'application/json' } });

  await db.delete(teams).where(eq(teams.id, teamId));
  return new Response(JSON.stringify({ success: true }), { headers: { 'Content-Type': 'application/json' } });
};
