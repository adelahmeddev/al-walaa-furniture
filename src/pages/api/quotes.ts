import type { APIRoute } from 'astro';
import {
  checkAdminAuth,
  createQuoteRequest,
  deleteQuoteRequest,
  getQuoteRequests,
  getRuntimeEnv,
  recordConversionEvent,
  updateQuoteRequest,
  type QuoteStatus,
} from '../../utils/db';

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
};

function getGeoFromContext(request: Request, locals: App.Locals | Record<string, unknown>) {
  const reqWithCf = request as Request & { cf?: { city?: unknown; country?: unknown } };
  const runtimeCf = (locals as { runtime?: { cf?: { city?: unknown; country?: unknown } } }).runtime?.cf;
  return {
    city: String(reqWithCf.cf?.city || runtimeCf?.city || request.headers.get('cf-ipcity') || ''),
    country: String(reqWithCf.cf?.country || runtimeCf?.country || request.headers.get('cf-ipcountry') || ''),
  };
}

export const GET: APIRoute = async ({ request, url, locals }) => {
  const { db, adminKey } = getRuntimeEnv(locals);
  if (!checkAdminAuth(request, adminKey)) {
    return new Response(JSON.stringify({ ok: false, error: 'Unauthorized' }), {
      status: 401,
      headers: JSON_HEADERS,
    });
  }

  const status = url.searchParams.get('status') || '';
  const items = await getQuoteRequests(db, status);

  return new Response(JSON.stringify({ ok: true, dbConnected: Boolean(db), items }), {
    status: 200,
    headers: JSON_HEADERS,
  });
};

export const POST: APIRoute = async ({ request, locals }) => {
  const { db } = getRuntimeEnv(locals);
  if (!db) {
    return new Response(JSON.stringify({ ok: true, persisted: false }), {
      status: 200,
      headers: JSON_HEADERS,
    });
  }

  let body: Record<string, unknown> = {};
  try {
    const raw = await request.text();
    if (raw.length > 16384) {
      return new Response(JSON.stringify({ ok: false, error: 'Payload too large' }), {
        status: 413,
        headers: JSON_HEADERS,
      });
    }
    body = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid JSON payload' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  const fromLocation = String(body.fromLocation || '').trim();
  const toLocation = String(body.toLocation || '').trim();
  const moveSize = String(body.moveSize || '').trim();

  if (!fromLocation || !toLocation || !moveSize) {
    return new Response(JSON.stringify({ ok: false, error: 'Missing required fields' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  const { city, country } = getGeoFromContext(request, locals);
  const utmSource = String(body.utmSource || '');
  const utmMedium = String(body.utmMedium || '');
  const utmCampaign = String(body.utmCampaign || '');
  const pagePath = String(body.pagePath || '/');

  const item = await createQuoteRequest(db, {
    fromLocation,
    toLocation,
    moveSize,
    winchNeeded: String(body.winchNeeded || ''),
    phone: String(body.phone || ''),
    moveDate: String(body.moveDate || ''),
    lang: body.lang === 'en' ? 'en' : 'ar',
    pagePath,
    utmSource,
    utmMedium,
    utmCampaign,
  });

  await recordConversionEvent(db, {
    eventType: 'quote_submit',
    pagePath,
    utmSource,
    utmMedium,
    utmCampaign,
    city,
    country,
  });

  return new Response(JSON.stringify({ ok: true, persisted: true, item }), {
    status: 201,
    headers: JSON_HEADERS,
  });
};

export const PATCH: APIRoute = async ({ request, locals }) => {
  const { db, adminKey } = getRuntimeEnv(locals);
  if (!checkAdminAuth(request, adminKey)) {
    return new Response(JSON.stringify({ ok: false, error: 'Unauthorized' }), {
      status: 401,
      headers: JSON_HEADERS,
    });
  }
  if (!db) {
    return new Response(JSON.stringify({ ok: false, error: 'Database unavailable' }), {
      status: 503,
      headers: JSON_HEADERS,
    });
  }

  let body: { id?: string; status?: QuoteStatus; notes?: string } = {};
  try {
    body = (await request.json()) as { id?: string; status?: QuoteStatus; notes?: string };
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid JSON' }), {
      status: 400,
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

  const validStatuses: QuoteStatus[] = ['new', 'contacted', 'booked', 'cancelled'];
  const status = body.status && validStatuses.includes(body.status) ? body.status : undefined;

  const updated = await updateQuoteRequest(db, id, {
    status,
    notes: typeof body.notes === 'string' ? body.notes : undefined,
  });

  if (!updated) {
    return new Response(JSON.stringify({ ok: false, error: 'Not found' }), {
      status: 404,
      headers: JSON_HEADERS,
    });
  }

  return new Response(JSON.stringify({ ok: true, item: updated }), {
    status: 200,
    headers: JSON_HEADERS,
  });
};

export const DELETE: APIRoute = async ({ request, url, locals }) => {
  const { db, adminKey } = getRuntimeEnv(locals);
  if (!checkAdminAuth(request, adminKey)) {
    return new Response(JSON.stringify({ ok: false, error: 'Unauthorized' }), {
      status: 401,
      headers: JSON_HEADERS,
    });
  }
  if (!db) {
    return new Response(JSON.stringify({ ok: false, error: 'Database unavailable' }), {
      status: 503,
      headers: JSON_HEADERS,
    });
  }

  const id = url.searchParams.get('id') || '';
  if (!id) {
    return new Response(JSON.stringify({ ok: false, error: 'Missing id' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  const deleted = await deleteQuoteRequest(db, id);
  return new Response(JSON.stringify({ ok: deleted }), {
    status: deleted ? 200 : 404,
    headers: JSON_HEADERS,
  });
};
