// The signed-in account's profile picture: read it, replace it, or remove it (`image: null`).
import { cloudinaryConfig, deleteAvatar, isAvatarImage, uploadAvatar } from '@/lib/avatar';
import { jsonResponse } from '@/lib/api-helpers';
import { ApiError, defineRoute, readJson } from '@/lib/http/route';
import { checkRateLimit } from '@/lib/server-store';

const SIGNED_IN = { signIn: 'Cần đăng nhập.' } as const;

export const GET = defineRoute(SIGNED_IN, ({ store, session }) => {
  const account = store.accounts.find((a) => a.id === session.sub);
  return jsonResponse({ url: account?.avatarUrl ?? null, enabled: Boolean(cloudinaryConfig()) });
});

export const POST = defineRoute(SIGNED_IN, async ({ req, store, session }) => {
  const config = cloudinaryConfig();
  if (!config) throw new ApiError(503, 'Máy chủ chưa cấu hình nơi lưu ảnh.');
  const account = store.accounts.find((a) => a.id === session.sub);
  if (!account) throw new ApiError(404, 'Không tìm thấy tài khoản.');
  if (!checkRateLimit(`avatar:${session.sub}`, 5, 60_000).allowed)
    throw new ApiError(429, 'Bạn đổi ảnh quá nhanh. Thử lại sau một phút.');

  const { image } = await readJson(req, 5 * 1024 * 1024);
  if (image !== null && !isAvatarImage(image))
    throw new ApiError(400, 'Chọn ảnh JPEG, PNG hoặc WebP dưới 3 MB.');
  try {
    if (image === null) {
      await deleteAvatar(config, session.sub);
      delete account.avatarUrl;
    } else account.avatarUrl = await uploadAvatar(config, session.sub, image);
  } catch (error) {
    console.error('[avatar]', error instanceof Error ? error.message : error);
    throw new ApiError(502, 'Không lưu được ảnh lên máy chủ ảnh. Thử lại sau.');
  }
  return jsonResponse({ url: account.avatarUrl ?? null, enabled: true });
});
