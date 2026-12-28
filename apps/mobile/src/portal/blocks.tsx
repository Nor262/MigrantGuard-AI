import { Button, Sheet, styles as kit } from '../ui/kit';
import { ChartView } from './charts';
import { KpiArt } from './KpiArt';
import { FieldInput } from './fields';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { TONE } from './look';
import { color, gradient } from '@migrantguard/ui-tokens';
import { font } from '../ui/theme';
import {
  formAction,
  submitAction,
  validate,
  type Block,
  type Values,
  plainText,
} from '@migrantguard/app-core';
import { hrefOf } from './store';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Card, Actions, type Props, styles } from './parts';
import { TableView, ListView } from './collections';

function FormView({ block, onOutcome }: { block: Extract<Block, { type: 'form' }> } & Props) {
  const [edits, setEdits] = useState<Values>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirming, setConfirming] = useState(false);
  const values: Values = { ...block.values, ...edits };
  const action = formAction(block);
  const send = () => {
    setConfirming(false);
    const outcome = submitAction(action, values);
    setErrors(outcome.errors ?? {});
    if (outcome.errors) return;
    setEdits({});
    onOutcome(outcome);
  };
  return (
    <Card title={block.title}>
      {block.fields.map((field) => (
        <FieldInput
          key={field.key}
          field={field}
          value={values[field.key]}
          error={errors[field.key]}
          onChange={(v) => setEdits((old) => ({ ...old, [field.key]: v }))}
        />
      ))}
      {!!block.note && <Text style={kit.muted}>{block.note}</Text>}
      <Button
        label={action.label}
        onPress={() => {
          const problems = validate(block.fields, values);
          setErrors(problems);
          if (Object.keys(problems).length) return;
          if (action.confirm) setConfirming(true);
          else send();
        }}
      />
      <Actions actions={block.actions} onOutcome={onOutcome} />
      <Sheet open={confirming} title={action.title ?? action.label} onClose={() => setConfirming(false)}>
        <Text style={kit.muted}>{action.confirm}</Text>
        <Button label="Xác nhận" onPress={send} />
        <Button kind="plain" label="Hủy" onPress={() => setConfirming(false)} />
      </Sheet>
    </Card>
  );
}

function ChatView({ block, onOutcome }: { block: Extract<Block, { type: 'chat' }> } & Props) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  return (
    <Card>
      {block.messages.length === 0 && <Text style={kit.muted}>Chưa có tin nhắn.</Text>}
      {block.messages.map((m) => (
        <View key={m.id} style={[styles.bubble, m.from === 'me' ? styles.mine : styles.theirs]}>
          <Text style={[kit.text, m.from === 'me' && { color: color.surface }]}>{plainText(m.text)}</Text>
          {!!m.source && <Text style={kit.muted}>{m.source}</Text>}
        </View>
      ))}
      <TextInput
        accessibilityLabel={block.placeholder}
        style={kit.input}
        value={text}
        onChangeText={setText}
        placeholder={block.placeholder}
        placeholderTextColor={color.muted}
      />
      {!!error && <Text style={kit.error}>{error}</Text>}
      <Button
        label="Gửi"
        onPress={() => {
          const outcome = block.send(text) ?? {};
          if (outcome.errors) return setError(outcome.errors.text ?? '');
          setText('');
          setError('');
          onOutcome(outcome);
        }}
      />
      <Actions actions={block.actions} onOutcome={onOutcome} />
    </Card>
  );
}

export function BlockView({ block, role, onOutcome }: { block: Block } & Props) {
  const router = useRouter();
  const shared = { role, onOutcome };
  switch (block.type) {
    case 'table':
      return <TableView block={block} {...shared} />;
    case 'list':
      return <ListView block={block} {...shared} />;
    case 'form':
      return <FormView block={block} {...shared} />;
    case 'chat':
      return <ChatView block={block} {...shared} />;
    case 'chart':
      return (
        <Card title={block.title}>
          <ChartView block={block} />
        </Card>
      );
    case 'kpis':
      return (
        <View style={[kit.wrap, { alignItems: 'stretch' }]}>
          {block.items.map((item, i) => {
            const hero = i === 0;
            const ink = hero ? color.surface : color.ink;
            return (
              <Pressable
                key={item.label}
                accessibilityRole={item.go ? 'link' : undefined}
                disabled={!item.go}
                onPress={() => item.go && router.push(hrefOf(role, item.go))}
                style={styles.kpi}
              >
                {hero && (
                  <LinearGradient
                    colors={gradient.hero}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={StyleSheet.absoluteFill}
                  />
                )}
                <KpiArt hero={hero} index={i} go={item.go} label={item.label} ink={ink} trend={item.trend}>
                  <Text style={[styles.kpiValue, { color: ink }]}>{item.value}</Text>
                  {!!item.hint && <Text style={[kit.muted, { color: ink }]}>{item.hint}</Text>}
                </KpiArt>
              </Pressable>
            );
          })}
        </View>
      );
    case 'banner':
      return (
        <View style={[kit.card, { backgroundColor: TONE[block.tone].bg }]}>
          <Text style={[kit.text, { color: TONE[block.tone].ink }]}>{block.title}</Text>
          {!!block.text && <Text style={[kit.muted, { color: color.ink }]}>{block.text}</Text>}
          <Actions actions={block.actions} onOutcome={onOutcome} />
        </View>
      );
    case 'steps':
      return (
        <Card title={block.title}>
          {block.steps.map((step, i) => (
            <View key={step} style={kit.row} accessibilityState={{ selected: i === block.current }}>
              <View
                style={[
                  styles.dot,
                  i < block.current && { backgroundColor: color.safe },
                  i === block.current && { backgroundColor: color.navy },
                ]}
              >
                <Text style={[styles.chipText, { color: i <= block.current ? color.surface : color.muted }]}>
                  {i < block.current ? '✓' : i + 1}
                </Text>
              </View>
              <Text style={[kit.text, i > block.current && { color: color.muted }]}>{step}</Text>
            </View>
          ))}
        </Card>
      );
    case 'text':
      return (
        <Card title={block.title}>
          {block.lines.map((line, i) => (
            <Text
              key={i}
              style={[kit.text, { fontFamily: block.mono ? 'monospace' : font.regular }]}
              selectable
            >
              {line}
            </Text>
          ))}
          <Actions actions={block.actions} onOutcome={onOutcome} />
        </Card>
      );
    case 'toggles':
      return (
        <Card title={block.title}>
          {block.items.map((item) => (
            <View key={item.key} style={[kit.row, styles.line]}>
              <View style={{ flex: 1 }}>
                <Text style={kit.text}>{item.label}</Text>
                {!!item.sub && <Text style={kit.muted}>{item.sub}</Text>}
              </View>
              <Switch
                accessibilityLabel={item.label}
                value={item.value}
                onValueChange={(v) => onOutcome(item.set(v) ?? {})}
                trackColor={{ true: color.navy, false: '#C9D2E6' }}
              />
            </View>
          ))}
          {!!block.note && <Text style={kit.muted}>{block.note}</Text>}
        </Card>
      );
  }
}
