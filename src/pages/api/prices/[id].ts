import type { APIRoute } from 'astro';
import { db } from '@/lib/db';
import { prices } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { EQUIPMENT_TYPES } from '@/lib/constants';

export const PUT: APIRoute = async ({ params, request }) => {
  const id = Number(params.id);
  if (isNaN(id)) return new Response(JSON.stringify({ error: 'ID inválido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });

  let body: any;
  try { body = await request.json(); } catch {
    return new Response(JSON.stringify({ error: 'JSON inválido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }

  const updates: Record<string, any> = {};
  if (body.equipment_type !== undefined) {
    if (!EQUIPMENT_TYPES.includes(body.equipment_type)) return new Response(JSON.stringify({ error: 'Tipo inválido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
    updates.equipment_type = body.equipment_type;
  }
  if (body.duration_minutes !== undefined) updates.duration_minutes = Number(body.duration_minutes);
  if (body.price_cents !== undefined) updates.price_cents = Number(body.price_cents);
  if (body.label !== undefined) updates.label = body.label;
  if (body.active !== undefined) updates.active = body.active;

  const [updated] = await db.update(prices).set(updates).where(eq(prices.id, id)).returning();
  if (!updated) return new Response(JSON.stringify({ error: 'No encontrado' }), { status: 404, headers: { 'Content-Type': 'application/json' } });

  return new Response(JSON.stringify(updated), { headers: { 'Content-Type': 'application/json' } });
};

export const DELETE: APIRoute = async ({ params }) => {
  const id = Number(params.id);
  if (isNaN(id)) return new Response(JSON.stringify({ error: 'ID inválido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });

  await db.delete(prices).where(eq(prices.id, id));
  return new Response(JSON.stringify({ success: true }), { headers: { 'Content-Type': 'application/json' } });
};
