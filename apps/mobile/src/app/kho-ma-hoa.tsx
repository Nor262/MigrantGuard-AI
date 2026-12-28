import type { EvidenceItem } from '@migrantguard/domain';
import { renderLang } from '@migrantguard/app-core';
import { formatDate } from '@migrantguard/i18n';
import { color } from '@migrantguard/ui-tokens';
import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AddEvidenceSheet, KINDS } from '../features/evidence/AddEvidenceSheet';
import { useEvidence } from '../features/evidence/useEvidence';
import { usePortal } from '../portal/store';
import { vaultEncrypted } from '../storage';
import { t } from '../t';
import { Button, IconButton, Sheet, styles as kit } from '../ui/kit';

/** The on-device encrypted evidence vault. */
export default function Vault() {
  const { session, ctx, unlocked } = usePortal();
  const router = useRouter();
  const { items, failed, reload, add, remove } = useEvidence();
  const [adding, setAdding] = useState(false);
  const [doomed, setDoomed] = useState<EvidenceItem>();

  if (session?.role !== 'worker') return <Redirect href="/" />;
  if (ctx.db.get('settings', 'settings')?.pinHash && !unlocked) return <Redirect href="/khoa" />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.canvas }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        <Text style={kit.cardTitle} accessibilityRole="header">
          Kho mã hóa trên máy
        </Text>
        <Button
          kind="plain"
          label="Quay lại"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        />
        {items && !vaultEncrypted && (
          <View style={kit.card}>
            <Text style={kit.text} accessibilityRole="alert">
              Bản chạy thử này không mã hóa được kho. Chỉ lưu dữ liệu giả.
            </Text>
          </View>
        )}
        <Button label={t('app_evidenceAdd')} onPress={() => setAdding(true)} />
        {failed && (
          <View style={kit.card}>
            <Text style={kit.text}>{t('app_storageError')}</Text>
            <Button kind="plain" label={t('app_retry')} onPress={() => void reload()} />
          </View>
        )}
        {items?.length === 0 && <Text style={kit.muted}>{t('app_evidenceEmpty')}</Text>}
        {[...(items ?? [])].reverse().map((item) => {
          const gone = item.status === 'tombstoned';
          return (
            <View key={item.id} style={[kit.card, kit.row]}>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={[kit.text, gone && { color: color.muted }]}>
                  {gone ? t('app_evidenceDeleted') : item.title}
                </Text>
                <Text style={kit.muted}>
                  {t(KINDS[item.category])} · {formatDate(item.capturedAt, renderLang())}
                </Text>
                {!gone && item.payload !== '' && <Text style={kit.muted}>{item.payload}</Text>}
              </View>
              {!gone && (
                <IconButton icon="trash" label={t('app_evidenceDelete')} onPress={() => setDoomed(item)} />
              )}
            </View>
          );
        })}
      </ScrollView>
      <AddEvidenceSheet open={adding} onClose={() => setAdding(false)} onSave={add} />
      <Sheet open={doomed !== undefined} title={t('app_evidenceDelete')} onClose={() => setDoomed(undefined)}>
        <Text style={kit.text}>{doomed?.title}</Text>
        <Text style={kit.muted}>{t('app_evidenceDeleteBody')}</Text>
        <Button
          kind="danger"
          label={t('app_delete')}
          onPress={() => {
            if (doomed) void remove(doomed.id);
            setDoomed(undefined);
          }}
        />
        <Button kind="plain" label={t('cancel')} onPress={() => setDoomed(undefined)} />
      </Sheet>
    </SafeAreaView>
  );
}
