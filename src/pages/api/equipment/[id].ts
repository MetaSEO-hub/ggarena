import type { APIRoute } from 'astro';
import { db } from '@/lib/db';
import { equipment, reservations } from '@/lib/db/schema';
import { eq, and, inArray } from 'drizzle-orm';
import { EQUIPMENT_TYPES } from '@/lib/constants';

export const GET: APIRoute = async ({ params }) => {
  const id = Number(params.id);
  if (isNaN(id)) return new Response(JSON.stringify({ error: 'ID inválido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });

  const [item] = await db.select().from(equipment).where(eq(equipment.id, id));
  if (!item) return new Response(JSON.stringify({ error: 'No encontrado' }), { status: 404, headers: { 'Content-Type': 'application/json' } });

  return new Response(JSON.stringify(item), { headers: { 'Content-Type': 'application/json' } });
};

export const PUT: APIRoute = async ({ params, request }) => {
  const id = Number(params.id);
  if (isNaN(id)) return new Response(JSON.stringify({ error: 'ID inválido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });

  let body: any;
  try { body = await request.json(); } catch {
    return new Response(JSON.stringify({ error: 'JSON inválido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }

  const { name, type, specs, status, image_url } = body;
  if (name !== undefined && !name?.trim()) return new Response(JSON.stringify({ error: 'El nombre no puede estar vacío' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  if (type !== undefined && !EQUIPMENT_TYPES.includes(type)) return new Response(JSON.stringify({ error: 'Tipo inválido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });

  const updates: Record<string, any> = {};
  if (name !== undefined) updates.name = name.trim();
  if (type !== undefined) updates.type = type;
  if (specs !== undefined) updates.specs = specs;
  if (status !== undefined) updates.status = status;
  if (image_url !== undefined) updates.image_url = image_url;

  const [updated] = await db.update(equipment).set(updates).where(eq(equipment.id, id)).returning();
  if (!updated) return new Response(JSON.stringify({ error: 'No encontrado' }), { status: 404, headers: { 'Content-Type': 'application/json' } });

  return new Response(JSON.stringify(updated), { headers: { 'Content-Type': 'application/json' } });
};

export const DELETE: APIRoute = async ({ params }) => {
  const id = Number(params.id);
  if (isNaN(id)) return new Response(JSON.stringify({ error: 'ID inválido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });

  // Verificar reservas activas
  const activeReservations = await db.select().from(reservations)
    .where(and(eq(reservations.equipment_id, id), inArray(reservations.status, ['pending', 'confirmed'])));

  if (activeReservations.length > 0) {
    return new Response(JSON.stringify({ error: 'No se puede eliminar: tiene reservas activas' }), { status: 409, headers: { 'Content-Type': 'application/json' } });
  }

  await db.delete(equipment).where(eq(equipment.id, id));
  return new Response(JSON.stringify({ success: true }), { headers: { 'Content-Type': 'application/json' } });
};
