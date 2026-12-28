// Turning two-step sign-in on and off for the signed-in account.
import { useState } from 'react';
import { Linking, Text } from 'react-native';
import { remote } from '../remote';
import { Button, styles as kit } from '../ui/kit';
import { FieldInput } from './fields';

type State = Awaited<ReturnType<typeof remote.secondFactor>>;

export function SecondFactor() {
  const [state, setState] = useState<State>();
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

  if (!remote.signedIn()) return null;
  if (!state)
    return (
      <>
        <Button kind="plain" label="Xác thực hai lớp" onPress={() => void run('status')} />
        {failure !== '' && <Text style={kit.muted}>{failure}</Text>}
      </>
    );
  return (
    <>
      <Text style={kit.muted}>Xác thực hai lớp: {state.enabled ? 'đang bật' : 'đang tắt'}</Text>
      {state.secret && (
        <>
          <Text style={kit.muted} selectable>
            Khóa cho ứng dụng xác thực: {state.secret}
          </Text>
          <Button
            kind="plain"
            label="Mở ứng dụng xác thực"
            onPress={() => {
              Linking.openURL(state.uri!).catch(() => setFailure('Máy chưa có ứng dụng xác thực.'));
            }}
          />
        </>
      )}
      {(state.enabled || state.secret) && (
        <FieldInput
          field={{ key: 'code', label: 'Mã 6 chữ số' }}
          value={code}
          onChange={(v) => setCode(String(v))}
        />
      )}
      {failure !== '' && (
        <Text style={kit.muted} accessibilityRole="alert">
          {failure}
        </Text>
      )}
      <Button
        label={state.enabled ? 'Tắt' : state.secret ? 'Bật' : 'Thiết lập'}
        onPress={() => void run(state.enabled ? 'disable' : state.secret ? 'enable' : 'setup')}
      />
    </>
  );
}
