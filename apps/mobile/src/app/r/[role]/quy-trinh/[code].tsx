import {
  fieldKey,
  findScreen,
  FLOWS,
  moveTo,
  readRun,
  restart,
  saveValue,
  slugify,
  stepCount,
  type FlowLink,
  type Role,
} from '@migrantguard/app-core';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Card, Chip } from '../../../../portal/parts';
import { FieldInput } from '../../../../portal/fields';
import { Frame } from '../../../../portal/Frame';
import { TONE } from '../../../../portal/look';
import { hrefOf, usePortal } from '../../../../portal/store';
import { Button, styles as kit } from '../../../../ui/kit';

export default function FlowRoute() {
  const { role, code } = useLocalSearchParams<{ role: Role; code: string }>();
  const { ctx, notify } = usePortal();
  const router = useRouter();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const flow = FLOWS[role].find((f) => slugify(f.code) === code);
  if (!flow) {
    return (
      <Frame role={role} active="quy-trinh" title="Không tìm thấy quy trình">
        <Button
          label="Xem danh sách"
          onPress={() => router.replace({ pathname: '/r/[role]/quy-trinh', params: { role } })}
        />
      </Frame>
    );
  }
  const state = readRun(ctx, flow);
  const step = flow.steps[state.step]!;
  const index = /^s(\d+)$/.exec(step.id)?.[1];
  const position = index
    ? `Bước ${index}/${stepCount(flow)}`
    : step.id === 'done'
      ? 'Hoàn tất'
      : step.id.startsWith('E')
        ? 'Lỗi cần xử lý'
        : 'Trường hợp thay thế';

  const follow = (link: FlowLink) => {
    if (link.to) return setErrors(moveTo(ctx, flow, link.to));
    if (link.toast) return notify(link.toast);
    if (!link.screen) return;
    const other = FLOWS[role].find((f) => link.screen!.startsWith(`${f.code}_`));
    if (other)
      router.push({ pathname: '/r/[role]/quy-trinh/[code]', params: { role, code: slugify(other.code) } });
    else if (findScreen(role, slugify(link.screen))) router.push(hrefOf(role, slugify(link.screen)));
    else router.push({ pathname: '/r/[role]/quy-trinh', params: { role } });
  };

  return (
    <Frame role={role} active="quy-trinh" title={flow.title} subtitle={position}>
      <Card>
        {!!step.question && <Text style={kit.cardTitle}>{step.question}</Text>}
        {step.notes?.map((note) => (
          <View
            key={note}
            style={{
              borderRadius: 12,
              padding: 10,
              backgroundColor: step.id.startsWith('E')
                ? TONE.rose.bg
                : step.id.startsWith('A')
                  ? TONE.amber.bg
                  : '#F3F6FC',
            }}
          >
            <Text style={kit.text}>{note}</Text>
          </View>
        ))}
        {step.items?.map((item, i) => (
          <View key={i} style={kit.row}>
            <View style={{ flex: 1 }}>
              <Text style={kit.text}>{item.title}</Text>
              {!!item.sub && <Text style={kit.muted}>{item.sub}</Text>}
            </View>
            {!!item.chip && <Chip tone="blue">{item.chip}</Chip>}
          </View>
        ))}
        {step.fields?.map((field) => (
          <FieldInput
            key={`${flow.code}-${step.id}-${field.key}`}
            field={field}
            value={state.values[fieldKey(step, field)]}
            error={errors[fieldKey(step, field)]}
            onChange={(v) => saveValue(ctx, flow, fieldKey(step, field), v)}
          />
        ))}
        {step.buttons?.map((b, i) => (
          <Button
            key={`${b.label}-${i}`}
            label={b.label}
            kind={i === step.buttons!.length - 1 ? 'primary' : 'plain'}
            onPress={() => follow(b)}
          />
        ))}
        {step.id === 'done' && (
          <Button kind="plain" label="Làm lại từ đầu" onPress={() => restart(ctx, flow)} />
        )}
      </Card>
      {step.alts && (
        <Card title="Gặp tình huống khác?">
          {step.alts.map((alt) => (
            <Pressable
              key={alt.text}
              accessibilityRole="button"
              style={[kit.input, { paddingVertical: 10, gap: 6 }]}
              onPress={() => follow(alt)}
            >
              <Chip tone={alt.kind === 'Lỗi' ? 'rose' : 'amber'}>{alt.kind}</Chip>
              <Text style={kit.text}>{alt.text}</Text>
            </Pressable>
          ))}
        </Card>
      )}
    </Frame>
  );
}
