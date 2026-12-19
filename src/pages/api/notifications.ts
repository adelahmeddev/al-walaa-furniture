import type { APIRoute } from 'astro';
import {
  checkAdminAuth,
  getAdminNotifications,
  getRuntimeEnv,
  markAllNotificationsRead,
  markNotificationRead,
} from '../../utils/db';

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
};

function unauthorized() {
  return new Response(JSON.stringify({ ok: false, error: 'Unauthorized' }), {
    status: 401,
    headers: JSON_HEADERS,
  });
}

export const GET: APIRoute = async ({ request, url, locals }) => {
  const { db, adminKey } = getRuntimeEnv(locals);
  if (!checkAdminAuth(request, adminKey)) return unauthorized();
  if (!db) {
    return new Response(JSON.stringify({ ok: true, dbConnected: false, unreadCount: 0, items: [] }), {
      status: 200,
      headers: JSON_HEADERS,
    });
  }

  const rawLimit = Number(url.searchParams.get('limit') || 20);
  const { items, unreadCount } = await getAdminNotifications(db, rawLimit);

  return new Response(JSON.stringify({ ok: true, dbConnected: true, unreadCount, items }), {
    status: 200,
    headers: JSON_HEADERS,
  });
};

export const PATCH: APIRoute = async ({ request, locals }) => {
  const { db, adminKey } = getRuntimeEnv(locals);
  if (!checkAdminAuth(request, adminKey)) return unauthorized();
  if (!db) {
    return new Response(JSON.stringify({ ok: false, error: 'Database unavailable' }), {
      status: 503,
      headers: JSON_HEADERS,
    });
  }

  let body: { id?: string; all?: boolean } = {};
  try {
    body = (await request.json()) as { id?: string; all?: boolean };
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid JSON' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  if (body.all === true) {
    const updated = await markAllNotificationsRead(db);
    return new Response(JSON.stringify({ ok: true, updated }), {
      status: 200,
      headers: JSON_HEADERS,
    });
  }

  const id = String(body.id || '').trim();
  if (!id) {
    return new Response(JSON.stringify({ ok: false, error: 'Missing id' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  const updated = await markNotificationRead(db, id);
  return new Response(JSON.stringify({ ok: updated }), {
    status: updated ? 200 : 404,
    headers: JSON_HEADERS,
  });
};
