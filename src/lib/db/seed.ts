import { drizzle } from 'drizzle-orm/libsql';
import { createClient } from '@libsql/client';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import * as schema from './schema';

const client = createClient({
  url: process.env.TURSO_DATABASE_URL ?? 'file:./data/local.db',
  authToken: process.env.TURSO_AUTH_TOKEN,
});

const db = drizzle(client, { schema });

async function seed() {
  console.log('🌱 Iniciando seed...\n');

  // Limpiar en orden inverso de FKs
  await db.delete(schema.redeemed_rewards);
  await db.delete(schema.rewards);
  await db.delete(schema.point_transactions);
  await db.delete(schema.matches);
  await db.delete(schema.teams);
  await db.delete(schema.tournaments);
  await db.delete(schema.reservations);
  await db.delete(schema.sessions);
  await db.delete(schema.prices);
  await db.delete(schema.equipment);
  await db.delete(schema.users);
  console.log('✓ Datos anteriores eliminados');

  // --- USERS ---
  const passwordHash = await bcrypt.hash('admin123', 10);
  await db.insert(schema.users).values({
    username: 'admin',
    email: 'admin@ggarena.es',
    password_hash: passwordHash,
    role: 'admin',
    display_name: 'Admin GG Arena',
  });
  console.log('✓ Insertado 1 usuario admin (admin / admin123)');

  // --- EQUIPMENT ---
  const equipmentData = await db.insert(schema.equipment).values([
    {
      name: 'PC Gamer 1',
      type: 'pc',
      specs: JSON.stringify({ cpu: 'Intel i9-13900K', gpu: 'RTX 4080', ram: '32GB DDR5', monitor: '27" 165Hz' }),
      status: 'available',
    },
    {
      name: 'PC Gamer 2',
      type: 'pc',
      specs: JSON.stringify({ cpu: 'Intel i7-13700K', gpu: 'RTX 4070 Ti', ram: '32GB DDR5', monitor: '27" 144Hz' }),
      status: 'available',
    },
    {
      name: 'PC Gamer 3',
      type: 'pc',
      specs: JSON.stringify({ cpu: 'AMD Ryzen 9 7900X', gpu: 'RTX 4070', ram: '32GB DDR5', monitor: '24" 165Hz' }),
      status: 'available',
    },
    {
      name: 'PC Gamer 4',
      type: 'pc',
      specs: JSON.stringify({ cpu: 'AMD Ryzen 7 7700X', gpu: 'RX 7900 XT', ram: '16GB DDR5', monitor: '24" 144Hz' }),
      status: 'maintenance',
    },
    {
      name: 'PS5 Zona A',
      type: 'console',
      specs: JSON.stringify({ model: 'PlayStation 5', storage: '1TB SSD', controllers: 2, tv: '55" 4K 120Hz' }),
      status: 'available',
    },
    {
      name: 'Xbox Series X',
      type: 'console',
      specs: JSON.stringify({ model: 'Xbox Series X', storage: '1TB SSD', controllers: 2, tv: '50" 4K 120Hz' }),
      status: 'available',
    },
    {
      name: 'Meta Quest 3 #1',
      type: 'vr',
      specs: JSON.stringify({ model: 'Meta Quest 3', storage: '512GB', resolution: '2064x2208 per eye' }),
      status: 'available',
    },
    {
      name: 'Meta Quest 3 #2',
      type: 'vr',
      specs: JSON.stringify({ model: 'Meta Quest 3', storage: '512GB', resolution: '2064x2208 per eye' }),
      status: 'available',
    },
  ]).returning();
  console.log(`✓ Insertados ${equipmentData.length} equipos`);

  // --- PRICES ---
  await db.insert(schema.prices).values([
    { equipment_type: 'pc', duration_minutes: 30, price_cents: 300, label: '30 minutos' },
    { equipment_type: 'pc', duration_minutes: 60, price_cents: 500, label: '1 hora' },
    { equipment_type: 'pc', duration_minutes: 120, price_cents: 900, label: '2 horas' },
    { equipment_type: 'console', duration_minutes: 30, price_cents: 250, label: '30 minutos' },
    { equipment_type: 'console', duration_minutes: 60, price_cents: 400, label: '1 hora' },
    { equipment_type: 'console', duration_minutes: 120, price_cents: 700, label: '2 horas' },
    { equipment_type: 'vr', duration_minutes: 30, price_cents: 600, label: '30 minutos' },
    { equipment_type: 'vr', duration_minutes: 60, price_cents: 1000, label: '1 hora' },
  ]);
  console.log('✓ Insertados 8 precios');

  // --- RESERVATIONS ---
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  const fmt = (d: Date) => d.toISOString().split('T')[0];

  await db.insert(schema.reservations).values([
    {
      equipment_id: equipmentData[0].id,
      customer_name: 'Carlos García',
      customer_email: 'carlos@example.com',
      customer_phone: '666111222',
      date: fmt(today),
      time_start: '18:00',
      time_end: '19:00',
      status: 'confirmed',
      token: uuidv4(),
      notes: 'Quiere jugar Valorant',
    },
    {
      equipment_id: equipmentData[1].id,
      customer_name: 'Laura Martínez',
      customer_email: 'laura@example.com',
      date: fmt(tomorrow),
      time_start: '17:00',
      time_end: '19:00',
      status: 'pending',
      token: uuidv4(),
    },
    {
      equipment_id: equipmentData[4].id,
      customer_name: 'Álex Torres',
      customer_email: 'alex@example.com',
      customer_phone: '666333444',
      date: fmt(yesterday),
      time_start: '20:00',
      time_end: '21:00',
      status: 'completed',
      token: uuidv4(),
    },
  ]);
  console.log('✓ Insertadas 3 reservas de ejemplo');

  // --- TOURNAMENT ---
  const [tournament] = await db.insert(schema.tournaments).values({
    name: 'Torneo Valorant GG Arena',
    game: 'Valorant',
    description: 'Torneo mensual de Valorant. Formato eliminación directa. ¡El ganador se lleva un bono de 10 horas!',
    format: 'single_elimination',
    max_teams: 8,
    status: 'registration',
    start_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  }).returning();
  console.log('✓ Insertado 1 torneo');

  // --- TEAMS ---
  await db.insert(schema.teams).values([
    { tournament_id: tournament.id, name: 'Phoenix Squad', players: JSON.stringify(['SniperX', 'FlashMaster', 'TacticPro']), seed: 1 },
    { tournament_id: tournament.id, name: 'Dragon Force', players: JSON.stringify(['DragonKing', 'IceWolf', 'ShadowBlade']), seed: 2 },
    { tournament_id: tournament.id, name: 'Neon Ghosts', players: JSON.stringify(['GhostPro', 'NeonRunner', 'CyberHawk']), seed: 3 },
    { tournament_id: tournament.id, name: 'Storm Riders', players: JSON.stringify(['ThunderStrike', 'LightningBolt', 'StormBreaker']), seed: 4 },
  ]);
  console.log('✓ Insertados 4 equipos para el torneo');

  // --- REWARDS ---
  await db.insert(schema.rewards).values([
    {
      name: '1 hora gratis PC',
      description: 'Canjea tus puntos por 1 hora completa en cualquier PC Gamer',
      points_cost: 500,
      reward_type: 'free_time',
      reward_value: 60,
      equipment_type: 'pc',
    },
    {
      name: '50% descuento',
      description: '50% de descuento en tu próxima reserva',
      points_cost: 300,
      reward_type: 'discount_pct',
      reward_value: 50,
    },
    {
      name: '30 min gratis VR',
      description: '30 minutos gratis en cualquier dispositivo VR',
      points_cost: 400,
      reward_type: 'free_time',
      reward_value: 30,
      equipment_type: 'vr',
    },
  ]);
  console.log('✓ Insertadas 3 recompensas');

  console.log('\n✅ Seed completado con éxito!');
  console.log('   Admin: admin / admin123');

  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Error en seed:', err);
  process.exit(1);
});
