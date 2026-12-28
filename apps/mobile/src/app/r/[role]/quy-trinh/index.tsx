import { fold, FLOWS, readRun, slugify, stepCount, type Role } from '@migrantguard/app-core';
import { color } from '@migrantguard/ui-tokens';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Chip } from '../../../../portal/parts';
import { Frame } from '../../../../portal/Frame';
import { usePortal } from '../../../../portal/store';
import { Button, styles as kit } from '../../../../ui/kit';

export default function Flows() {
  const { role } = useLocalSearchParams<{ role: Role }>();
  const { ctx } = usePortal();
  const router = useRouter();
  const [text, setText] = useState('');
  const [page, setPage] = useState(1);
  const found = FLOWS[role].filter((f) => fold(f.title).includes(fold(text.trim())));
  const pages = Math.max(1, Math.ceil(found.length / 10));
  const current = Math.min(page, pages);
  return (
    <Frame role={role} active="quy-trinh" title="Tất cả quy trình">
      <TextInput
        accessibilityLabel="Tìm quy trình"
        style={kit.input}
        value={text}
        onChangeText={(v) => {
          setText(v);
          setPage(1);
        }}
        placeholder="Tìm quy trình…"
        placeholderTextColor={color.muted}
      />
      {found.slice((current - 1) * 10, current * 10).map((flow) => {
        const done = readRun(ctx, flow).step === 'done';
        const started = Boolean(ctx.db.get('flowRuns', flow.code));
        return (
          <Pressable
            key={flow.code}
            accessibilityRole="link"
            style={kit.card}
            onPress={() =>
              router.push({
                pathname: '/r/[role]/quy-trinh/[code]',
                params: { role, code: slugify(flow.code) },
              })
            }
          >
            <Text style={kit.text}>{flow.title}</Text>
            <View style={[kit.row, { justifyContent: 'space-between' }]}>
              <Text style={kit.muted}>{stepCount(flow)} bước</Text>
              {done ? (
                <Chip tone="teal">Đã hoàn tất</Chip>
              ) : started ? (
                <Chip tone="amber">Đang làm</Chip>
              ) : null}
            </View>
          </Pressable>
        );
      })}
      {found.length === 0 && <Text style={kit.muted}>Không có quy trình nào khớp.</Text>}
      {pages > 1 && (
        <View style={[kit.row, { justifyContent: 'center' }]}>
          <Button
            small
            kind="plain"
            label="Trước"
            disabled={current === 1}
            onPress={() => setPage(current - 1)}
          />
          <Text style={kit.muted}>
            Trang {current}/{pages}
          </Text>
          <Button
            small
            kind="plain"
            label="Sau"
            disabled={current === pages}
            onPress={() => setPage(current + 1)}
          />
        </View>
      )}
    </Frame>
  );
}
