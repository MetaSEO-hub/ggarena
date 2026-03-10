import { SITE_NAME, SITE_URL } from './constants';
import { formatDate } from './utils/format';

interface ReservationData {
  customer_name: string;
  customer_email?: string | null;
  date: string;
  time_start: string;
  time_end: string;
  equipment_name?: string;
  token: string;
}

const base = (content: string) => `
<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#0a0a0f;font-family:'Inter',Arial,sans-serif;">
  <div style="max-width:560px;margin:0 auto;padding:32px 16px;">
    <!-- Logo -->
    <div style="text-align:center;margin-bottom:32px;">
      <h1 style="margin:0;font-size:28px;font-weight:800;background:linear-gradient(135deg,#7c3aed,#06b6d4);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">
        🎮 ${SITE_NAME}
      </h1>
    </div>
    <!-- Card -->
    <div style="background:#1a1a2e;border:1px solid #2a2a3e;border-radius:16px;overflow:hidden;">
      ${content}
    </div>
    <!-- Footer -->
    <p style="text-align:center;color:#606078;font-size:12px;margin-top:24px;">
      © 2025 ${SITE_NAME} · info@ggarena.es
    </p>
  </div>
</body>
</html>`;

export function emailReservationPending(r: ReservationData): string {
  const confirmUrl = `${SITE_URL}/reservas/confirmar?token=${r.token}`;
  const cancelUrl = `${SITE_URL}/reservas/cancelar?token=${r.token}`;

  return base(`
    <div style="padding:32px;border-bottom:1px solid #2a2a3e;">
      <div style="display:inline-block;background:#f59e0b20;border:1px solid #f59e0b40;border-radius:999px;padding:4px 12px;color:#fcd34d;font-size:13px;font-weight:600;margin-bottom:16px;">
        ⏳ Pendiente de confirmación
      </div>
      <h2 style="margin:0 0 8px;color:#e8e8f0;font-size:22px;font-weight:700;">Hola, ${r.customer_name} 👋</h2>
      <p style="margin:0;color:#9090a8;font-size:15px;line-height:1.6;">
        Hemos recibido tu solicitud de reserva. Por favor, confírmala para garantizar tu plaza.
      </p>
    </div>
    <div style="padding:24px 32px;border-bottom:1px solid #2a2a3e;">
      <h3 style="margin:0 0 16px;color:#9090a8;font-size:12px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;">Detalles de tu reserva</h3>
      <table style="width:100%;border-collapse:collapse;">
        <tr><td style="padding:8px 0;color:#9090a8;font-size:14px;width:40%;">Equipo</td><td style="padding:8px 0;color:#e8e8f0;font-size:14px;font-weight:600;">${r.equipment_name ?? '—'}</td></tr>
        <tr><td style="padding:8px 0;color:#9090a8;font-size:14px;">Fecha</td><td style="padding:8px 0;color:#e8e8f0;font-size:14px;font-weight:600;">${formatDate(r.date)}</td></tr>
        <tr><td style="padding:8px 0;color:#9090a8;font-size:14px;">Hora</td><td style="padding:8px 0;color:#e8e8f0;font-size:14px;font-weight:600;">${r.time_start} – ${r.time_end}</td></tr>
      </table>
    </div>
    <div style="padding:32px;text-align:center;">
      <a href="${confirmUrl}" style="display:inline-block;background:linear-gradient(135deg,#7c3aed,#6d28d9);color:#fff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:700;font-size:16px;margin-bottom:12px;width:calc(100% - 64px);">
        ✅ Confirmar mi reserva
      </a>
      <br>
      <a href="${cancelUrl}" style="display:inline-block;background:#2a2a3e;color:#9090a8;text-decoration:none;padding:12px 32px;border-radius:8px;font-weight:600;font-size:14px;width:calc(100% - 64px);">
        ❌ Cancelar reserva
      </a>
      <p style="margin:20px 0 0;color:#606078;font-size:12px;">
        Si no confirmas en 24 horas, la reserva se cancelará automáticamente.
      </p>
    </div>
  `);
}

export function emailReservationConfirmed(r: ReservationData): string {
  const cancelUrl = `${SITE_URL}/reservas/cancelar?token=${r.token}`;

  return base(`
    <div style="padding:32px;border-bottom:1px solid #2a2a3e;">
      <div style="display:inline-block;background:#22c55e20;border:1px solid #22c55e40;border-radius:999px;padding:4px 12px;color:#86efac;font-size:13px;font-weight:600;margin-bottom:16px;">
        ✅ Reserva confirmada
      </div>
      <h2 style="margin:0 0 8px;color:#e8e8f0;font-size:22px;font-weight:700;">¡Todo listo, ${r.customer_name}! 🎮</h2>
      <p style="margin:0;color:#9090a8;font-size:15px;line-height:1.6;">
        Tu reserva está confirmada. ¡Te esperamos en GG Arena!
      </p>
    </div>
    <div style="padding:24px 32px;border-bottom:1px solid #2a2a3e;">
      <h3 style="margin:0 0 16px;color:#9090a8;font-size:12px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;">Tu reserva</h3>
      <table style="width:100%;border-collapse:collapse;">
        <tr><td style="padding:8px 0;color:#9090a8;font-size:14px;width:40%;">Equipo</td><td style="padding:8px 0;color:#e8e8f0;font-size:14px;font-weight:600;">${r.equipment_name ?? '—'}</td></tr>
        <tr><td style="padding:8px 0;color:#9090a8;font-size:14px;">Fecha</td><td style="padding:8px 0;color:#e8e8f0;font-size:14px;font-weight:600;">${formatDate(r.date)}</td></tr>
        <tr><td style="padding:8px 0;color:#9090a8;font-size:14px;">Hora</td><td style="padding:8px 0;color:#e8e8f0;font-size:14px;font-weight:600;">${r.time_start} – ${r.time_end}</td></tr>
      </table>
    </div>
    <div style="padding:32px;text-align:center;">
      <p style="margin:0 0 20px;color:#9090a8;font-size:14px;">¿No puedes venir? Cancela con tiempo.</p>
      <a href="${cancelUrl}" style="color:#9090a8;font-size:13px;">Cancelar reserva</a>
    </div>
  `);
}

export function emailReservationCancelled(r: ReservationData): string {
  return base(`
    <div style="padding:32px;border-bottom:1px solid #2a2a3e;">
      <div style="display:inline-block;background:#ef444420;border:1px solid #ef444440;border-radius:999px;padding:4px 12px;color:#fca5a5;font-size:13px;font-weight:600;margin-bottom:16px;">
        ❌ Reserva cancelada
      </div>
      <h2 style="margin:0 0 8px;color:#e8e8f0;font-size:22px;font-weight:700;">Reserva cancelada</h2>
      <p style="margin:0;color:#9090a8;font-size:15px;line-height:1.6;">
        Tu reserva ha sido cancelada. Esperamos verte pronto, ${r.customer_name}.
      </p>
    </div>
    <div style="padding:24px 32px;border-bottom:1px solid #2a2a3e;">
      <table style="width:100%;border-collapse:collapse;">
        <tr><td style="padding:8px 0;color:#9090a8;font-size:14px;width:40%;">Equipo</td><td style="padding:8px 0;color:#606078;font-size:14px;text-decoration:line-through;">${r.equipment_name ?? '—'}</td></tr>
        <tr><td style="padding:8px 0;color:#9090a8;font-size:14px;">Fecha</td><td style="padding:8px 0;color:#606078;font-size:14px;text-decoration:line-through;">${formatDate(r.date)}</td></tr>
        <tr><td style="padding:8px 0;color:#9090a8;font-size:14px;">Hora</td><td style="padding:8px 0;color:#606078;font-size:14px;text-decoration:line-through;">${r.time_start} – ${r.time_end}</td></tr>
      </table>
    </div>
    <div style="padding:32px;text-align:center;">
      <a href="${SITE_URL}/reservas" style="display:inline-block;background:linear-gradient(135deg,#7c3aed,#6d28d9);color:#fff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:700;font-size:15px;">
        Hacer nueva reserva
      </a>
    </div>
  `);
}
