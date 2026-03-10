import { defineMiddleware } from 'astro:middleware';
import { validateSession } from '@/lib/auth/session';

const PUBLIC_API_ROUTES = [
  '/api/auth/',
  '/api/reservations/availability',
  '/api/prices/',
  '/api/equipment',
  '/api/tournaments/',
];

function isPublicApi(pathname: string): boolean {
  if (pathname === '/api/reservations' && true) return false; // POST lo manejamos abajo
  return PUBLIC_API_ROUTES.some(r => pathname.startsWith(r));
}

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname } = context.url;
  const method = context.request.method;

  // Proteger rutas admin (excepto login)
  if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
    const sessionToken = context.cookies.get('session')?.value;
    if (!sessionToken) return context.redirect('/admin/login');
    const session = await validateSession(sessionToken);
    if (!session) {
      context.cookies.delete('session', { path: '/' });
      return context.redirect('/admin/login');
    }
    context.locals.session = session;
  }

  // Proteger API endpoints
  if (pathname.startsWith('/api/')) {
    // Siempre públicos
    if (pathname.startsWith('/api/auth/')) return next();
    if (pathname.startsWith('/api/prices/')) return next();
    if (pathname === '/api/prices') return next();
    if (pathname === '/api/equipment' && method === 'GET') return next();
    if (pathname.startsWith('/api/reservations/availability')) return next();
    if (pathname.startsWith('/api/tournaments/') && method === 'GET') return next();
    if (pathname === '/api/tournaments' && method === 'GET') return next();

    // POST /api/reservations es público (crear reserva sin login)
    if (pathname === '/api/reservations' && method === 'POST') return next();

    // El resto requiere sesión admin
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
