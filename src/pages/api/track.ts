import type { APIRoute } from 'astro';
import { getRuntimeEnv, recordConversionEvent, type ConversionEventType } from '../../utils/db';

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
};

const VALID_EVENTS = new Set<ConversionEventType>(['whatsapp_click', 'tel_click', 'quote_submit']);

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
    return new Response(JSON.stringify({ ok: false, error: 'Invalid JSON' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  const eventType = String(body.eventType || '') as ConversionEventType;
  if (!VALID_EVENTS.has(eventType)) {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid eventType' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  const reqWithCf = request as Request & { cf?: { city?: unknown; country?: unknown } };
  const runtimeCf = (locals as { runtime?: { cf?: { city?: unknown; country?: unknown } } }).runtime?.cf;

  await recordConversionEvent(db, {
    eventType,
    pagePath: String(body.pagePath || '/'),
    utmSource: String(body.utmSource || ''),
    utmMedium: String(body.utmMedium || ''),
    utmCampaign: String(body.utmCampaign || ''),
    city: String(reqWithCf.cf?.city || runtimeCf?.city || request.headers.get('cf-ipcity') || ''),
    country: String(reqWithCf.cf?.country || runtimeCf?.country || request.headers.get('cf-ipcountry') || ''),
  });

  return new Response(JSON.stringify({ ok: true, persisted: true }), {
    status: 200,
    headers: JSON_HEADERS,
  });
};
