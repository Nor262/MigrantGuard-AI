/** Shown while records are on their way: the workspace's outline shimmering behind the shield. */
export function DataLoader({ label }: { label: string }) {
  return (
    <div className="flex min-h-dvh bg-[#F3F6FC]" role="status" aria-live="polite">
      <div
        className="hidden w-[200px] shrink-0 space-y-3 bg-[linear-gradient(180deg,#2B3656,#46598C)] p-4 lg:block"
        aria-hidden="true"
      >
        {Array.from({ length: 9 }, (_, i) => (
          <div key={i} className="mg-skel mg-skel-dark h-6" />
        ))}
      </div>
      <div className="relative min-w-0 flex-1 p-4 sm:p-7">
        <div className="space-y-5" aria-hidden="true">
          <div className="mg-skel h-8 w-56 max-w-full" />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="mg-skel h-28 rounded-2xl" />
            ))}
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="mg-skel h-48 rounded-2xl" />
            <div className="mg-skel h-48 rounded-2xl" />
          </div>
          <div className="mg-skel h-32 rounded-2xl" />
        </div>
        <div className="absolute inset-0 grid place-items-center p-4">
          <div className="flex flex-col items-center gap-3">
            <span className="relative grid size-[72px] place-items-center">
              <span className="mg-ring absolute inset-0 rounded-full" aria-hidden="true" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/mg-logo.png" alt="" className="mg-breathe size-10" />
            </span>
            <p className="text-center text-sm font-semibold text-[#2B3656]">{label}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
