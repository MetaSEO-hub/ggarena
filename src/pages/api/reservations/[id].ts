import type { APIRoute } from 'astro';
import { db } from '@/lib/db';
import { reservations, equipment } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { sendEmail } from '@/lib/email';
import { emailReservationConfirmed, emailReservationCancelled } from '@/lib/email-templates';

export const GET: APIRoute = async ({ params }) => {
  const id = Number(params.id);
  if (isNaN(id)) return new Response(JSON.stringify({ error: 'ID inválido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });

  const [row] = await db.select({ reservation: reservations, equipment })
    .from(reservations)
    .leftJoin(equipment, eq(reservations.equipment_id, equipment.id))
    .where(eq(reservations.id, id));

  if (!row) return new Response(JSON.stringify({ error: 'No encontrado' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
  return new Response(JSON.stringify(row), { headers: { 'Content-Type': 'application/json' } });
};

export const PUT: APIRoute = async ({ params, request }) => {
  const id = Number(params.id);
  if (isNaN(id)) return new Response(JSON.stringify({ error: 'ID inválido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });

  let body: any;
  try { body = await request.json(); } catch {
    return new Response(JSON.stringify({ error: 'JSON inválido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }

  const [existing] = await db.select().from(reservations).where(eq(reservations.id, id));
  if (!existing) return new Response(JSON.stringify({ error: 'No encontrado' }), { status: 404, headers: { 'Content-Type': 'application/json' } });

  const updates: Record<string, any> = {};
  if (body.status !== undefined) updates.status = body.status;
  if (body.notes !== undefined) updates.notes = body.notes;

  const [updated] = await db.update(reservations).set(updates).where(eq(reservations.id, id)).returning();

  // Enviar emails según cambio de estado
  if (body.status && existing.customer_email) {
    const [eq_item] = await db.select().from(equipment).where(eq(equipment.id, existing.equipment_id));
    const emailData = {
      customer_name: existing.customer_name,
      date: existing.date,
      time_start: existing.time_start,
      time_end: existing.time_end,
      equipment_name: eq_item?.name,
      token: existing.token,
    };
    if (body.status === 'confirmed') {
      sendEmail(existing.customer_email, `¡Reserva confirmada! — GG Arena ${existing.date}`, emailReservationConfirmed(emailData)).catch(console.error);
    } else if (body.status === 'cancelled') {
      sendEmail(existing.customer_email, 'Reserva cancelada — GG Arena', emailReservationCancelled(emailData)).catch(console.error);
    }
  }

  return new Response(JSON.stringify(updated), { headers: { 'Content-Type': 'application/json' } });
};

export const DELETE: APIRoute = async ({ params }) => {
  const id = Number(params.id);
  if (isNaN(id)) return new Response(JSON.stringify({ error: 'ID inválido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });

  await db.delete(reservations).where(eq(reservations.id, id));
  return new Response(JSON.stringify({ success: true }), { headers: { 'Content-Type': 'application/json' } });
};
