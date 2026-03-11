import type { APIRoute } from 'astro';
import { db } from '@/lib/db';
import { tournaments, teams } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';

export const GET: APIRoute = async ({ url }) => {
  const status = url.searchParams.get('status');
  let rows = await db.select().from(tournaments).orderBy(desc(tournaments.created_at));
  if (status) rows = rows.filter(t => t.status === status);
  return new Response(JSON.stringify(rows), { headers: { 'Content-Type': 'application/json' } });
};

export const POST: APIRoute = async ({ request }) => {
  let body: any;
  try { body = await request.json(); } catch {
    return new Response(JSON.stringify({ error: 'JSON inválido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }

  const { name, game, description, max_teams, team_size, start_date, image_url } = body;
  if (!name?.trim()) return new Response(JSON.stringify({ error: 'Nombre requerido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  if (!game?.trim()) return new Response(JSON.stringify({ error: 'Juego requerido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  if (!max_teams || ![4, 8, 16, 32].includes(Number(max_teams))) return new Response(JSON.stringify({ error: 'max_teams debe ser 4, 8, 16 o 32' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  if (!team_size || ![1, 2, 3, 4, 5].includes(Number(team_size))) return new Response(JSON.stringify({ error: 'team_size inválido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });

  const [created] = await db.insert(tournaments).values({
    name: name.trim(),
    game: game.trim(),
    description: description || null,
    format: 'single_elimination',
    max_teams: Number(max_teams),
    team_size: Number(team_size),
    status: 'registration',
    start_date: start_date || null,
    image_url: image_url || null,
  }).returning();

  return new Response(JSON.stringify(created), { status: 201, headers: { 'Content-Type': 'application/json' } });
};
