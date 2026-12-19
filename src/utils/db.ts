import type { D1Database } from '@cloudflare/workers-types';
import {
  getDefaultMediaItems,
  getInitialSettings,
  sanitizeMediaItems,
  sanitizeSettings,
  type MediaItem,
  type SiteSettings,
} from './settings';
import {
  getDefaultBlogPosts,
  type BlogPost,
  type BlogFaqItem,
} from '../data/blog-posts';

export type { BlogPost, BlogFaqItem };

interface SettingsRow {
  phone: string;
  display_phone: string;
  whatsapp_number: string;
  display_whatsapp?: string;
  working_hours: string;
  top_bar_enabled: number;
  social_facebook: string;
  social_instagram: string;
  social_tiktok: string;
  social_youtube: string;
}

interface MediaRow {
  id: string;
  type: 'image' | 'video';
  src: string;
  thumbnail: string;
  category: string;
  title: string;
  title_en: string;
  alt: string;
  alt_en: string;
  desc: string;
  desc_en: string;
}

interface BlogRow {
  id: string;
  slug: string;
  lang: string;
  title: string;
  description: string;
  content: string;
  excerpt: string;
  cover_image: string;
  category: string;
  tags: string;
  read_time: string;
  published: number;
  featured: number;
  views: number;
  faq_json: string;
  created_at: string;
  updated_at: string;
}

let schemaReadyForDb: WeakSet<D1Database> = new WeakSet();

export function getRuntimeEnv(locals: App.Locals | Record<string, unknown>): { db?: D1Database; adminKey: string } {
  const env = (locals as { runtime?: { env?: { DB?: D1Database; ADMIN_KEY?: string } } })?.runtime?.env;
  const db = env?.DB;
  const adminKey = typeof env?.ADMIN_KEY === 'string' ? env.ADMIN_KEY.trim() : '';
  return { db, adminKey };
}

export function checkAdminAuth(request: Request, expectedKey: string): boolean {
  if (!expectedKey) return false;
  const headerKey =
    request.headers.get('x-admin-key') ||
    request.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ||
    '';
  if (!headerKey || headerKey.length !== expectedKey.length) return false;
  let mismatch = 0;
  for (let i = 0; i < headerKey.length; i++) {
    mismatch |= headerKey.charCodeAt(i) ^ expectedKey.charCodeAt(i);
  }
  return mismatch === 0;
}

async function ensureSchemaAndSeed(db: D1Database): Promise<void> {
  if (schemaReadyForDb.has(db)) return;

  await db.batch([
    db.prepare(`
      CREATE TABLE IF NOT EXISTS site_settings (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        phone TEXT NOT NULL,
        display_phone TEXT NOT NULL,
        whatsapp_number TEXT NOT NULL,
        display_whatsapp TEXT NOT NULL DEFAULT '',
        working_hours TEXT NOT NULL,
        top_bar_enabled INTEGER NOT NULL DEFAULT 1,
        social_facebook TEXT NOT NULL DEFAULT '',
        social_instagram TEXT NOT NULL DEFAULT '',
        social_tiktok TEXT NOT NULL DEFAULT '',
        social_youtube TEXT NOT NULL DEFAULT '',
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS media_items (
        id TEXT PRIMARY KEY,
        sort_order INTEGER NOT NULL,
        type TEXT NOT NULL CHECK (type IN ('image', 'video')),
        src TEXT NOT NULL,
        thumbnail TEXT NOT NULL DEFAULT '',
        category TEXT NOT NULL DEFAULT 'moving',
        title TEXT NOT NULL,
        title_en TEXT NOT NULL DEFAULT '',
        alt TEXT NOT NULL DEFAULT '',
        alt_en TEXT NOT NULL DEFAULT '',
        desc TEXT NOT NULL DEFAULT '',
        desc_en TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS uploaded_images (
        id TEXT PRIMARY KEY,
        mime_type TEXT NOT NULL,
        data BLOB NOT NULL,
        size_bytes INTEGER NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS uploaded_file_chunks (
        file_id TEXT NOT NULL,
        chunk_index INTEGER NOT NULL,
        data BLOB NOT NULL,
        PRIMARY KEY (file_id, chunk_index)
      )
    `),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_chunks_file_id ON uploaded_file_chunks(file_id)'),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS page_visits (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        path TEXT NOT NULL,
        city TEXT NOT NULL DEFAULT '',
        country TEXT NOT NULL DEFAULT '',
        user_agent TEXT NOT NULL DEFAULT '',
        visited_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_visits_date ON page_visits(visited_at)'),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_visits_city ON page_visits(city)'),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS blog_posts (
        id TEXT PRIMARY KEY,
        slug TEXT NOT NULL UNIQUE,
        lang TEXT NOT NULL DEFAULT 'ar',
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        content TEXT NOT NULL,
        excerpt TEXT NOT NULL,
        cover_image TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'tips',
        tags TEXT NOT NULL DEFAULT '',
        read_time TEXT NOT NULL DEFAULT '5 دقائق',
        published INTEGER NOT NULL DEFAULT 1,
        featured INTEGER NOT NULL DEFAULT 0,
        views INTEGER NOT NULL DEFAULT 0,
        faq_json TEXT NOT NULL DEFAULT '[]',
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_blog_slug_lang ON blog_posts(slug, lang)'),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_blog_published ON blog_posts(published)'),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_blog_category ON blog_posts(category)'),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS quote_requests (
        id TEXT PRIMARY KEY,
        from_location TEXT NOT NULL,
        to_location TEXT NOT NULL,
        move_size TEXT NOT NULL,
        winch_needed TEXT NOT NULL DEFAULT '',
        phone TEXT NOT NULL DEFAULT '',
        move_date TEXT NOT NULL DEFAULT '',
        lang TEXT NOT NULL DEFAULT 'ar',
        page_path TEXT NOT NULL DEFAULT '/',
        utm_source TEXT NOT NULL DEFAULT '',
        utm_medium TEXT NOT NULL DEFAULT '',
        utm_campaign TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'booked', 'cancelled')),
        notes TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_quotes_status ON quote_requests(status)'),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_quotes_created ON quote_requests(created_at)'),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS conversion_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        event_type TEXT NOT NULL CHECK (event_type IN ('whatsapp_click', 'tel_click', 'quote_submit')),
        page_path TEXT NOT NULL DEFAULT '/',
        utm_source TEXT NOT NULL DEFAULT '',
        utm_medium TEXT NOT NULL DEFAULT '',
        utm_campaign TEXT NOT NULL DEFAULT '',
        city TEXT NOT NULL DEFAULT '',
        country TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_conv_date ON conversion_events(created_at)'),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_conv_type ON conversion_events(event_type)'),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_conv_utm ON conversion_events(utm_source, utm_campaign)'),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS admin_notifications (
        id TEXT PRIMARY KEY,
        type TEXT NOT NULL DEFAULT 'new_quote',
        ref_id TEXT NOT NULL DEFAULT '',
        title TEXT NOT NULL,
        body TEXT NOT NULL DEFAULT '',
        is_read INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_notif_read_created ON admin_notifications(is_read, created_at)'),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_notif_ref ON admin_notifications(ref_id)'),
  ]);

  try {
    await db.prepare("ALTER TABLE site_settings ADD COLUMN display_whatsapp TEXT NOT NULL DEFAULT ''").run();
  } catch {
    // Column already exists or fresh table
  }
  for (const col of ['utm_source', 'utm_medium', 'utm_campaign']) {
    try {
      await db.prepare(`ALTER TABLE page_visits ADD COLUMN ${col} TEXT NOT NULL DEFAULT ''`).run();
    } catch {
      // Column already exists
    }
  }

  const settingsCount = await db
    .prepare('SELECT COUNT(*) AS cnt FROM site_settings')
    .first<{ cnt: number }>();

  if (!settingsCount || settingsCount.cnt === 0) {
    const def = getInitialSettings();
    await db
      .prepare(`
        INSERT OR IGNORE INTO site_settings (
          id, phone, display_phone, whatsapp_number, display_whatsapp, working_hours,
          top_bar_enabled, social_facebook, social_instagram, social_tiktok, social_youtube
        ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .bind(
        def.phone,
        def.displayPhone,
        def.whatsappNumber,
        def.displayWhatsapp,
        def.workingHours,
        def.topBar?.enabled !== false ? 1 : 0,
        def.social?.facebook || '',
        def.social?.instagram || '',
        def.social?.tiktok || '',
        def.social?.youtube || ''
      )
      .run();
  }

  const mediaCount = await db
    .prepare('SELECT COUNT(*) AS cnt FROM media_items')
    .first<{ cnt: number }>();

  if (!mediaCount || mediaCount.cnt === 0) {
    const defaults = getDefaultMediaItems();
    if (defaults.length > 0) {
      const stmts = defaults.map((item, idx) =>
        db
          .prepare(`
            INSERT OR IGNORE INTO media_items (
              id, sort_order, type, src, thumbnail, category, title, title_en, alt, alt_en, desc, desc_en
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `)
          .bind(
            item.id,
            idx,
            item.type,
            item.src,
            item.thumbnail || item.src,
            item.category,
            item.title,
            item.titleEn || item.title,
            item.alt || item.title,
            item.altEn || item.titleEn || item.title,
            item.desc || '',
            item.descEn || item.desc || ''
          )
      );
      await db.batch(stmts);
    }
  }

  const blogCount = await db
    .prepare('SELECT COUNT(*) AS cnt FROM blog_posts')
    .first<{ cnt: number }>();

  if (!blogCount || blogCount.cnt === 0) {
    const defaultPosts = getDefaultBlogPosts();
    if (defaultPosts.length > 0) {
      const blogStmts = defaultPosts.map((post) =>
        db
          .prepare(`
            INSERT OR IGNORE INTO blog_posts (
              id, slug, lang, title, description, content, excerpt, cover_image,
              category, tags, read_time, published, featured, views, faq_json,
              created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `)
          .bind(
            post.id,
            post.slug,
            post.lang,
            post.title,
            post.description,
            post.content,
            post.excerpt,
            post.coverImage,
            post.category,
            post.tags.join(', '),
            post.readTime,
            post.published ? 1 : 0,
            post.featured ? 1 : 0,
            post.views || 0,
            JSON.stringify(post.faq || []),
            post.createdAt,
            post.updatedAt
          )
      );
      await db.batch(blogStmts);
    }
  }

  schemaReadyForDb.add(db);
}

export async function getSiteSettings(db?: D1Database): Promise<SiteSettings> {
  if (!db) return getInitialSettings();
  try {
    await ensureSchemaAndSeed(db);
    const row = await db
      .prepare(
        'SELECT phone, display_phone, whatsapp_number, display_whatsapp, working_hours, top_bar_enabled, social_facebook, social_instagram, social_tiktok, social_youtube FROM site_settings WHERE id = 1'
      )
      .first<SettingsRow>();

    if (!row) return getInitialSettings();

    const def = getInitialSettings();
    return {
      phone: row.phone,
      displayPhone: row.display_phone,
      whatsappNumber: row.whatsapp_number,
      displayWhatsapp: row.display_whatsapp || (row.whatsapp_number.startsWith('01') ? row.whatsapp_number : def.displayWhatsapp || row.display_phone),
      workingHours: row.working_hours,
      topBar: {
        enabled: row.top_bar_enabled === 1,
      },
      social: {
        facebook: row.social_facebook || '',
        instagram: row.social_instagram || '',
        tiktok: row.social_tiktok || '',
        youtube: row.social_youtube || '',
      },
    };
  } catch (err) {
    console.error('D1 getSiteSettings error:', err);
    return getInitialSettings();
  }
}

export async function saveSiteSettings(
  db: D1Database,
  input: Partial<SiteSettings>
): Promise<SiteSettings> {
  await ensureSchemaAndSeed(db);
  const clean = sanitizeSettings(input);

  await db
    .prepare(`
      INSERT INTO site_settings (
        id, phone, display_phone, whatsapp_number, display_whatsapp, working_hours,
        top_bar_enabled, social_facebook, social_instagram, social_tiktok, social_youtube, updated_at
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(id) DO UPDATE SET
        phone = excluded.phone,
        display_phone = excluded.display_phone,
        whatsapp_number = excluded.whatsapp_number,
        display_whatsapp = excluded.display_whatsapp,
        working_hours = excluded.working_hours,
        top_bar_enabled = excluded.top_bar_enabled,
        social_facebook = excluded.social_facebook,
        social_instagram = excluded.social_instagram,
        social_tiktok = excluded.social_tiktok,
        social_youtube = excluded.social_youtube,
        updated_at = CURRENT_TIMESTAMP
    `)
    .bind(
      clean.phone,
      clean.displayPhone,
      clean.whatsappNumber,
      clean.displayWhatsapp,
      clean.workingHours,
      clean.topBar?.enabled !== false ? 1 : 0,
      clean.social?.facebook || '',
      clean.social?.instagram || '',
      clean.social?.tiktok || '',
      clean.social?.youtube || ''
    )
    .run();

  return clean;
}

export async function getMediaItems(db?: D1Database): Promise<MediaItem[]> {
  if (!db) return getDefaultMediaItems();
  try {
    await ensureSchemaAndSeed(db);
    const result = await db
      .prepare(
        'SELECT id, type, src, thumbnail, category, title, title_en, alt, alt_en, desc, desc_en FROM media_items ORDER BY sort_order ASC'
      )
      .all<MediaRow>();

    return (result.results || []).map((row) => ({
      id: row.id,
      type: row.type,
      src: row.src,
      thumbnail: row.thumbnail || row.src,
      category: row.category,
      title: row.title,
      titleEn: row.title_en || row.title,
      alt: row.alt || row.title,
      altEn: row.alt_en || row.title_en || row.title,
      desc: row.desc,
      descEn: row.desc_en || row.desc,
    }));
  } catch (err) {
    console.error('D1 getMediaItems error:', err);
    return getDefaultMediaItems();
  }
}

export async function replaceMediaItems(
  db: D1Database,
  rawItems: unknown
): Promise<MediaItem[]> {
  await ensureSchemaAndSeed(db);
  const clean = sanitizeMediaItems(rawItems);

  const stmts = [
    db.prepare('DELETE FROM media_items'),
    ...clean.map((item, idx) =>
      db
        .prepare(`
          INSERT INTO media_items (
            id, sort_order, type, src, thumbnail, category, title, title_en, alt, alt_en, desc, desc_en
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `)
        .bind(
          item.id,
          idx,
          item.type,
          item.src,
          item.thumbnail || item.src,
          item.category,
          item.title,
          item.titleEn || item.title,
          item.alt || item.title,
          item.altEn || item.titleEn || item.title,
          item.desc || '',
          item.descEn || item.desc || ''
        )
    ),
  ];

  await db.batch(stmts);

  // Prune uploaded images no longer referenced by any media item
  const referencedIds = new Set<string>();
  for (const item of clean) {
    for (const field of [item.src, item.thumbnail]) {
      const match = field.match(/^\/api\/images\/([a-zA-Z0-9-]+)$/);
      if (match) referencedIds.add(match[1]);
    }
  }
  const existing = await db.prepare('SELECT id FROM uploaded_images').all<{ id: string }>();
  const orphanStmts = (existing.results || [])
    .filter((row) => !referencedIds.has(row.id))
    .map((row) => db.prepare('DELETE FROM uploaded_images WHERE id = ?').bind(row.id));
  if (orphanStmts.length > 0) {
    await db.batch(orphanStmts);
  }

  return clean;
}

const CHUNK_SIZE = 600_000;
const MAX_UPLOAD_BYTES = 35_000_000; // 35 MB max for direct video/media uploads

function toBytes(data: unknown): Uint8Array | null {
  if (data instanceof Uint8Array) return data;
  if (data instanceof ArrayBuffer) return new Uint8Array(data);
  if (Array.isArray(data)) return new Uint8Array(data);
  if (typeof data === 'string') {
    try {
      const binary = atob(data);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      return bytes;
    } catch {
      return null;
    }
  }
  if (data && typeof data === 'object') {
    if ('data' in data && Array.isArray((data as { data: unknown }).data)) {
      return new Uint8Array((data as { data: number[] }).data);
    }
    if ('buffer' in data && (data as { buffer: unknown }).buffer instanceof ArrayBuffer) {
      const view = data as ArrayBufferView;
      return new Uint8Array(view.buffer.slice(view.byteOffset, view.byteOffset + view.byteLength));
    }
  }
  return null;
}

const ALLOWED_UPLOAD_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
  'video/mp4',
  'video/webm',
  'video/quicktime',
]);

export async function saveUploadedFile(
  db: D1Database,
  bytes: Uint8Array,
  mimeType: string
): Promise<{ id: string; url: string; sizeBytes: number }> {
  await ensureSchemaAndSeed(db);

  const normalizedMime = mimeType.split(';')[0].trim().toLowerCase();
  if (!ALLOWED_UPLOAD_MIME_TYPES.has(normalizedMime)) {
    throw new Error('Unsupported file type');
  }
  mimeType = normalizedMime;
  if (bytes.byteLength === 0 || bytes.byteLength > MAX_UPLOAD_BYTES) {
    throw new Error('File exceeds maximum allowed limit (35 MB)');
  }

  const id = crypto.randomUUID();

  if (bytes.byteLength <= CHUNK_SIZE) {
    await db
      .prepare('INSERT INTO uploaded_images (id, mime_type, data, size_bytes) VALUES (?, ?, ?, ?)')
      .bind(id, mimeType, bytes, bytes.byteLength)
      .run();
  } else {
    // Header record in uploaded_images
    await db
      .prepare('INSERT INTO uploaded_images (id, mime_type, data, size_bytes) VALUES (?, ?, ?, ?)')
      .bind(id, mimeType, new Uint8Array(0), bytes.byteLength)
      .run();

    // Chunk slices in batches of 3 to avoid D1 statement and payload limits
    const totalChunks = Math.ceil(bytes.byteLength / CHUNK_SIZE);
    const chunkStmts: D1PreparedStatement[] = [];
    for (let i = 0; i < totalChunks; i++) {
      const start = i * CHUNK_SIZE;
      const end = Math.min(start + CHUNK_SIZE, bytes.byteLength);
      // Use slice to produce an isolated buffer with byteOffset 0
      const chunk = bytes.slice(start, end);
      chunkStmts.push(
        db
          .prepare('INSERT INTO uploaded_file_chunks (file_id, chunk_index, data) VALUES (?, ?, ?)')
          .bind(id, i, chunk)
      );
    }

    for (let b = 0; b < chunkStmts.length; b += 3) {
      await db.batch(chunkStmts.slice(b, b + 3));
    }
  }

  return {
    id,
    url: `/api/images/${id}`,
    sizeBytes: bytes.byteLength,
  };
}

export const saveUploadedImage = saveUploadedFile;

export async function getUploadedFileRange(
  db: D1Database,
  id: string,
  startByte: number = 0,
  requestedEndByte?: number
): Promise<{
  data: Uint8Array;
  mimeType: string;
  totalLength: number;
  start: number;
  end: number;
} | null> {
  await ensureSchemaAndSeed(db);
  const row = await db
    .prepare('SELECT mime_type, data, size_bytes FROM uploaded_images WHERE id = ?')
    .bind(id)
    .first<{ mime_type: string; data: unknown; size_bytes: number }>();

  if (!row) return null;

  const totalLength = Number(row.size_bytes) || 0;
  const mimeType = row.mime_type || 'application/octet-stream';

  const directBytes = toBytes(row.data);
  if (directBytes && directBytes.byteLength > 0) {
    const actualTotal = directBytes.byteLength;
    const start = Math.max(0, Math.min(startByte, actualTotal - 1));
    const end = Math.min(
      typeof requestedEndByte === 'number' && !isNaN(requestedEndByte) ? requestedEndByte : actualTotal - 1,
      actualTotal - 1
    );
    const slice = directBytes.slice(start, end + 1);
    return { data: slice, mimeType, totalLength: actualTotal, start, end };
  }

  if (totalLength <= 0) return null;

  const start = Math.max(0, Math.min(startByte, totalLength - 1));
  // Stream window: 1.2 MB per request to prevent worker RAM and D1 query result size limits
  const defaultChunkSpan = 1_200_000;
  const end = Math.min(
    typeof requestedEndByte === 'number' && !isNaN(requestedEndByte)
      ? requestedEndByte
      : Math.min(start + defaultChunkSpan - 1, totalLength - 1),
    totalLength - 1
  );

  const startChunkIndex = Math.floor(start / CHUNK_SIZE);
  const endChunkIndex = Math.floor(end / CHUNK_SIZE);

  // Fetch only the specific chunks needed for this range window
  const chunkRows = await db
    .prepare(
      'SELECT chunk_index, data FROM uploaded_file_chunks WHERE file_id = ? AND chunk_index >= ? AND chunk_index <= ? ORDER BY chunk_index ASC'
    )
    .bind(id, startChunkIndex, endChunkIndex)
    .all<{ chunk_index: number; data: unknown }>();

  if (!chunkRows.results || chunkRows.results.length === 0) {
    return null;
  }

  const neededLength = end - start + 1;
  const result = new Uint8Array(neededLength);

  for (const chunkRow of chunkRows.results) {
    const chunkBytes = toBytes(chunkRow.data);
    if (!chunkBytes) continue;

    const chunkStart = chunkRow.chunk_index * CHUNK_SIZE;
    const chunkEnd = chunkStart + chunkBytes.byteLength - 1;

    const overlapStart = Math.max(start, chunkStart);
    const overlapEnd = Math.min(end, chunkEnd);

    if (overlapStart <= overlapEnd) {
      const srcOffset = overlapStart - chunkStart;
      const destOffset = overlapStart - start;
      const copyLen = overlapEnd - overlapStart + 1;
      result.set(chunkBytes.subarray(srcOffset, srcOffset + copyLen), destOffset);
    }
  }

  return { data: result, mimeType, totalLength, start, end };
}

export async function getUploadedFile(
  db: D1Database,
  id: string
): Promise<{ data: Uint8Array; mimeType: string } | null> {
  const file = await getUploadedFileRange(db, id, 0);
  if (!file) return null;
  return { data: file.data, mimeType: file.mimeType };
}

export const getUploadedImage = getUploadedFile;

export type TrafficRange = 'today' | '7d' | '30d' | 'all';

export interface TrafficCityItem {
  city: string;
  country: string;
  visits: number;
}

export interface TrafficDailyItem {
  date: string;
  visits: number;
}

export interface TrafficPageItem {
  path: string;
  visits: number;
}

export interface TrafficStats {
  range: TrafficRange;
  country: string;
  totalVisits: number;
  todayVisits: number;
  uniqueCities: number;
  topCity: TrafficCityItem | null;
  cities: TrafficCityItem[];
  dailyVisits: TrafficDailyItem[];
  topPages: TrafficPageItem[];
}

export async function recordPageVisit(
  db: D1Database,
  visit: {
    path: string;
    city?: string;
    country?: string;
    userAgent?: string;
    utmSource?: string;
    utmMedium?: string;
    utmCampaign?: string;
  }
): Promise<void> {
  try {
    await ensureSchemaAndSeed(db);
    const path = String(visit.path || '/').slice(0, 255);
    const city = String(visit.city || '').trim().slice(0, 120);
    const country = String(visit.country || '').trim().slice(0, 16);
    const userAgent = String(visit.userAgent || '').trim().slice(0, 300);
    const utmSource = String(visit.utmSource || '').trim().slice(0, 100);
    const utmMedium = String(visit.utmMedium || '').trim().slice(0, 100);
    const utmCampaign = String(visit.utmCampaign || '').trim().slice(0, 120);

    await db
      .prepare(
        'INSERT INTO page_visits (path, city, country, user_agent, utm_source, utm_medium, utm_campaign) VALUES (?, ?, ?, ?, ?, ?, ?)'
      )
      .bind(path, city, country, userAgent, utmSource, utmMedium, utmCampaign)
      .run();
  } catch (err) {
    console.error('D1 recordPageVisit error:', err);
  }
}

function getTrafficFilterClauses(
  range: TrafficRange,
  countryFilter: string = 'EG'
): { whereClause: string; todayWhereClause: string; isCountryFiltered: boolean; country: string } {
  const norm = (countryFilter || 'EG').trim().toUpperCase();
  const isCountryFiltered = norm !== 'ALL' && /^[A-Z]{2}$/.test(norm);
  const country = isCountryFiltered ? norm : 'all';

  const rangeConditions: string[] = [];
  switch (range) {
    case 'today':
      rangeConditions.push("visited_at >= datetime('now', 'start of day')");
      break;
    case '7d':
      rangeConditions.push("visited_at >= datetime('now', '-6 days', 'start of day')");
      break;
    case '30d':
      rangeConditions.push("visited_at >= datetime('now', '-29 days', 'start of day')");
      break;
    case 'all':
    default:
      break;
  }

  const whereConditions = [...rangeConditions];
  const todayConditions = ["visited_at >= datetime('now', 'start of day')"];

  if (isCountryFiltered) {
    whereConditions.push(`UPPER(TRIM(country)) = '${country}'`);
    todayConditions.push(`UPPER(TRIM(country)) = '${country}'`);
  }

  const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';
  const todayWhereClause = `WHERE ${todayConditions.join(' AND ')}`;

  return { whereClause, todayWhereClause, isCountryFiltered, country };
}

function buildDailySeries(
  range: TrafficRange,
  rows: TrafficDailyItem[]
): TrafficDailyItem[] {
  if (range === 'all') {
    return rows.slice(-30);
  }

  const daysCount = range === 'today' ? 1 : range === '7d' ? 7 : 30;
  const countsByDate = new Map(rows.map((r) => [r.date, r.visits]));
  const result: TrafficDailyItem[] = [];
  const now = new Date();

  for (let i = daysCount - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i));
    const isoDate = d.toISOString().slice(0, 10);
    result.push({
      date: isoDate,
      visits: countsByDate.get(isoDate) || 0,
    });
  }

  return result;
}

export async function getTrafficStats(
  db?: D1Database,
  rawRange: string = '7d',
  rawCountry: string = 'EG'
): Promise<TrafficStats> {
  const range: TrafficRange =
    rawRange === 'today' || rawRange === '7d' || rawRange === '30d' || rawRange === 'all'
      ? rawRange
      : '7d';
  const { whereClause, todayWhereClause, country } = getTrafficFilterClauses(range, rawCountry);

  if (!db) {
    return {
      range,
      country,
      totalVisits: 0,
      todayVisits: 0,
      uniqueCities: 0,
      topCity: null,
      cities: [],
      dailyVisits: buildDailySeries(range, []),
      topPages: [],
    };
  }

  try {
    await ensureSchemaAndSeed(db);

    const [totalRow, todayRow, citiesRes, dailyRes, pagesRes] = await Promise.all([
      db
        .prepare(`SELECT COUNT(*) AS cnt FROM page_visits ${whereClause}`)
        .first<{ cnt: number }>(),
      db
        .prepare(`SELECT COUNT(*) AS cnt FROM page_visits ${todayWhereClause}`)
        .first<{ cnt: number }>(),
      db
        .prepare(
          `SELECT TRIM(city) AS city, TRIM(country) AS country, COUNT(*) AS visits
           FROM page_visits
           ${whereClause}
           GROUP BY TRIM(city), TRIM(country)
           ORDER BY visits DESC
           LIMIT 25`
        )
        .all<TrafficCityItem>(),
      db
        .prepare(
          `SELECT date(visited_at) AS date, COUNT(*) AS visits
           FROM page_visits
           ${whereClause}
           GROUP BY date(visited_at)
           ORDER BY date ASC`
        )
        .all<TrafficDailyItem>(),
      db
        .prepare(
          `SELECT path, COUNT(*) AS visits
           FROM page_visits
           ${whereClause}
           GROUP BY path
           ORDER BY visits DESC
           LIMIT 10`
        )
        .all<TrafficPageItem>(),
    ]);

    const cities = (citiesRes.results || []).map((row) => ({
      city: row.city || '',
      country: row.country || '',
      visits: Number(row.visits || 0),
    }));

    const knownCities = cities.filter((c) => c.city !== '');
    const topCity = knownCities[0] || cities[0] || null;

    return {
      range,
      country,
      totalVisits: Number(totalRow?.cnt || 0),
      todayVisits: Number(todayRow?.cnt || 0),
      uniqueCities: knownCities.length,
      topCity,
      cities,
      dailyVisits: buildDailySeries(
        range,
        (dailyRes.results || []).map((r) => ({
          date: r.date,
          visits: Number(r.visits || 0),
        }))
      ),
      topPages: (pagesRes.results || []).map((p) => ({
        path: p.path,
        visits: Number(p.visits || 0),
      })),
    };
  } catch (err) {
    console.error('D1 getTrafficStats error:', err);
    return {
      range,
      country,
      totalVisits: 0,
      todayVisits: 0,
      uniqueCities: 0,
      topCity: null,
      cities: [],
      dailyVisits: buildDailySeries(range, []),
      topPages: [],
    };
  }
}

export async function getBlogPosts(
  db?: D1Database,
  options: {
    lang?: 'ar' | 'en';
    category?: string;
    limit?: number;
    publishedOnly?: boolean;
  } = {}
): Promise<BlogPost[]> {
  const { lang, category, limit, publishedOnly = true } = options;

  if (!db) {
    let posts = getDefaultBlogPosts();
    if (lang) posts = posts.filter((p) => p.lang === lang);
    if (category && category !== 'all') posts = posts.filter((p) => p.category === category);
    if (publishedOnly) posts = posts.filter((p) => p.published);
    posts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    if (limit && limit > 0) posts = posts.slice(0, limit);
    return posts;
  }

  try {
    await ensureSchemaAndSeed(db);
    const conditions: string[] = [];
    const binds: unknown[] = [];

    if (publishedOnly) {
      conditions.push('published = 1');
    }
    if (lang) {
      conditions.push('lang = ?');
      binds.push(lang);
    }
    if (category && category !== 'all') {
      conditions.push('category = ?');
      binds.push(category);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const limitClause = limit && limit > 0 ? `LIMIT ${limit}` : '';

    const query = `
      SELECT id, slug, lang, title, description, content, excerpt, cover_image, category, tags, read_time, published, featured, views, faq_json, created_at, updated_at
      FROM blog_posts
      ${whereClause}
      ORDER BY featured DESC, created_at DESC
      ${limitClause}
    `;

    const stmt = db.prepare(query);
    const result = binds.length > 0 ? await stmt.bind(...binds).all<BlogRow>() : await stmt.all<BlogRow>();

    return (result.results || []).map((row) => ({
      id: row.id,
      slug: row.slug,
      lang: (row.lang as 'ar' | 'en') || 'ar',
      title: row.title,
      description: row.description,
      content: row.content,
      excerpt: row.excerpt,
      coverImage: row.cover_image,
      category: row.category as BlogPost['category'],
      tags: row.tags ? row.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
      readTime: row.read_time,
      published: row.published === 1,
      featured: row.featured === 1,
      views: Number(row.views || 0),
      faq: parseFaqJson(row.faq_json),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  } catch (err) {
    console.error('D1 getBlogPosts error:', err);
    let posts = getDefaultBlogPosts();
    if (lang) posts = posts.filter((p) => p.lang === lang);
    if (category && category !== 'all') posts = posts.filter((p) => p.category === category);
    if (publishedOnly) posts = posts.filter((p) => p.published);
    if (limit && limit > 0) posts = posts.slice(0, limit);
    return posts;
  }
}

export async function getBlogPostBySlug(
  db: D1Database | undefined,
  slug: string,
  lang: 'ar' | 'en' = 'ar',
  publishedOnly: boolean = true
): Promise<BlogPost | null> {
  if (!db) {
    const post = getDefaultBlogPosts().find(
      (p) => p.slug === slug && p.lang === lang && (!publishedOnly || p.published !== false)
    );
    return post || null;
  }

  try {
    await ensureSchemaAndSeed(db);
    const row = await db
      .prepare(`
        SELECT id, slug, lang, title, description, content, excerpt, cover_image, category, tags, read_time, published, featured, views, faq_json, created_at, updated_at
        FROM blog_posts
        WHERE slug = ? AND lang = ?${publishedOnly ? ' AND published = 1' : ''}
        LIMIT 1
      `)
      .bind(slug, lang)
      .first<BlogRow>();

    if (!row) {
      const fallback = getDefaultBlogPosts().find(
        (p) => p.slug === slug && p.lang === lang && (!publishedOnly || p.published !== false)
      );
      return fallback || null;
    }

    return {
      id: row.id,
      slug: row.slug,
      lang: (row.lang as 'ar' | 'en') || 'ar',
      title: row.title,
      description: row.description,
      content: row.content,
      excerpt: row.excerpt,
      coverImage: row.cover_image,
      category: row.category as BlogPost['category'],
      tags: row.tags ? row.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
      readTime: row.read_time,
      published: row.published === 1,
      featured: row.featured === 1,
      views: Number(row.views || 0),
      faq: parseFaqJson(row.faq_json),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  } catch (err) {
    console.error('D1 getBlogPostBySlug error:', err);
    const fallback = getDefaultBlogPosts().find((p) => p.slug === slug && p.lang === lang);
    return fallback || null;
  }
}

export async function saveBlogPost(
  db: D1Database,
  post: Partial<BlogPost> & { title: string; slug: string; lang: 'ar' | 'en' }
): Promise<BlogPost> {
  await ensureSchemaAndSeed(db);

  const id = post.id || crypto.randomUUID();
  const slug = post.slug.trim().toLowerCase().replace(/[\s_]+/g, '-').replace(/[^a-z0-9\u0600-\u06FF-]/g, '');
  const lang = post.lang || 'ar';
  const title = post.title.trim();
  const description = post.description?.trim() || title;
  const content = post.content || '';
  const excerpt = post.excerpt?.trim() || description.slice(0, 160);
  const coverImage = post.coverImage || '/media/truck-loading-cairo.webp';
  const category = post.category || 'tips';
  const tagsStr = Array.isArray(post.tags) ? post.tags.join(', ') : (post.tags || '');
  const readTime = post.readTime || '5 دقائق';
  const published = post.published !== false ? 1 : 0;
  const featured = post.featured ? 1 : 0;
  const faqJson = JSON.stringify(post.faq || []);

  await db
    .prepare(`
      INSERT INTO blog_posts (
        id, slug, lang, title, description, content, excerpt, cover_image, category,
        tags, read_time, published, featured, views, faq_json, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      ON CONFLICT(id) DO UPDATE SET
        slug = excluded.slug,
        lang = excluded.lang,
        title = excluded.title,
        description = excluded.description,
        content = excluded.content,
        excerpt = excluded.excerpt,
        cover_image = excluded.cover_image,
        category = excluded.category,
        tags = excluded.tags,
        read_time = excluded.read_time,
        published = excluded.published,
        featured = excluded.featured,
        faq_json = excluded.faq_json,
        updated_at = CURRENT_TIMESTAMP
    `)
    .bind(
      id, slug, lang, title, description, content, excerpt, coverImage, category,
      tagsStr, readTime, published, featured, faqJson
    )
    .run();

  return {
    id,
    slug,
    lang,
    title,
    description,
    content,
    excerpt,
    coverImage,
    category: category as BlogPost['category'],
    tags: tagsStr.split(',').map((t) => t.trim()).filter(Boolean),
    readTime,
    published: published === 1,
    featured: featured === 1,
    views: post.views || 0,
    faq: post.faq || [],
    createdAt: post.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export async function deleteBlogPost(db: D1Database, id: string): Promise<boolean> {
  await ensureSchemaAndSeed(db);
  const result = await db.prepare('DELETE FROM blog_posts WHERE id = ?').bind(id).run();
  return (result.meta?.changes ?? 1) > 0;
}

export async function incrementPostViews(db?: D1Database, id?: string): Promise<void> {
  if (!db || !id) return;
  try {
    await db.prepare('UPDATE blog_posts SET views = views + 1 WHERE id = ?').bind(id).run();
  } catch (err) {
    // Non-blocking view increment
  }
}

function parseFaqJson(raw: unknown): BlogFaqItem[] {
  if (!raw || typeof raw !== 'string') return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

// ============================================================================
// Quote Requests (CRM) & Conversion / UTM Attribution
// ============================================================================

export type QuoteStatus = 'new' | 'contacted' | 'booked' | 'cancelled';
export type ConversionEventType = 'whatsapp_click' | 'tel_click' | 'quote_submit';

export interface QuoteRequest {
  id: string;
  fromLocation: string;
  toLocation: string;
  moveSize: string;
  winchNeeded: string;
  phone: string;
  moveDate: string;
  lang: string;
  pagePath: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  status: QuoteStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface UtmAttributionRow {
  utmSource: string;
  utmCampaign: string;
  visits: number;
  whatsappClicks: number;
  telClicks: number;
  quoteSubmits: number;
  totalConversions: number;
}

export interface ConversionStats {
  whatsappClicks: number;
  telClicks: number;
  quoteSubmits: number;
  totalConversions: number;
  utmBreakdown: UtmAttributionRow[];
}

interface QuoteRow {
  id: string;
  from_location: string;
  to_location: string;
  move_size: string;
  winch_needed: string;
  phone: string;
  move_date: string;
  lang: string;
  page_path: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  status: QuoteStatus;
  notes: string;
  created_at: string;
  updated_at: string;
}

function mapQuoteRow(r: QuoteRow): QuoteRequest {
  return {
    id: r.id,
    fromLocation: r.from_location,
    toLocation: r.to_location,
    moveSize: r.move_size,
    winchNeeded: r.winch_needed || '',
    phone: r.phone || '',
    moveDate: r.move_date || '',
    lang: r.lang || 'ar',
    pagePath: r.page_path || '/',
    utmSource: r.utm_source || '',
    utmMedium: r.utm_medium || '',
    utmCampaign: r.utm_campaign || '',
    status: r.status || 'new',
    notes: r.notes || '',
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export async function createQuoteRequest(
  db: D1Database,
  input: {
    fromLocation: string;
    toLocation: string;
    moveSize: string;
    winchNeeded?: string;
    phone?: string;
    moveDate?: string;
    lang?: string;
    pagePath?: string;
    utmSource?: string;
    utmMedium?: string;
    utmCampaign?: string;
  }
): Promise<QuoteRequest> {
  await ensureSchemaAndSeed(db);
  const id = `qt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  const fromLocation = String(input.fromLocation || '').trim().slice(0, 120);
  const toLocation = String(input.toLocation || '').trim().slice(0, 120);
  const moveSize = String(input.moveSize || '').trim().slice(0, 120);
  const winchNeeded = String(input.winchNeeded || '').trim().slice(0, 80);
  const phone = String(input.phone || '').trim().slice(0, 40);
  const moveDate = String(input.moveDate || '').trim().slice(0, 40);
  const lang = input.lang === 'en' ? 'en' : 'ar';
  const pagePath = String(input.pagePath || '/').trim().slice(0, 255);
  const utmSource = String(input.utmSource || '').trim().slice(0, 100);
  const utmMedium = String(input.utmMedium || '').trim().slice(0, 100);
  const utmCampaign = String(input.utmCampaign || '').trim().slice(0, 120);

  await db
    .prepare(
      `INSERT INTO quote_requests (
        id, from_location, to_location, move_size, winch_needed, phone, move_date,
        lang, page_path, utm_source, utm_medium, utm_campaign, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new')`
    )
    .bind(
      id,
      fromLocation,
      toLocation,
      moveSize,
      winchNeeded,
      phone,
      moveDate,
      lang,
      pagePath,
      utmSource,
      utmMedium,
      utmCampaign
    )
    .run();

  // Admin-only notification for the new form request (shown only in /admin)
  try {
    const notifId = `nt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    const notifBody = [fromLocation && toLocation ? `${fromLocation} ← ${toLocation}` : '', moveSize, phone].filter(Boolean).join(' • ');
    await db
      .prepare(
        `INSERT INTO admin_notifications (id, type, ref_id, title, body) VALUES (?, 'new_quote', ?, ?, ?)`
      )
      .bind(notifId, id, 'طلب تسعير جديد', notifBody.slice(0, 300))
      .run();
  } catch (err) {
    console.error('D1 create admin notification error:', err);
  }

  const row = await db.prepare('SELECT * FROM quote_requests WHERE id = ?').bind(id).first<QuoteRow>();
  if (row) return mapQuoteRow(row);

  const now = new Date().toISOString();
  return {
    id,
    fromLocation,
    toLocation,
    moveSize,
    winchNeeded,
    phone,
    moveDate,
    lang,
    pagePath,
    utmSource,
    utmMedium,
    utmCampaign,
    status: 'new',
    notes: '',
    createdAt: now,
    updatedAt: now,
  };
}

export async function getQuoteRequests(
  db?: D1Database,
  statusFilter?: string
): Promise<QuoteRequest[]> {
  if (!db) return [];
  try {
    await ensureSchemaAndSeed(db);
    const validStatus =
      statusFilter === 'new' || statusFilter === 'contacted' || statusFilter === 'booked' || statusFilter === 'cancelled'
        ? statusFilter
        : null;

    const query = validStatus
      ? db.prepare('SELECT * FROM quote_requests WHERE status = ? ORDER BY created_at DESC LIMIT 200').bind(validStatus)
      : db.prepare('SELECT * FROM quote_requests ORDER BY created_at DESC LIMIT 200');

    const { results } = await query.all<QuoteRow>();
    return (results || []).map(mapQuoteRow);
  } catch (err) {
    console.error('D1 getQuoteRequests error:', err);
    return [];
  }
}

export async function updateQuoteRequest(
  db: D1Database,
  id: string,
  updates: { status?: QuoteStatus; notes?: string }
): Promise<QuoteRequest | null> {
  await ensureSchemaAndSeed(db);
  const existing = await db.prepare('SELECT * FROM quote_requests WHERE id = ?').bind(id).first<QuoteRow>();
  if (!existing) return null;

  const status = updates.status || existing.status;
  const notes = typeof updates.notes === 'string' ? updates.notes.slice(0, 1000) : existing.notes;

  await db
    .prepare('UPDATE quote_requests SET status = ?, notes = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
    .bind(status, notes, id)
    .run();

  const updated = await db.prepare('SELECT * FROM quote_requests WHERE id = ?').bind(id).first<QuoteRow>();
  return updated ? mapQuoteRow(updated) : null;
}

export async function deleteQuoteRequest(db: D1Database, id: string): Promise<boolean> {
  await ensureSchemaAndSeed(db);
  const res = await db.prepare('DELETE FROM quote_requests WHERE id = ?').bind(id).run();
  return (res.meta?.changes ?? 1) > 0;
}

export async function recordConversionEvent(
  db: D1Database,
  event: {
    eventType: ConversionEventType;
    pagePath?: string;
    utmSource?: string;
    utmMedium?: string;
    utmCampaign?: string;
    city?: string;
    country?: string;
  }
): Promise<void> {
  try {
    await ensureSchemaAndSeed(db);
    await db
      .prepare(
        `INSERT INTO conversion_events (
          event_type, page_path, utm_source, utm_medium, utm_campaign, city, country
        ) VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        event.eventType,
        String(event.pagePath || '/').slice(0, 255),
        String(event.utmSource || '').trim().slice(0, 100),
        String(event.utmMedium || '').trim().slice(0, 100),
        String(event.utmCampaign || '').trim().slice(0, 120),
        String(event.city || '').trim().slice(0, 120),
        String(event.country || '').trim().slice(0, 16)
      )
      .run();
  } catch (err) {
    console.error('D1 recordConversionEvent error:', err);
  }
}

export async function getConversionStats(
  db?: D1Database,
  rawRange: string = '7d',
  rawCountry: string = 'EG'
): Promise<ConversionStats> {
  const empty: ConversionStats = {
    whatsappClicks: 0,
    telClicks: 0,
    quoteSubmits: 0,
    totalConversions: 0,
    utmBreakdown: [],
  };
  if (!db) return empty;

  const range: TrafficRange =
    rawRange === 'today' || rawRange === '7d' || rawRange === '30d' || rawRange === 'all' ? rawRange : '7d';

  const norm = (rawCountry || 'EG').trim().toUpperCase();
  const isCountryFiltered = norm !== 'ALL' && /^[A-Z]{2}$/.test(norm);
  const country = isCountryFiltered ? norm : 'all';

  const convConds: string[] = [];
  const visitConds: string[] = [];
  switch (range) {
    case 'today':
      convConds.push("created_at >= datetime('now', 'start of day')");
      visitConds.push("visited_at >= datetime('now', 'start of day')");
      break;
    case '7d':
      convConds.push("created_at >= datetime('now', '-6 days', 'start of day')");
      visitConds.push("visited_at >= datetime('now', '-6 days', 'start of day')");
      break;
    case '30d':
      convConds.push("created_at >= datetime('now', '-29 days', 'start of day')");
      visitConds.push("visited_at >= datetime('now', '-29 days', 'start of day')");
      break;
    default:
      break;
  }

  if (isCountryFiltered) {
    convConds.push(`UPPER(TRIM(country)) = '${country}'`);
    visitConds.push(`UPPER(TRIM(country)) = '${country}'`);
  }

  const convWhere = convConds.length > 0 ? `WHERE ${convConds.join(' AND ')}` : '';
  const visitWhere = visitConds.length > 0 ? `WHERE ${visitConds.join(' AND ')}` : '';

  try {
    await ensureSchemaAndSeed(db);

    const [typeRes, convUtmRes, visitUtmRes] = await Promise.all([
      db
        .prepare(
          `SELECT event_type, COUNT(*) AS cnt
           FROM conversion_events
           ${convWhere}
           GROUP BY event_type`
        )
        .all<{ event_type: ConversionEventType; cnt: number }>(),
      db
        .prepare(
          `SELECT
             COALESCE(NULLIF(TRIM(utm_source), ''), 'direct') AS utm_source,
             COALESCE(NULLIF(TRIM(utm_campaign), ''), '-') AS utm_campaign,
             SUM(CASE WHEN event_type = 'whatsapp_click' THEN 1 ELSE 0 END) AS whatsapp_clicks,
             SUM(CASE WHEN event_type = 'tel_click' THEN 1 ELSE 0 END) AS tel_clicks,
             SUM(CASE WHEN event_type = 'quote_submit' THEN 1 ELSE 0 END) AS quote_submits,
             COUNT(*) AS total_conversions
           FROM conversion_events
           ${convWhere}
           GROUP BY 1, 2
           ORDER BY total_conversions DESC
           LIMIT 15`
        )
        .all<{
          utm_source: string;
          utm_campaign: string;
          whatsapp_clicks: number;
          tel_clicks: number;
          quote_submits: number;
          total_conversions: number;
        }>(),
      db
        .prepare(
          `SELECT
             COALESCE(NULLIF(TRIM(utm_source), ''), 'direct') AS utm_source,
             COALESCE(NULLIF(TRIM(utm_campaign), ''), '-') AS utm_campaign,
             COUNT(*) AS visits
           FROM page_visits
           ${visitWhere}
           GROUP BY 1, 2
           ORDER BY visits DESC
           LIMIT 15`
        )
        .all<{ utm_source: string; utm_campaign: string; visits: number }>(),
    ]);

    let whatsappClicks = 0;
    let telClicks = 0;
    let quoteSubmits = 0;
    for (const row of typeRes.results || []) {
      const cnt = Number(row.cnt || 0);
      if (row.event_type === 'whatsapp_click') whatsappClicks = cnt;
      else if (row.event_type === 'tel_click') telClicks = cnt;
      else if (row.event_type === 'quote_submit') quoteSubmits = cnt;
    }

    const utmMap = new Map<string, UtmAttributionRow>();
    for (const v of visitUtmRes.results || []) {
      const key = `${v.utm_source}::${v.utm_campaign}`;
      utmMap.set(key, {
        utmSource: v.utm_source,
        utmCampaign: v.utm_campaign,
        visits: Number(v.visits || 0),
        whatsappClicks: 0,
        telClicks: 0,
        quoteSubmits: 0,
        totalConversions: 0,
      });
    }
    for (const c of convUtmRes.results || []) {
      const key = `${c.utm_source}::${c.utm_campaign}`;
      const existing = utmMap.get(key) || {
        utmSource: c.utm_source,
        utmCampaign: c.utm_campaign,
        visits: 0,
        whatsappClicks: 0,
        telClicks: 0,
        quoteSubmits: 0,
        totalConversions: 0,
      };
      existing.whatsappClicks = Number(c.whatsapp_clicks || 0);
      existing.telClicks = Number(c.tel_clicks || 0);
      existing.quoteSubmits = Number(c.quote_submits || 0);
      existing.totalConversions = Number(c.total_conversions || 0);
      utmMap.set(key, existing);
    }

    const utmBreakdown = Array.from(utmMap.values()).sort(
      (a, b) => b.totalConversions - a.totalConversions || b.visits - a.visits
    );

    return {
      whatsappClicks,
      telClicks,
      quoteSubmits,
      totalConversions: whatsappClicks + telClicks + quoteSubmits,
      utmBreakdown,
    };
  } catch (err) {
    console.error('D1 getConversionStats error:', err);
    return empty;
  }
}

// ============================================================================
// Admin Notifications (admin-only, created automatically for new quote requests)
// ============================================================================

export interface AdminNotification {
  id: string;
  type: string;
  refId: string;
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string;
}

interface NotificationRow {
  id: string;
  type: string;
  ref_id: string;
  title: string;
  body: string;
  is_read: number;
  created_at: string;
}

function mapNotificationRow(r: NotificationRow): AdminNotification {
  return {
    id: r.id,
    type: r.type || 'new_quote',
    refId: r.ref_id || '',
    title: r.title || '',
    body: r.body || '',
    isRead: r.is_read === 1,
    createdAt: r.created_at,
  };
}

export async function getAdminNotifications(
  db: D1Database,
  limit: number = 20
): Promise<{ items: AdminNotification[]; unreadCount: number }> {
  await ensureSchemaAndSeed(db);
  const safeLimit = Math.max(1, Math.min(50, Math.floor(limit) || 20));
  const [listRes, countRow] = await Promise.all([
    db
      .prepare(
        'SELECT * FROM admin_notifications ORDER BY is_read ASC, created_at DESC LIMIT ?'
      )
      .bind(safeLimit)
      .all<NotificationRow>(),
    db
      .prepare('SELECT COUNT(*) AS cnt FROM admin_notifications WHERE is_read = 0')
      .first<{ cnt: number }>(),
  ]);
  return {
    items: (listRes.results || []).map(mapNotificationRow),
    unreadCount: Number(countRow?.cnt || 0),
  };
}

export async function markNotificationRead(db: D1Database, id: string): Promise<boolean> {
  await ensureSchemaAndSeed(db);
  const res = await db
    .prepare('UPDATE admin_notifications SET is_read = 1 WHERE id = ?')
    .bind(id)
    .run();
  return (res.meta?.changes ?? 0) > 0;
}

export async function markAllNotificationsRead(db: D1Database): Promise<number> {
  await ensureSchemaAndSeed(db);
  const res = await db
    .prepare('UPDATE admin_notifications SET is_read = 1 WHERE is_read = 0')
    .run();
  return Number(res.meta?.changes ?? 0);
}
