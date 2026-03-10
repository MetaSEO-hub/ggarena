import type { APIRoute } from 'astro';
import { db } from '@/lib/db';
import { equipment } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { EQUIPMENT_TYPES } from '@/lib/constants';

export const GET: APIRoute = async ({ url }) => {
  const type = url.searchParams.get('type');
  const query = db.select().from(equipment);
  const rows = type && EQUIPMENT_TYPES.includes(type as any)
    ? await db.select().from(equipment).where(eq(equipment.type, type))
    : await query;

  return new Response(JSON.stringify(rows), {
    headers: { 'Content-Type': 'application/json' },
  });
};

export const POST: APIRoute = async ({ request }) => {
  let body: any;
  try { body = await request.json(); } catch {
    return new Response(JSON.stringify({ error: 'JSON inválido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }

  const { name, type, specs, status, image_url } = body;
  if (!name?.trim()) return new Response(JSON.stringify({ error: 'El nombre es requerido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  if (!EQUIPMENT_TYPES.includes(type)) return new Response(JSON.stringify({ error: 'Tipo inválido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });

  const [created] = await db.insert(equipment).values({
    name: name.trim(),
    type,
    specs: specs || null,
    status: status || 'available',
    image_url: image_url || null,
  }).returning();

  return new Response(JSON.stringify(created), { status: 201, headers: { 'Content-Type': 'application/json' } });
};
