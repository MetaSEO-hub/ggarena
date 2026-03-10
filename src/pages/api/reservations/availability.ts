import type { APIRoute } from 'astro';
import { db } from '@/lib/db';
import { equipment, reservations } from '@/lib/db/schema';
import { eq, and, inArray } from 'drizzle-orm';
import { BUSINESS_HOURS, EQUIPMENT_TYPES } from '@/lib/constants';

function generateSlots(date: string): { start: string; end: string }[] {
  const d = new Date(date);
  const dayOfWeek = d.getDay(); // 0=domingo, 6=sábado
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
  const hours = isWeekend ? BUSINESS_HOURS.weekend : BUSINESS_HOURS.weekday;

  const [openH] = hours.open.split(':').map(Number);
  let closeH = Number(hours.close.split(':')[0]);
  if (closeH === 0 || closeH <= openH) closeH = 24; // medianoche

  const slots = [];
  for (let h = openH; h < closeH; h++) {
    slots.push({
      start: `${String(h).padStart(2, '0')}:00`,
      end: `${String(h + 1).padStart(2, '0')}:00`,
    });
  }
  return slots;
}

export const GET: APIRoute = async ({ url }) => {
  const date = url.searchParams.get('date');
  const type = url.searchParams.get('type');

  if (!date) return new Response(JSON.stringify({ error: 'Parámetro date requerido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  if (!type || !EQUIPMENT_TYPES.includes(type as any)) return new Response(JSON.stringify({ error: 'Tipo inválido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });

  // Obtener equipos del tipo, excluyendo los de maintenance
  const equipmentList = await db.select().from(equipment)
    .where(and(eq(equipment.type, type), inArray(equipment.status, ['available', 'occupied'])));

  // Obtener reservas del día (pending + confirmed)
  const dayReservations = await db.select().from(reservations)
    .where(and(eq(reservations.date, date), inArray(reservations.status, ['pending', 'confirmed'])));

  const slots = generateSlots(date);
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  const currentHour = now.getHours();

  const result = equipmentList.map(eq_item => ({
    id: eq_item.id,
    name: eq_item.name,
    type: eq_item.type,
    slots: slots.map(slot => {
      const isPast = date === todayStr && Number(slot.start.split(':')[0]) <= currentHour;
      const isBooked = dayReservations.some(r =>
        r.equipment_id === eq_item.id &&
        r.time_start < slot.end &&
        r.time_end > slot.start
      );
      return { ...slot, available: !isPast && !isBooked };
    }),
  }));

  return new Response(JSON.stringify({ date, type, equipment: result }), {
    headers: { 'Content-Type': 'application/json' },
  });
};
