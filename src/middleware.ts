import { defineMiddleware } from 'astro/middleware';
import { getRuntimeEnv, recordPageVisit } from './utils/db';

const IGNORED_PATH_PREFIXES = ['/api/', '/admin', '/_astro/', '/_image', '/media/'];

// Ignore automated search engine crawlers, bots, and security scanners from analytics
const BOT_UA_REGEX =
  /bot|crawl|spider|slurp|facebookexternalhit|whatsapp|telegram|preview|scanner|lighthouse|headless|semrush|ahrefs|uptime|monitor|pingdom|curl|wget|python|go-http|httpclient|cf-worker/i;

export const onRequest = defineMiddleware(async (context, next) => {
  const response = await next();

  if (context.request.method !== 'GET') {
    return response;
  }

  if (response.status < 200 || response.status >= 400) {
    return response;
  }

  const reqUrl = new URL(context.request.url);
  const { pathname, searchParams } = reqUrl;
  if (
    IGNORED_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix)) ||
    /\.[a-z0-9]+$/i.test(pathname)
  ) {
    return response;
  }

  const userAgent = context.request.headers.get('user-agent') || '';
  if (!userAgent || BOT_UA_REGEX.test(userAgent)) {
    return response;
  }

  const { db } = getRuntimeEnv(context.locals);
  if (!db) {
    return response;
  }

  const reqWithCf = context.request as Request & {
    cf?: { city?: unknown; country?: unknown };
  };
  const runtimeCf = (context.locals as { runtime?: { cf?: { city?: unknown; country?: unknown }; ctx?: { waitUntil?: (p: Promise<unknown>) => void } } }).runtime?.cf;

  const city = String(
    reqWithCf.cf?.city ||
      runtimeCf?.city ||
      context.request.headers.get('cf-ipcity') ||
      ''
  );
  const country = String(
    reqWithCf.cf?.country ||
      runtimeCf?.country ||
      context.request.headers.get('cf-ipcountry') ||
      ''
  );

  const promise = recordPageVisit(db, {
    path: pathname,
    city,
    country,
    userAgent,
    utmSource: searchParams.get('utm_source') || '',
    utmMedium: searchParams.get('utm_medium') || '',
    utmCampaign: searchParams.get('utm_campaign') || '',
  });

  const ctx = (context.locals as { runtime?: { ctx?: { waitUntil?: (p: Promise<unknown>) => void } } }).runtime?.ctx;
  if (ctx && typeof ctx.waitUntil === 'function') {
    ctx.waitUntil(promise);
  } else {
    await promise;
  }

  return response;
});
