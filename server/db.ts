import fs from 'node:fs';
import path from 'node:path';
import { DEFAULT_SEED_FRAMES } from './seed.ts';
import { openSqlite, type SqliteConnection, type SqlParam } from './sqlite.ts';
import type {
  CreateFramePayload,
  FrameRecord,
  FrameSlot,
  UpdateFramePayload,
} from './types.ts';

export interface FrameBinaryAsset {
  buffer: Buffer;
  mime: string;
}

export interface FrameRepository {
  dbPath: string;
  uploadsDir: string;
  listFrames(options?: { includeInactive?: boolean; category?: string }): FrameRecord[];
  getFrameById(id: string): FrameRecord | undefined;
  getFrameBinary(id: string, kind: 'image' | 'source'): FrameBinaryAsset | undefined;
  createFrame(
    payload: CreateFramePayload,
    binaries?: { image?: FrameBinaryAsset; source?: FrameBinaryAsset }
  ): FrameRecord;
  updateFrame(
    id: string,
    payload: UpdateFramePayload,
    binaries?: { image?: FrameBinaryAsset; source?: FrameBinaryAsset }
  ): FrameRecord | undefined;
  deleteFrame(id: string): boolean;
  reorderFrames(orderedIds: string[]): FrameRecord[];
  resetDefaultFrames(): FrameRecord[];
  countFrames(): { total: number; active: number };
  close(): void;
}

export class FrameConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'FrameConflictError';
  }
}

const FRAME_METADATA_COLUMNS = `
  id, name, subtitle, category, photo_count,
  image_url, source_image_url, chroma_enabled, chroma_tolerance,
  slots_json, image_width, image_height,
  is_active, sort_order, created_at, updated_at,
  (CASE WHEN image_blob IS NOT NULL AND length(image_blob) > 0 THEN 1 ELSE 0 END) AS has_image_blob,
  (CASE WHEN source_blob IS NOT NULL AND length(source_blob) > 0 THEN 1 ELSE 0 END) AS has_source_blob
`;

function parseSlotsJson(raw: unknown): FrameSlot[] {
  if (typeof raw !== 'string' || raw.trim().length === 0) {
    return [];
  }
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as FrameSlot[]) : [];
  } catch {
    return [];
  }
}

function versionStamp(updatedAt: string): string {
  return encodeURIComponent(updatedAt.replace(/[^0-9A-Za-z]/g, ''));
}

function mapRowToFrame(row: Record<string, unknown>): FrameRecord {
  const id = String(row.id);
  const updatedAt = String(row.updated_at);
  const stamp = versionStamp(updatedAt);
  const hasImageBlob = Number(row.has_image_blob ?? 0) === 1;
  const hasSourceBlob = Number(row.has_source_blob ?? 0) === 1;
  const rawImageUrl = String(row.image_url ?? '');
  const rawSourceUrl = String(row.source_image_url ?? '');

  const imageUrl = hasImageBlob
    ? `/api/frames/${encodeURIComponent(id)}/image?v=${stamp}`
    : rawImageUrl;
  const sourceImageUrl = hasSourceBlob
    ? `/api/frames/${encodeURIComponent(id)}/source?v=${stamp}`
    : rawSourceUrl;

  return {
    id,
    name: String(row.name),
    subtitle: String(row.subtitle),
    category: String(row.category || 'classic'),
    photoCount: Number(row.photo_count),
    imageUrl,
    sourceImageUrl,
    chromaEnabled: Number(row.chroma_enabled ?? 1) === 1,
    chromaTolerance: Number(row.chroma_tolerance ?? 45),
    slots: parseSlotsJson(row.slots_json),
    imageWidth: Number(row.image_width ?? 0),
    imageHeight: Number(row.image_height ?? 0),
    isActive: Number(row.is_active) === 1,
    sortOrder: Number(row.sort_order),
    createdAt: String(row.created_at),
    updatedAt,
  };
}

function slugifyName(name: string): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || 'custom-frame';
}

function runInTransaction<T>(conn: SqliteConnection, fn: () => T): T {
  conn.exec('BEGIN IMMEDIATE');
  try {
    const result = fn();
    conn.exec('COMMIT');
    return result;
  } catch (err) {
    try {
      conn.exec('ROLLBACK');
    } catch {
      // Ignore rollback failure if transaction already aborted
    }
    throw err;
  }
}

const CREATE_FRAMES_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS frames (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    subtitle TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'classic',
    photo_count INTEGER NOT NULL CHECK (photo_count BETWEEN 1 AND 8),
    image_url TEXT NOT NULL DEFAULT '',
    source_image_url TEXT NOT NULL DEFAULT '',
    chroma_enabled INTEGER NOT NULL DEFAULT 1,
    chroma_tolerance INTEGER NOT NULL DEFAULT 45,
    slots_json TEXT NOT NULL DEFAULT '[]',
    image_width INTEGER NOT NULL DEFAULT 0,
    image_height INTEGER NOT NULL DEFAULT 0,
    image_blob BLOB,
    image_mime TEXT NOT NULL DEFAULT 'image/png',
    source_blob BLOB,
    source_mime TEXT NOT NULL DEFAULT 'image/png',
    is_active INTEGER NOT NULL DEFAULT 1,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`;

function migrateSchema(conn: SqliteConnection): void {
  const columns = conn.prepare(`PRAGMA table_info(frames)`).all();
  if (columns.length === 0) return;

  const colNames = new Set(columns.map((c) => String(c.name)));
  const hasLegacyProceduralColumns =
    colNames.has('variant') ||
    colNames.has('background') ||
    colNames.has('accent') ||
    colNames.has('aspect_ratio') ||
    colNames.has('footer_text');

  if (hasLegacyProceduralColumns) {
    const hasImageBlob = colNames.has('image_blob');
    const hasSourceBlob = colNames.has('source_blob');
    const hasImageUrl = colNames.has('image_url');
    const hasSourceUrl = colNames.has('source_image_url');
    const hasCategory = colNames.has('category');
    const hasChromaEnabled = colNames.has('chroma_enabled');
    const hasChromaTol = colNames.has('chroma_tolerance');
    const hasSlotsJson = colNames.has('slots_json');
    const hasImgW = colNames.has('image_width');
    const hasImgH = colNames.has('image_height');

    runInTransaction(conn, () => {
      conn.exec(`
        CREATE TABLE frames_v2 (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          subtitle TEXT NOT NULL,
          category TEXT NOT NULL DEFAULT 'classic',
          photo_count INTEGER NOT NULL CHECK (photo_count BETWEEN 1 AND 8),
          image_url TEXT NOT NULL DEFAULT '',
          source_image_url TEXT NOT NULL DEFAULT '',
          chroma_enabled INTEGER NOT NULL DEFAULT 1,
          chroma_tolerance INTEGER NOT NULL DEFAULT 45,
          slots_json TEXT NOT NULL DEFAULT '[]',
          image_width INTEGER NOT NULL DEFAULT 0,
          image_height INTEGER NOT NULL DEFAULT 0,
          image_blob BLOB,
          image_mime TEXT NOT NULL DEFAULT 'image/png',
          source_blob BLOB,
          source_mime TEXT NOT NULL DEFAULT 'image/png',
          is_active INTEGER NOT NULL DEFAULT 1,
          sort_order INTEGER NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          updated_at TEXT NOT NULL DEFAULT (datetime('now'))
        );
      `);

      const imgUrlExpr = hasImageUrl ? `COALESCE(image_url, '')` : `''`;
      const srcUrlExpr = hasSourceUrl ? `COALESCE(source_image_url, '')` : `''`;
      const imgBlobExpr = hasImageBlob ? `image_blob` : `NULL`;
      const srcBlobExpr = hasSourceBlob ? `source_blob` : `NULL`;
      const filterExpr = hasImageBlob
        ? `(image_blob IS NOT NULL AND length(image_blob) > 0) OR (${imgUrlExpr} != '')`
        : `(${imgUrlExpr} != '')`;

      conn.exec(`
        INSERT INTO frames_v2 (
          id, name, subtitle, category, photo_count,
          image_url, source_image_url, chroma_enabled, chroma_tolerance,
          slots_json, image_width, image_height,
          image_blob, image_mime, source_blob, source_mime,
          is_active, sort_order, created_at, updated_at
        )
        SELECT
          id, name, subtitle,
          ${hasCategory ? "COALESCE(NULLIF(TRIM(category), ''), 'classic')" : "'classic'"},
          photo_count,
          ${imgUrlExpr},
          ${srcUrlExpr},
          ${hasChromaEnabled ? 'COALESCE(chroma_enabled, 1)' : '1'},
          ${hasChromaTol ? 'COALESCE(chroma_tolerance, 45)' : '45'},
          ${hasSlotsJson ? "COALESCE(slots_json, '[]')" : "'[]'"},
          ${hasImgW ? 'COALESCE(image_width, 0)' : '0'},
          ${hasImgH ? 'COALESCE(image_height, 0)' : '0'},
          ${imgBlobExpr},
          ${colNames.has('image_mime') ? "COALESCE(image_mime, 'image/png')" : "'image/png'"},
          ${srcBlobExpr},
          ${colNames.has('source_mime') ? "COALESCE(source_mime, 'image/png')" : "'image/png'"},
          is_active, sort_order, created_at, updated_at
        FROM frames
        WHERE ${filterExpr};
      `);

      conn.exec(`DROP TABLE frames;`);
      conn.exec(`ALTER TABLE frames_v2 RENAME TO frames;`);
    });
    return;
  }

  // Add category column cleanly to existing upload-only databases
  if (!colNames.has('category')) {
    runInTransaction(conn, () => {
      conn.exec(`ALTER TABLE frames ADD COLUMN category TEXT NOT NULL DEFAULT 'classic';`);
      conn.exec(
        `UPDATE frames SET category = 'y2k' WHERE id = 'cyber-greenscreen-4shot' AND category = 'classic';`
      );
    });
  }
}

function detectMimeFromExt(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.webp') return 'image/webp';
  return 'image/png';
}

function readLocalAssetFromUrl(url: string, uploadsDir: string): FrameBinaryAsset | undefined {
  const cleanUrl = url.split('?')[0].trim();
  if (!cleanUrl) return undefined;

  let diskPath: string | null = null;
  if (cleanUrl.startsWith('/uploads/')) {
    const fileName = path.basename(cleanUrl.slice('/uploads/'.length));
    if (fileName) diskPath = path.join(uploadsDir, fileName);
  } else if (cleanUrl.startsWith('/samples/')) {
    const fileName = path.basename(cleanUrl.slice('/samples/'.length));
    if (fileName) diskPath = path.resolve(process.cwd(), 'public', 'samples', fileName);
  }

  if (!diskPath || !fs.existsSync(diskPath)) {
    return undefined;
  }

  return {
    buffer: fs.readFileSync(diskPath),
    mime: detectMimeFromExt(diskPath),
  };
}

export function resolveDefaultDbPath(): string {
  if (process.env.DB_PATH && process.env.DB_PATH.trim().length > 0) {
    return process.env.DB_PATH.trim();
  }
  return path.resolve(process.cwd(), 'data', 'brutal-booth.sqlite');
}

export function resolveDefaultUploadsDir(dbPath: string): string {
  if (dbPath !== ':memory:') {
    return path.resolve(path.dirname(dbPath), 'uploads');
  }
  return path.resolve(process.cwd(), 'data', 'uploads');
}

export function createFrameDatabase(
  dbPath: string = resolveDefaultDbPath(),
  options: { uploadsDir?: string } = {}
): FrameRepository {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const uploadsDir = options.uploadsDir ?? resolveDefaultUploadsDir(dbPath);
  const conn = openSqlite(dbPath);

  if (dbPath !== ':memory:') {
    conn.exec('PRAGMA journal_mode = WAL;');
  }
  conn.exec('PRAGMA busy_timeout = 5000;');
  conn.exec('PRAGMA foreign_keys = ON;');

  conn.exec(CREATE_FRAMES_TABLE_SQL);
  migrateSchema(conn);

  conn.exec(`
    CREATE INDEX IF NOT EXISTS idx_frames_active_sort
      ON frames (is_active, sort_order, created_at);

    CREATE INDEX IF NOT EXISTS idx_frames_category
      ON frames (category);

    CREATE TABLE IF NOT EXISTS app_meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  const insertFrameStmt = conn.prepare(`
    INSERT INTO frames (
      id, name, subtitle, category, photo_count,
      image_url, source_image_url, chroma_enabled, chroma_tolerance,
      slots_json, image_width, image_height,
      image_blob, image_mime, source_blob, source_mime,
      is_active, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const seedDefaults = () => {
    for (const frame of DEFAULT_SEED_FRAMES) {
      const overlayBuf = fs.existsSync(frame.overlayDiskPath)
        ? fs.readFileSync(frame.overlayDiskPath)
        : null;
      const sourceBuf = fs.existsSync(frame.sourceDiskPath)
        ? fs.readFileSync(frame.sourceDiskPath)
        : null;

      insertFrameStmt.run(
        frame.id,
        frame.name,
        frame.subtitle ?? `${frame.photoCount} SHOTS`,
        frame.category,
        frame.photoCount,
        `/api/frames/${frame.id}/image`,
        sourceBuf ? `/api/frames/${frame.id}/source` : '',
        frame.chromaEnabled === false ? 0 : 1,
        frame.chromaTolerance ?? 45,
        JSON.stringify(frame.slots ?? []),
        frame.imageWidth ?? 0,
        frame.imageHeight ?? 0,
        overlayBuf ? new Uint8Array(overlayBuf) : null,
        'image/png',
        sourceBuf ? new Uint8Array(sourceBuf) : null,
        'image/png',
        frame.isActive === false ? 0 : 1,
        frame.sortOrder
      );
    }
    conn
      .prepare(
        `INSERT INTO app_meta (key, value) VALUES ('initial_seed_done', '1')
         ON CONFLICT(key) DO UPDATE SET value = '1'`
      )
      .run();
  };

  const metaRow = conn
    .prepare(`SELECT value FROM app_meta WHERE key = 'initial_seed_done'`)
    .get();
  const countRow = conn.prepare(`SELECT COUNT(*) AS count FROM frames`).get();
  const totalCount = Number(countRow?.count ?? 0);

  if (!metaRow && totalCount === 0) {
    runInTransaction(conn, seedDefaults);
  }

  const getByIdStmt = conn.prepare(`SELECT ${FRAME_METADATA_COLUMNS} FROM frames WHERE id = ?`);

  function generateUniqueSlug(name: string): string {
    const base = slugifyName(name);
    let candidate = base;
    let suffix = 2;
    while (getByIdStmt.get(candidate)) {
      candidate = `${base}-${suffix}`;
      suffix += 1;
    }
    return candidate;
  }

  function getBinaryById(id: string, kind: 'image' | 'source'): FrameBinaryAsset | undefined {
    const row = conn
      .prepare(
        kind === 'image'
          ? `SELECT image_blob AS blob, image_mime AS mime, image_url AS url FROM frames WHERE id = ?`
          : `SELECT source_blob AS blob, source_mime AS mime, source_image_url AS url FROM frames WHERE id = ?`
      )
      .get(id);

    if (!row) return undefined;

    if (row.blob instanceof Uint8Array && row.blob.byteLength > 0) {
      return {
        buffer: Buffer.from(row.blob),
        mime: String(row.mime || 'image/png'),
      };
    }

    if (typeof row.url === 'string' && row.url.length > 0 && !row.url.startsWith('/api/frames/')) {
      return readLocalAssetFromUrl(row.url, uploadsDir);
    }

    return undefined;
  }

  function resolveBinaryFromUrl(url: string): FrameBinaryAsset | undefined {
    const cleanUrl = url.split('?')[0].trim();
    const apiMatch = /^\/api\/frames\/([^/]+)\/(image|source)$/.exec(cleanUrl);
    if (apiMatch) {
      return getBinaryById(decodeURIComponent(apiMatch[1]), apiMatch[2] as 'image' | 'source');
    }
    return readLocalAssetFromUrl(cleanUrl, uploadsDir);
  }

  return {
    dbPath,
    uploadsDir,

    listFrames(options = {}) {
      const { includeInactive = false, category = 'all' } = options;
      const conditions: string[] = [];
      const params: SqlParam[] = [];

      if (!includeInactive) {
        conditions.push('is_active = 1');
      }
      if (category && category !== 'all') {
        conditions.push('category = ?');
        params.push(category.toLowerCase());
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      const rows = conn
        .prepare(
          `SELECT ${FRAME_METADATA_COLUMNS} FROM frames ${whereClause} ORDER BY sort_order ASC, datetime(created_at) ASC, id ASC`
        )
        .all(...params);

      return rows.map(mapRowToFrame);
    },

    getFrameById(id) {
      const row = getByIdStmt.get(id);
      return row ? mapRowToFrame(row) : undefined;
    },

    getFrameBinary(id, kind) {
      return getBinaryById(id, kind);
    },

    createFrame(payload, binaries = {}) {
      return runInTransaction(conn, () => {
        let frameId = payload.id?.trim();
        if (frameId) {
          if (getByIdStmt.get(frameId)) {
            throw new FrameConflictError(`Frame with id "${frameId}" already exists.`);
          }
        } else {
          frameId = generateUniqueSlug(payload.name);
        }

        const maxRow = conn
          .prepare(`SELECT COALESCE(MAX(sort_order), 0) AS max_order FROM frames`)
          .get();
        const nextSortOrder =
          payload.sortOrder !== undefined ? payload.sortOrder : Number(maxRow?.max_order ?? 0) + 1;

        const subtitle =
          payload.subtitle && payload.subtitle.trim().length > 0
            ? payload.subtitle.trim().toUpperCase()
            : `${payload.photoCount} SHOTS`;
        const category = (payload.category ?? 'classic').trim().toLowerCase() || 'classic';

        const rawImageUrl = (payload.imageUrl ?? '').trim();
        const rawSourceUrl = (payload.sourceImageUrl ?? '').trim();
        const imageBinary =
          binaries.image ?? (rawImageUrl ? resolveBinaryFromUrl(rawImageUrl) : undefined);
        const sourceBinary =
          binaries.source ??
          (rawSourceUrl ? resolveBinaryFromUrl(rawSourceUrl) : undefined);

        const storedImageUrl = imageBinary ? `/api/frames/${frameId}/image` : rawImageUrl;
        const storedSourceUrl = sourceBinary ? `/api/frames/${frameId}/source` : rawSourceUrl;

        insertFrameStmt.run(
          frameId,
          payload.name.trim(),
          subtitle,
          category,
          payload.photoCount,
          storedImageUrl,
          storedSourceUrl,
          payload.chromaEnabled === false ? 0 : 1,
          payload.chromaTolerance ?? 45,
          JSON.stringify(payload.slots ?? []),
          payload.imageWidth ?? 0,
          payload.imageHeight ?? 0,
          imageBinary ? new Uint8Array(imageBinary.buffer) : null,
          imageBinary?.mime ?? 'image/png',
          sourceBinary ? new Uint8Array(sourceBinary.buffer) : null,
          sourceBinary?.mime ?? 'image/png',
          payload.isActive === false ? 0 : 1,
          nextSortOrder
        );

        const created = getByIdStmt.get(frameId);
        if (!created) {
          throw new Error('Failed to load newly created frame');
        }
        return mapRowToFrame(created);
      });
    },

    updateFrame(id, payload, binaries = {}) {
      return runInTransaction(conn, () => {
        const existingRow = conn.prepare(`SELECT * FROM frames WHERE id = ?`).get(id);
        if (!existingRow) {
          return undefined;
        }
        const existing = mapRowToFrame(existingRow);

        const nextName = payload.name !== undefined ? payload.name.trim() : existing.name;
        const nextCategory =
          payload.category !== undefined
            ? payload.category.trim().toLowerCase() || existing.category
            : existing.category;
        const nextPhotoCount = payload.photoCount ?? existing.photoCount;
        const nextSubtitle =
          payload.subtitle !== undefined
            ? payload.subtitle.trim().length > 0
              ? payload.subtitle.trim().toUpperCase()
              : `${nextPhotoCount} SHOTS`
            : existing.subtitle;

        let nextImageBlob =
          existingRow.image_blob instanceof Uint8Array ? existingRow.image_blob : null;
        let nextImageMime = String(existingRow.image_mime ?? 'image/png');
        let nextImageUrl = String(existingRow.image_url ?? '');

        if (binaries.image) {
          nextImageBlob = new Uint8Array(binaries.image.buffer);
          nextImageMime = binaries.image.mime;
          nextImageUrl = `/api/frames/${id}/image`;
        } else if (payload.imageUrl !== undefined) {
          const incoming = payload.imageUrl.trim();
          if (incoming === '') {
            nextImageBlob = null;
            nextImageUrl = '';
          } else if (!incoming.startsWith('/api/frames/')) {
            const loaded = resolveBinaryFromUrl(incoming);
            if (loaded) {
              nextImageBlob = new Uint8Array(loaded.buffer);
              nextImageMime = loaded.mime;
              nextImageUrl = `/api/frames/${id}/image`;
            } else {
              nextImageBlob = null;
              nextImageUrl = incoming;
            }
          }
        }

        let nextSourceBlob =
          existingRow.source_blob instanceof Uint8Array ? existingRow.source_blob : null;
        let nextSourceMime = String(existingRow.source_mime ?? 'image/png');
        let nextSourceUrl = String(existingRow.source_image_url ?? '');

        if (binaries.source) {
          nextSourceBlob = new Uint8Array(binaries.source.buffer);
          nextSourceMime = binaries.source.mime;
          nextSourceUrl = `/api/frames/${id}/source`;
        } else if (payload.sourceImageUrl !== undefined) {
          const incomingSrc = payload.sourceImageUrl.trim();
          if (incomingSrc === '') {
            nextSourceBlob = null;
            nextSourceUrl = '';
          } else if (!incomingSrc.startsWith('/api/frames/')) {
            const loadedSrc = resolveBinaryFromUrl(incomingSrc);
            if (loadedSrc) {
              nextSourceBlob = new Uint8Array(loadedSrc.buffer);
              nextSourceMime = loadedSrc.mime;
              nextSourceUrl = `/api/frames/${id}/source`;
            } else {
              nextSourceBlob = null;
              nextSourceUrl = incomingSrc;
            }
          }
        }

        conn
          .prepare(
            `UPDATE frames SET
              name = ?,
              subtitle = ?,
              category = ?,
              photo_count = ?,
              image_url = ?,
              source_image_url = ?,
              chroma_enabled = ?,
              chroma_tolerance = ?,
              slots_json = ?,
              image_width = ?,
              image_height = ?,
              image_blob = ?,
              image_mime = ?,
              source_blob = ?,
              source_mime = ?,
              is_active = ?,
              sort_order = ?,
              updated_at = datetime('now')
            WHERE id = ?`
          )
          .run(
            nextName,
            nextSubtitle,
            nextCategory,
            nextPhotoCount,
            nextImageUrl,
            nextSourceUrl,
            (payload.chromaEnabled ?? existing.chromaEnabled) ? 1 : 0,
            payload.chromaTolerance ?? existing.chromaTolerance,
            JSON.stringify(payload.slots ?? existing.slots),
            payload.imageWidth ?? existing.imageWidth,
            payload.imageHeight ?? existing.imageHeight,
            nextImageBlob,
            nextImageMime,
            nextSourceBlob,
            nextSourceMime,
            (payload.isActive ?? existing.isActive) ? 1 : 0,
            payload.sortOrder ?? existing.sortOrder,
            id
          );

        const updated = getByIdStmt.get(id);
        return updated ? mapRowToFrame(updated) : undefined;
      });
    },

    deleteFrame(id) {
      const result = conn.prepare(`DELETE FROM frames WHERE id = ?`).run(id);
      return Number(result.changes) > 0;
    },

    reorderFrames(orderedIds) {
      return runInTransaction(conn, () => {
        const updateStmt = conn.prepare(
          `UPDATE frames SET sort_order = ?, updated_at = datetime('now') WHERE id = ?`
        );
        orderedIds.forEach((id, index) => {
          updateStmt.run(index + 1, id);
        });

        const allRows = conn
          .prepare(`SELECT id FROM frames ORDER BY sort_order ASC, datetime(created_at) ASC, id ASC`)
          .all();
        const orderedSet = new Set(orderedIds);
        let tailOrder = orderedIds.length + 1;
        for (const row of allRows) {
          const rowId = String(row.id);
          if (!orderedSet.has(rowId)) {
            updateStmt.run(tailOrder, rowId);
            tailOrder += 1;
          }
        }

        return conn
          .prepare(
            `SELECT ${FRAME_METADATA_COLUMNS} FROM frames ORDER BY sort_order ASC, datetime(created_at) ASC, id ASC`
          )
          .all()
          .map(mapRowToFrame);
      });
    },

    resetDefaultFrames() {
      return runInTransaction(conn, () => {
        conn.exec(`DELETE FROM frames;`);
        seedDefaults();
        return conn
          .prepare(`SELECT ${FRAME_METADATA_COLUMNS} FROM frames ORDER BY sort_order ASC, id ASC`)
          .all()
          .map(mapRowToFrame);
      });
    },

    countFrames() {
      const row = conn
        .prepare(
          `SELECT COUNT(*) AS total,
                  COALESCE(SUM(CASE WHEN is_active = 1 THEN 1 ELSE 0 END), 0) AS active
           FROM frames`
        )
        .get();
      return {
        total: Number(row?.total ?? 0),
        active: Number(row?.active ?? 0),
      };
    },

    close() {
      conn.close();
    },
  };
}
