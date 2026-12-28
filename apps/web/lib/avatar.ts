// Profile pictures on Cloudinary, through its signed upload API. Off unless CLOUDINARY_URL is set.
import crypto from 'node:crypto';

export const MAX_AVATAR_BYTES = 3 * 1024 * 1024;

/** `cloudinary://<api_key>:<api_secret>@<cloud_name>`, as the Cloudinary console shows it. */
export function cloudinaryConfig(url = process.env.CLOUDINARY_URL) {
  const found = /^cloudinary:\/\/(\d+):([\w-]+)@([\w-]+)$/.exec(url?.trim() ?? '');
  return found ? { key: found[1]!, secret: found[2]!, cloud: found[3]! } : null;
}
type Config = NonNullable<ReturnType<typeof cloudinaryConfig>>;

/** Cloudinary's signature: the parameters sorted by name, then the secret, hashed. */
export const sign = (params: Record<string, string>, secret: string) =>
  crypto
    .createHash('sha1')
    .update(
      Object.keys(params)
        .sort()
        .map((k) => `${k}=${params[k]}`)
        .join('&') + secret,
    )
    .digest('hex');

/** A JPEG, PNG or WebP data URL whose bytes match its label and fit the limit. */
export function isAvatarImage(image: unknown): image is string {
  if (typeof image !== 'string') return false;
  const found = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(image);
  if (!found) return false;
  const bytes = Buffer.from(found[2]!, 'base64');
  if (bytes.length > MAX_AVATAR_BYTES) return false;
  const hex = bytes.subarray(0, 12).toString('hex');
  if (found[1] === 'jpeg') return hex.startsWith('ffd8ff');
  if (found[1] === 'png') return hex.startsWith('89504e470d0a1a0a');
  return hex.startsWith('52494646') && hex.slice(16) === '57454250';
}

async function send(
  config: Config,
  action: 'upload' | 'destroy',
  params: Record<string, string>,
  file?: string,
) {
  const signed = { ...params, timestamp: String(Math.floor(Date.now() / 1000)) };
  const form = new URLSearchParams({
    ...signed,
    api_key: config.key,
    signature: sign(signed, config.secret),
  });
  if (file) form.set('file', file);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${config.cloud}/image/${action}`, {
    method: 'POST',
    body: form,
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`Cloudinary ${action}: HTTP ${res.status}`);
  return (await res.json()) as { secure_url?: string };
}

// The address is public to whoever has it, so it must not be guessable from the account id.
const publicId = (config: Config, userId: string) =>
  `avatars/${crypto.createHmac('sha256', config.secret).update(userId).digest('hex').slice(0, 32)}`;

export async function uploadAvatar(config: Config, userId: string, image: string): Promise<string> {
  const params = {
    public_id: publicId(config, userId),
    overwrite: 'true',
    invalidate: 'true',
    // Applied before storing: shrinks the photo and drops its metadata, such as the GPS position.
    transformation: 'c_limit,w_512,h_512',
  };
  const { secure_url } = await send(config, 'upload', params, image);
  if (!secure_url) throw new Error('Cloudinary upload: no address returned');
  return secure_url.replace('/upload/', '/upload/c_fill,g_face,w_256,h_256/');
}

export async function deleteAvatar(config: Config, userId: string): Promise<void> {
  await send(config, 'destroy', { public_id: publicId(config, userId), invalidate: 'true' });
}
