'use client';

import { useEffect } from 'react';
import { RefreshCw } from 'lucide-react';

const RETRY_KEY = 'mg_chunk_boundary_ts';

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const isChunkError =
    /ChunkLoadError|Loading chunk .* failed|Failed to fetch dynamically imported module/i.test(
      `${error?.name ?? ''} ${error?.message ?? ''}`
    );

  useEffect(() => {
    if (!isChunkError) return;
    try {
      const last = Number(window.sessionStorage.getItem(RETRY_KEY) ?? '0');
      if (!Number.isFinite(last) || Date.now() - last > 15_000) {
        window.sessionStorage.setItem(RETRY_KEY, String(Date.now()));
        window.location.reload();
      }
    } catch {
      // Ignore storage restrictions
    }
  }, [isChunkError]);

  return (
    <div className="min-h-dvh bg-[#F3F6FC] text-[#26304D] flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-[28px] border border-[#E2E8F4] p-7 text-center space-y-4 mg-card-shadow">
        <h2 className="font-display text-xl font-extrabold text-[#26304D]">
          {isChunkError ? 'Đang đồng bộ phiên bản mới' : 'Đã xảy ra sự cố tạm thời'}
        </h2>
        <p className="text-sm text-[#6B7794] leading-relaxed">
          {isChunkError
            ? 'Tài nguyên ứng dụng vừa được cập nhật. Hãy tải lại trang để tiếp tục.'
            : 'Vui lòng thử tải lại giao diện để tiếp tục sử dụng MigrantGuard AI.'}
        </p>
        <div className="flex items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-5 py-2.5 rounded-2xl bg-[#2B3656] text-white text-xs font-bold inline-flex items-center gap-2 hover:opacity-95 transition"
          >
            <RefreshCw size={14} aria-hidden="true" />
            <span>Tải lại trang</span>
          </button>
          {!isChunkError && (
            <button
              type="button"
              onClick={() => reset()}
              className="px-4 py-2.5 rounded-2xl border border-[#D5DDEE] text-xs font-semibold text-[#2B3656] hover:bg-[#EFF4FE] transition"
            >
              Thử lại
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
