import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

// --- USERS ---
export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  username: text('username').notNull().unique(),
  email: text('email').unique(),
  password_hash: text('password_hash').notNull(),
  role: text('role').notNull().default('player'),
  display_name: text('display_name'),
  avatar_url: text('avatar_url'),
  phone: text('phone'),
  points: integer('points').notNull().default(0),
  total_points_earned: integer('total_points_earned').notNull().default(0),
  level: text('level').notNull().default('novato'),
  created_at: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
});

// --- SESSIONS ---
export const sessions = sqliteTable('sessions', {
  id: text('id').primaryKey(),
  user_id: integer('user_id').notNull().references(() => users.id),
  expires_at: text('expires_at').notNull(),
});

// --- EQUIPMENT ---
export const equipment = sqliteTable('equipment', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  type: text('type').notNull(),
  specs: text('specs'),
  status: text('status').notNull().default('available'),
  image_url: text('image_url'),
  created_at: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
});

// --- PRICES ---
export const prices = sqliteTable('prices', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  equipment_type: text('equipment_type').notNull(),
  duration_minutes: integer('duration_minutes').notNull(),
  price_cents: integer('price_cents').notNull(),
  label: text('label'),
  active: integer('active', { mode: 'boolean' }).notNull().default(true),
});

// --- RESERVATIONS ---
export const reservations = sqliteTable('reservations', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  equipment_id: integer('equipment_id').notNull().references(() => equipment.id),
  user_id: integer('user_id').references(() => users.id),
  customer_name: text('customer_name').notNull(),
  customer_email: text('customer_email'),
  customer_phone: text('customer_phone'),
  date: text('date').notNull(),
  time_start: text('time_start').notNull(),
  time_end: text('time_end').notNull(),
  status: text('status').notNull().default('pending'),
  token: text('token').notNull().unique(),
  notes: text('notes'),
  created_at: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
});

// --- TOURNAMENTS ---
export const tournaments = sqliteTable('tournaments', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  game: text('game').notNull(),
  description: text('description'),
  format: text('format').notNull().default('single_elimination'),
  max_teams: integer('max_teams').notNull(),
  team_size: integer('team_size').notNull().default(1),
  status: text('status').notNull().default('registration'),
  start_date: text('start_date'),
  image_url: text('image_url'),
  created_at: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
});

// --- TEAMS ---
export const teams = sqliteTable('teams', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  tournament_id: integer('tournament_id').notNull().references(() => tournaments.id),
  name: text('name').notNull(),
  players: text('players'),
  seed: integer('seed'),
  created_at: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
});

// --- MATCHES ---
export const matches = sqliteTable('matches', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  tournament_id: integer('tournament_id').notNull().references(() => tournaments.id),
  round: integer('round').notNull(),
  match_number: integer('match_number').notNull(),
  team1_id: integer('team1_id').references(() => teams.id),
  team2_id: integer('team2_id').references(() => teams.id),
  score1: integer('score1'),
  score2: integer('score2'),
  winner_id: integer('winner_id').references(() => teams.id),
  status: text('status').notNull().default('pending'),
  scheduled_at: text('scheduled_at'),
});

// --- POINT TRANSACTIONS ---
export const point_transactions = sqliteTable('point_transactions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  user_id: integer('user_id').notNull().references(() => users.id),
  amount: integer('amount').notNull(),
  type: text('type').notNull(),
  description: text('description'),
  reference_id: integer('reference_id'),
  created_at: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
});

// --- REWARDS ---
export const rewards = sqliteTable('rewards', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  description: text('description'),
  points_cost: integer('points_cost').notNull(),
  reward_type: text('reward_type').notNull(),
  reward_value: integer('reward_value').notNull(),
  equipment_type: text('equipment_type'),
  active: integer('active', { mode: 'boolean' }).notNull().default(true),
  created_at: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
});

// --- REDEEMED REWARDS ---
export const redeemed_rewards = sqliteTable('redeemed_rewards', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  user_id: integer('user_id').notNull().references(() => users.id),
  reward_id: integer('reward_id').notNull().references(() => rewards.id),
  reservation_id: integer('reservation_id').references(() => reservations.id),
  status: text('status').notNull().default('active'),
  code: text('code').notNull().unique(),
  expires_at: text('expires_at').notNull(),
  created_at: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
});

// --- TIPOS INFERIDOS ---
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Session = typeof sessions.$inferSelect;
export type NewSession = typeof sessions.$inferInsert;
export type Equipment = typeof equipment.$inferSelect;
export type NewEquipment = typeof equipment.$inferInsert;
export type Price = typeof prices.$inferSelect;
export type NewPrice = typeof prices.$inferInsert;
export type Reservation = typeof reservations.$inferSelect;
export type NewReservation = typeof reservations.$inferInsert;
export type Tournament = typeof tournaments.$inferSelect;
export type NewTournament = typeof tournaments.$inferInsert;
export type Team = typeof teams.$inferSelect;
export type NewTeam = typeof teams.$inferInsert;
export type Match = typeof matches.$inferSelect;
export type NewMatch = typeof matches.$inferInsert;
export type PointTransaction = typeof point_transactions.$inferSelect;
export type NewPointTransaction = typeof point_transactions.$inferInsert;
export type Reward = typeof rewards.$inferSelect;
export type NewReward = typeof rewards.$inferInsert;
export type RedeemedReward = typeof redeemed_rewards.$inferSelect;
export type NewRedeemedReward = typeof redeemed_rewards.$inferInsert;
