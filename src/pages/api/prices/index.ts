import type { APIRoute } from 'astro';
import { db } from '@/lib/db';
import { prices } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { EQUIPMENT_TYPES } from '@/lib/constants';

export const GET: APIRoute = async ({ url }) => {
  const type = url.searchParams.get('type');
  const activeOnly = url.searchParams.get('active') === 'true';

  let rows = await db.select().from(prices);
  if (type && EQUIPMENT_TYPES.includes(type as any)) rows = rows.filter(p => p.equipment_type === type);
  if (activeOnly) rows = rows.filter(p => p.active);
  rows.sort((a, b) => a.duration_minutes - b.duration_minutes);

  return new Response(JSON.stringify(rows), { headers: { 'Content-Type': 'application/json' } });
};

export const POST: APIRoute = async ({ request }) => {
  let body: any;
  try { body = await request.json(); } catch {
    return new Response(JSON.stringify({ error: 'JSON inválido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }

  const { equipment_type, duration_minutes, price_cents, label, active } = body;
  if (!EQUIPMENT_TYPES.includes(equipment_type)) return new Response(JSON.stringify({ error: 'Tipo inválido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  if (!duration_minutes || duration_minutes <= 0) return new Response(JSON.stringify({ error: 'Duración inválida' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  if (!price_cents || price_cents <= 0) return new Response(JSON.stringify({ error: 'Precio inválido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });

  const [created] = await db.insert(prices).values({
    equipment_type,
    duration_minutes: Number(duration_minutes),
    price_cents: Number(price_cents),
    label: label || null,
    active: active !== false,
  }).returning();

  return new Response(JSON.stringify(created), { status: 201, headers: { 'Content-Type': 'application/json' } });
};
