import { Resend } from 'resend';

export async function sendEmail(to: string, subject: string, html: string) {
  const apiKey = import.meta.env.RESEND_API_KEY;
  if (!apiKey) {
    console.log(`[EMAIL DEV] To: ${to}`);
    console.log(`[EMAIL DEV] Subject: ${subject}`);
    return { success: true, dev: true };
  }
  const resend = new Resend(apiKey);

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
