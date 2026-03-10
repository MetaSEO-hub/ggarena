import { Resend } from 'resend';

const resend = new Resend(import.meta.env.RESEND_API_KEY);

export async function sendEmail(to: string, subject: string, html: string) {
  if (!import.meta.env.RESEND_API_KEY) {
    console.log(`[EMAIL DEV] To: ${to}`);
    console.log(`[EMAIL DEV] Subject: ${subject}`);
    return { success: true, dev: true };
  }

  const { data, error } = await resend.emails.send({
    from: 'GG Arena <onboarding@resend.dev>',
    to,
    subject,
    html,
  });

  if (error) {
    console.error('[EMAIL ERROR]', error);
    return { success: false, error };
  }
  return { success: true, id: data?.id };
}
