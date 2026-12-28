import { Button, styles as kit } from '../ui/kit';
import { Icon } from '../ui/Icon';
import { Pressable, Text, TextInput, View } from 'react-native';
import { TONE, iconOf } from './look';
import { color } from '@migrantguard/ui-tokens';
import { queryRows, type Block, type PageResult } from '@migrantguard/app-core';
import { hrefOf } from './store';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Card, Chip, Actions, type Props, styles } from './parts';

function useQuery() {
  const [text, setText] = useState('');
  const [filter, setFilter] = useState<string>();
  const [page, setPage] = useState(1);
  return {
    text,
    filter,
    page,
    setPage,
    setText: (v: string) => {
      setText(v);
      setPage(1);
    },
    setFilter: (v: string) => {
      setFilter(v);
      setPage(1);
    },
  };
}
type Query = ReturnType<typeof useQuery>;

function Toolbar({ filters, query, search }: { filters?: string[]; query: Query; search: boolean }) {
  return (
    <>
      {search && (
        <TextInput
          accessibilityLabel="Tìm trong danh sách"
          style={kit.input}
          value={query.text}
          onChangeText={query.setText}
          placeholder="Tìm…"
          placeholderTextColor={color.muted}
        />
      )}
      {filters && (
        <View style={kit.wrap}>
          {filters.map((option, i) => {
            const on = query.filter === option || (query.filter === undefined && i === 0);
            return (
              <Pressable
                key={option}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                style={[styles.filter, on && { backgroundColor: color.navy }]}
                onPress={() => query.setFilter(option)}
              >
                <Text style={[styles.chipText, { color: on ? color.surface : color.muted }]}>{option}</Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </>
  );
}

function Pager({ result, query }: { result: PageResult<unknown>; query: Query }) {
  if (result.pages <= 1) return null;
  return (
    <View style={[kit.row, { justifyContent: 'flex-end' }]}>
      <Text style={kit.muted}>
        {result.total} mục · {result.page}/{result.pages}
      </Text>
      <Button
        small
        kind="plain"
        label="Trước"
        disabled={result.page === 1}
        onPress={() => query.setPage(result.page - 1)}
      />
      <Button
        small
        kind="plain"
        label="Sau"
        disabled={result.page === result.pages}
        onPress={() => query.setPage(result.page + 1)}
      />
    </View>
  );
}

/** A phone has no room for columns: each row is a small card of label and value pairs. */
export function TableView({ block, onOutcome }: { block: Extract<Block, { type: 'table' }> } & Props) {
  const query = useQuery();
  const result = queryRows(block.rows, (r) => Object.values(r.cells).join(' '), {
    text: query.text,
    filter: query.filter,
    page: query.page,
    groupOf: (r) => r.group,
  });
  return (
    <Card title={block.title}>
      <Actions actions={block.actions} onOutcome={onOutcome} />
      <Toolbar filters={block.filters} query={query} search={block.rows.length > 4} />
      {result.total === 0 && (
        <Text style={kit.muted}>{block.rows.length ? 'Không có dòng nào khớp.' : 'Chưa có dữ liệu.'}</Text>
      )}
      {result.rows.map((row) => (
        <View key={row.id} style={styles.line}>
          {block.columns.map((c) => (
            <View key={c.key} style={styles.pair}>
              <Text style={kit.muted}>{c.label}</Text>
              {c.chips?.[row.cells[c.key]!] ? (
                <Chip tone={c.chips[row.cells[c.key]!]}>{`● ${row.cells[c.key]}`}</Chip>
              ) : (
                <Text style={[kit.text, styles.value]}>{row.cells[c.key]}</Text>
              )}
            </View>
          ))}
          <Actions actions={row.actions} onOutcome={onOutcome} />
        </View>
      ))}
      <Pager result={result} query={query} />
      {!!block.note && <Text style={kit.muted}>{block.note}</Text>}
    </Card>
  );
}

export function ListView({ block, role, onOutcome }: { block: Extract<Block, { type: 'list' }> } & Props) {
  const router = useRouter();
  const query = useQuery();
  const result = queryRows(block.items, (i) => `${i.title} ${i.sub ?? ''}`, {
    text: query.text,
    filter: query.filter,
    page: query.page,
    groupOf: (i) => i.group,
  });
  return (
    <Card title={block.title}>
      <Actions actions={block.actions} onOutcome={onOutcome} />
      <Toolbar filters={block.filters} query={query} search={!!block.search && block.items.length > 3} />
      {result.total === 0 && (
        <Text style={kit.muted}>
          {block.items.length ? 'Không có mục nào khớp.' : (block.empty ?? 'Chưa có dữ liệu.')}
        </Text>
      )}
      {result.rows.map((item) => (
        <View key={item.id} style={styles.line}>
          <Pressable
            accessibilityRole={item.go ? 'link' : undefined}
            disabled={!item.go}
            onPress={() => item.go && router.push(hrefOf(role, item.go))}
            style={[kit.row, { gap: 12 }]}
          >
            <View style={[styles.iconBox, { backgroundColor: TONE[item.tone ?? 'blue'].bg }]}>
              <Icon name={iconOf(item.icon)} size={16} color={TONE[item.tone ?? 'blue'].ink} />
            </View>
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={kit.text}>{item.title}</Text>
              {!!item.sub && <Text style={kit.muted}>{item.sub}</Text>}
              {!!item.meta && <Text style={kit.muted}>{item.meta}</Text>}
            </View>
            {!!item.chip && <Chip tone={item.chipTone}>{`● ${item.chip}`}</Chip>}
            {!!item.go && <Text style={kit.muted}>›</Text>}
          </Pressable>
          <Actions actions={item.actions} onOutcome={onOutcome} />
        </View>
      ))}
      <Pager result={result} query={query} />
      {!!block.note && <Text style={kit.muted}>{block.note}</Text>}
    </Card>
  );
}
