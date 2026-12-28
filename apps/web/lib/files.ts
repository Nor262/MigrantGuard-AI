// Uploaded documents: kept on the server's disk, one folder per account.
// Sealed with AES-256-GCM when FILES_KEY is set (required in production).
// shortcut: one disk, one server; move to private object storage before running a second one.
import { createCipheriv, createDecipheriv, createHash, randomBytes, randomUUID } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

export const MAX_FILE_BYTES = 4 * 1024 * 1024;
const MAX_FILES = 200;
const ROOT = () => process.env.FILES_DIR || path.join(process.cwd(), '.data', 'files');
const SAFE = /^[\w-]{1,80}$/;

export interface StoredFile {
  name: string;
  type: string;
  data: Buffer;
}

/** The type is read from the bytes, never taken from the client. */
export function fileType(data: Buffer): string | null {
  const head = data.subarray(0, 12).toString('latin1');
  if (head.startsWith('\xff\xd8\xff')) return 'image/jpeg';
  if (head.startsWith('\x89PNG\r\n')) return 'image/png';
  if (head.startsWith('%PDF-')) return 'application/pdf';
  if (head.startsWith('RIFF') && head.slice(8) === 'WEBP') return 'image/webp';
  return null;
}

function folder(owner: string) {
  if (!SAFE.test(owner)) throw new Error('unsafe owner id');
  return path.join(ROOT(), owner);
}

const MAGIC = Buffer.from('MGF1');
const keyOf = (secret: string) => createHash('sha256').update(secret).digest();

/** `place` ties the bytes to their owner and name, so one stored file cannot stand in for another. */
function seal(data: Buffer, place: string): Buffer {
  const secret = process.env.FILES_KEY;
  if (!secret) {
    if (process.env.NODE_ENV === 'production') throw new Error('FILES_KEY is not set');
    return data;
  }
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', keyOf(secret), iv).setAAD(Buffer.from(place));
  const body = Buffer.concat([cipher.update(data), cipher.final()]);
  return Buffer.concat([MAGIC, iv, cipher.getAuthTag(), body]);
}

/** Files saved before there was a key are returned as they are. */
function open(data: Buffer, place: string): Buffer {
  if (!data.subarray(0, 4).equals(MAGIC)) return data;
  const secret = process.env.FILES_KEY;
  if (!secret) throw new Error('FILES_KEY is not set');
  const decipher = createDecipheriv('aes-256-gcm', keyOf(secret), data.subarray(4, 16))
    .setAAD(Buffer.from(place))
    .setAuthTag(data.subarray(16, 32));
  return Buffer.concat([decipher.update(data.subarray(32)), decipher.final()]);
}

/** Null when the account already holds as many files as it may. */
export async function saveFile(owner: string, file: StoredFile): Promise<string | null> {
  const dir = folder(owner);
  await mkdir(dir, { recursive: true });
  if ((await readdir(dir)).length >= MAX_FILES * 2) return null;
  const id = randomUUID();
  const meta = Buffer.from(JSON.stringify({ name: file.name, type: file.type }));
  await writeFile(path.join(dir, id), seal(file.data, `${owner}/${id}`));
  await writeFile(path.join(dir, `${id}.json`), seal(meta, `${owner}/${id}.json`));
  return id;
}

export async function loadFile(owner: string, id: string): Promise<StoredFile | null> {
  if (!SAFE.test(id)) return null;
  const dir = folder(owner);
  try {
    const stored = await readFile(path.join(dir, `${id}.json`));
    const meta = JSON.parse(open(stored, `${owner}/${id}.json`).toString('utf8')) as Omit<StoredFile, 'data'>;
    return { ...meta, data: open(await readFile(path.join(dir, id)), `${owner}/${id}`) };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
    throw error;
  }
}

/** What a ledger entry keeps about an attached file: its id, and a hash that goes into the sealed text. */
export async function attachment(owner: string, fileId: unknown): Promise<{ fileId?: string; seal: string }> {
  const id = String(fileId ?? '');
  const file = id ? await loadFile(owner, id) : null;
  if (!file) return { seal: '' };
  return { fileId: id, seal: ` · sha256 ${createHash('sha256').update(file.data).digest('hex')}` };
}
