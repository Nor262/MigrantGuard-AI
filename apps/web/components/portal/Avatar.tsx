// The profile picture.
import type { useAvatar } from './useAvatar';

type Picture = ReturnType<typeof useAvatar>;

export function AvatarImage({ picture, initials }: { picture: Picture; initials?: string }) {
  return picture.url ? (
    // eslint-disable-next-line @next/next/no-img-element -- Cloudinary already sizes it.
    <img src={picture.url} alt="" className="size-9 shrink-0 rounded-full object-cover" />
  ) : (
    <span className="grid place-items-center size-9 shrink-0 rounded-full bg-gradient-to-br from-[#5B84BF] to-[#C98BA6] text-white text-xs font-bold">
      {initials}
    </span>
  );
}
