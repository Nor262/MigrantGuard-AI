import type { EvidenceItem } from '@migrantguard/domain';
import type { AppTranslationKey } from '@migrantguard/i18n';
import type { NewEvidence } from '@migrantguard/local-core';
import { color, radius } from '@migrantguard/ui-tokens';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { newId } from '../../storage';
import { t } from '../../t';
import { Button, Sheet, styles as kit } from '../../ui/kit';

export const KINDS: Record<EvidenceItem['category'], AppTranslationKey> = {
  contract: 'app_kindContract',
  payslip: 'app_kindPayslip',
  timesheet: 'app_kindTimesheet',
  transfer: 'app_kindTransfer',
  message: 'app_kindMessage',
  correction: 'app_kindCorrection',
};

// A correction must point at an earlier item, so it is not offered for a new note.
const CHOICES = (Object.keys(KINDS) as EvidenceItem['category'][]).filter((k) => k !== 'correction');

export function AddEvidenceSheet(props: {
  open: boolean;
  onClose: () => void;
  onSave: (input: NewEvidence) => Promise<boolean>;
}) {
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [category, setCategory] = useState<EvidenceItem['category']>('message');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    const saved = await props.onSave({
      id: newId(),
      title: title.trim(),
      category,
      capturedAt: new Date().toISOString(),
      summary: title.trim(),
      payload: note.trim(),
    });
    setSaving(false);
    // On failure the text stays in the form, so nothing the user typed is lost.
    if (!saved) return;
    setTitle('');
    setNote('');
    props.onClose();
  };

  return (
    <Sheet title={t('app_evidenceAdd')} open={props.open} onClose={props.onClose}>
      <TextInput
        style={kit.input}
        value={title}
        onChangeText={setTitle}
        placeholder={t('app_evidenceName')}
        placeholderTextColor={color.muted}
        accessibilityLabel={t('app_evidenceName')}
      />
      <TextInput
        style={[kit.input, styles.note]}
        value={note}
        onChangeText={setNote}
        multiline
        placeholder={t('app_evidenceNote')}
        placeholderTextColor={color.muted}
        accessibilityLabel={t('app_evidenceNote')}
      />
      <Text style={kit.muted}>{t('app_evidenceKind')}</Text>
      <View style={styles.chips}>
        {CHOICES.map((choice) => (
          <Pressable
            key={choice}
            accessibilityRole="button"
            accessibilityState={{ selected: choice === category }}
            style={[styles.chip, choice === category && styles.chosen]}
            onPress={() => setCategory(choice)}
          >
            <Text style={[kit.text, choice === category && { color: color.surface }]}>
              {t(KINDS[choice])}
            </Text>
          </Pressable>
        ))}
      </View>
      <Button label={t('save')} disabled={!title.trim() || saving} onPress={() => void save()} />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  note: { minHeight: 88, paddingTop: 12, textAlignVertical: 'top' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: color.line,
    paddingHorizontal: 14,
    minHeight: 36,
    justifyContent: 'center',
  },
  chosen: { backgroundColor: color.navy, borderColor: color.navy },
});
