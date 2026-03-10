export const SITE_NAME = 'GG Arena';
export const SITE_DESCRIPTION = 'Tu bar gaming favorito — PCs, consolas, torneos y más';
export const SITE_URL = 'https://ggarena.es';

export const BUSINESS_HOURS = {
  weekday: { open: '16:00', close: '00:00' },
  weekend: { open: '11:00', close: '02:00' },
};

export const SESSION_DURATION_HOURS = 24;
export const BCRYPT_ROUNDS = 10;

export const EQUIPMENT_TYPES = ['pc', 'console', 'vr'] as const;
export type EquipmentType = typeof EQUIPMENT_TYPES[number];

export const RESERVATION_STATUSES = ['pending', 'confirmed', 'cancelled', 'completed'] as const;
export const TOURNAMENT_STATUSES = ['registration', 'in_progress', 'completed'] as const;
export const EQUIPMENT_STATUSES = ['available', 'occupied', 'maintenance'] as const;
export const MATCH_STATUSES = ['pending', 'in_progress', 'completed'] as const;
