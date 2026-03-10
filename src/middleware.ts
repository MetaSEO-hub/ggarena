import { defineMiddleware } from 'astro:middleware';
import { validateSession } from '@/lib/auth/session';

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname } = context.url;

  // Proteger rutas admin (excepto login)
  if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
    const sessionToken = context.cookies.get('session')?.value;

    if (!sessionToken) {
      return context.redirect('/admin/login');
    }

    const session = await validateSession(sessionToken);
    if (!session) {
      context.cookies.delete('session', { path: '/' });
      return context.redirect('/admin/login');
    }

    context.locals.session = session;
  }

  // Proteger API endpoints admin (excepto auth y reservas públicas)
  if (
    pathname.startsWith('/api/') &&
    !pathname.startsWith('/api/auth/') &&
    !pathname.startsWith('/api/reservations/available') &&
    !pathname.startsWith('/api/prices/') &&
    !pathname.startsWith('/api/tournaments/')
  ) {
    const sessionToken = context.cookies.get('session')?.value;
    if (!sessionToken || !(await validateSession(sessionToken))) {
      return new Response(JSON.stringify({ error: 'No autorizado' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  }

  return next();
});
