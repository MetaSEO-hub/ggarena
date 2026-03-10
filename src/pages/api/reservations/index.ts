import type { APIRoute } from 'astro';
import { db } from '@/lib/db';
import { reservations, equipment } from '@/lib/db/schema';
import { eq, and, inArray, desc } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import { sendEmail } from '@/lib/email';
import { emailReservationPending } from '@/lib/email-templates';

export const GET: APIRoute = async ({ url }) => {
  const date = url.searchParams.get('date');
  const status = url.searchParams.get('status');

  let rows = await db.select({
    reservation: reservations,
    equipment: equipment,
  }).from(reservations)
    .leftJoin(equipment, eq(reservations.equipment_id, equipment.id))
    .orderBy(desc(reservations.created_at));

  if (date) rows = rows.filter(r => r.reservation.date === date);
  if (status && status !== 'all') rows = rows.filter(r => r.reservation.status === status);

  return new Response(JSON.stringify(rows), { headers: { 'Content-Type': 'application/json' } });
};

export const POST: APIRoute = async ({ request }) => {
  let body: any;
  try { body = await request.json(); } catch {
    return new Response(JSON.stringify({ error: 'JSON inválido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }

  const { equipment_id, customer_name, customer_email, customer_phone, date, time_start, time_end, notes } = body;

  // Validaciones básicas
  if (!customer_name?.trim()) return new Response(JSON.stringify({ error: 'El nombre es requerido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  if (!customer_email && !customer_phone) return new Response(JSON.stringify({ error: 'Email o teléfono requerido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  if (!date || !time_start || !time_end) return new Response(JSON.stringify({ error: 'Fecha y horario requeridos' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  if (!equipment_id) return new Response(JSON.stringify({ error: 'Equipo requerido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });

  // Fecha no puede ser pasada
  const today = new Date().toISOString().split('T')[0];
  if (date < today) return new Response(JSON.stringify({ error: 'No puedes reservar en fechas pasadas' }), { status: 400, headers: { 'Content-Type': 'application/json' } });

  // Equipo existe y no está en maintenance
  const [eq_item] = await db.select().from(equipment).where(eq(equipment.id, Number(equipment_id)));
  if (!eq_item) return new Response(JSON.stringify({ error: 'Equipo no encontrado' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
  if (eq_item.status === 'maintenance') return new Response(JSON.stringify({ error: 'Este equipo está en mantenimiento' }), { status: 409, headers: { 'Content-Type': 'application/json' } });

  // Verificar disponibilidad (no doble reserva)
  const conflicts = await db.select().from(reservations).where(
    and(
      eq(reservations.equipment_id, Number(equipment_id)),
      eq(reservations.date, date),
      inArray(reservations.status, ['pending', 'confirmed'])
    )
  );
  const hasConflict = conflicts.some(r => r.time_start < time_end && r.time_end > time_start);
  if (hasConflict) return new Response(JSON.stringify({ error: 'Ese horario ya está reservado' }), { status: 409, headers: { 'Content-Type': 'application/json' } });

  const token = uuidv4();
  const [created] = await db.insert(reservations).values({
    equipment_id: Number(equipment_id),
    customer_name: customer_name.trim(),
    customer_email: customer_email || null,
    customer_phone: customer_phone || null,
    date,
    time_start,
    time_end,
    status: 'pending',
    token,
    notes: notes || null,
  }).returning();

  // Enviar email si hay dirección
  if (customer_email) {
    const html = emailReservationPending({
      customer_name: customer_name.trim(),
      date,
      time_start,
      time_end,
      equipment_name: eq_item.name,
      token,
    });
    sendEmail(customer_email, `Confirma tu reserva en GG Arena — ${date} a las ${time_start}`, html).catch(console.error);
  }

  return new Response(JSON.stringify({ ...created, has_email: !!customer_email }), {
    status: 201,
    headers: { 'Content-Type': 'application/json' },
  });
};
