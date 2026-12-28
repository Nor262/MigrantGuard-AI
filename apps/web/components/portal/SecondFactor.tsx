'use client';

// Turning two-step sign-in on and off for the signed-in account.
import { useEffect, useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { remote } from '@/lib/client/portal-remote';

export function SecondFactor({ onClose }: { onClose: () => void }) {
  const [state, setState] = useState<Awaited<ReturnType<typeof remote.secondFactor>>>();
  const [code, setCode] = useState('');
  const [failure, setFailure] = useState('');

  const run = async (step: Parameters<typeof remote.secondFactor>[0]) => {
    setFailure('');
    try {
      setState(await remote.secondFactor(step, code));
      setCode('');
    } catch (error) {
      setFailure(error instanceof Error ? error.message : 'Không kết nối được máy chủ');
    }
  };

  useEffect(() => {
    remote.secondFactor('status').then(setState, (error: Error) => setFailure(error.message));
  }, []);

  const asking = state?.enabled || Boolean(state?.secret);
  return (
    <Modal open onClose={onClose} title="Xác thực hai lớp">
      {state && <p className="text-sm">{state.enabled ? 'Đang bật.' : 'Đang tắt.'}</p>}
      {state?.secret && (
        <div className="space-y-2 text-sm">
          <p>Thêm khóa này vào ứng dụng xác thực (Google Authenticator, Microsoft Authenticator…):</p>
          <p className="select-all break-all rounded-xl bg-[#F3F6FC] p-3 font-mono">{state.secret}</p>
          <a className="font-semibold text-[#2F5A94]" href={state.uri}>
            Mở ứng dụng xác thực
          </a>
        </div>
      )}
      {asking && (
        <label className="block text-sm font-semibold">
          Mã 6 chữ số
          <input
            className="mg-field mt-1 h-[42px] w-full rounded-xl border border-[#DDE4EF] px-3 font-mono"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
        </label>
      )}
      {failure && (
        <p role="alert" className="text-sm text-[#9B2C3F]">
          {failure}
        </p>
      )}
      {state && (
        <button
          type="button"
          className="mg-btn-primary h-[42px] w-full rounded-xl text-sm font-semibold text-white"
          onClick={() => void run(state.enabled ? 'disable' : state.secret ? 'enable' : 'setup')}
        >
          {state.enabled ? 'Tắt' : state.secret ? 'Bật' : 'Thiết lập'}
        </button>
      )}
    </Modal>
  );
}
