import type { Field, Values } from '@migrantguard/app-core';
import { color } from '@migrantguard/ui-tokens';
import * as DocumentPicker from 'expo-document-picker';
import { useState } from 'react';
import { Pressable, Switch, Text, TextInput, View } from 'react-native';
import { Icon } from '../ui/Icon';
import { Button, styles as kit } from '../ui/kit';
import { PickerInput } from './Picker';

const KEYBOARD = { email: 'email-address', number: 'decimal-pad' } as const;

export function FieldInput(props: {
  field: Field;
  value: Values[string] | undefined;
  error?: string;
  onChange: (value: Values[string]) => void;
}) {
  const { field, value, onChange } = props;
  const [open, setOpen] = useState(false);
  const type = field.type ?? 'text';
  const text = value === null || value === undefined ? '' : String(value);
  const label = field.required ? `${field.label} *` : field.label;

  const pick = async () => {
    const result = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: false });
    // Only the file name is kept: there is no storage backend yet.
    if (!result.canceled) onChange(result.assets[0]!.name);
  };

  return (
    <View style={{ gap: 5 }}>
      {type === 'bool' ? (
        <View style={kit.row}>
          <Text style={[kit.text, { flex: 1 }]}>{label}</Text>
          <Switch
            accessibilityLabel={field.label}
            value={value === true}
            onValueChange={onChange}
            trackColor={{ true: color.navy, false: '#C9D2E6' }}
          />
        </View>
      ) : (
        <Text style={kit.muted}>{label}</Text>
      )}
      {type === 'select' ? (
        // Options open in place: a second modal cannot stack reliably over a sheet.
        <View style={{ gap: 4 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={field.label}
            accessibilityState={{ expanded: open }}
            style={[kit.input, kit.row]}
            onPress={() => setOpen(!open)}
          >
            <Text style={[kit.text, { flex: 1 }, !text && { color: color.muted }]}>{text || 'Chọn…'}</Text>
            <Text style={kit.muted}>{open ? '▲' : '▼'}</Text>
          </Pressable>
          {open &&
            field.options?.map((option) => (
              <Pressable
                key={option}
                accessibilityRole="button"
                accessibilityState={{ selected: option === text }}
                style={[kit.input, kit.row]}
                onPress={() => {
                  onChange(option);
                  setOpen(false);
                }}
              >
                <Text style={[kit.text, { flex: 1 }]}>{option}</Text>
                {option === text && <Icon name="check" size={16} color={color.tintInk} />}
              </Pressable>
            ))}
        </View>
      ) : type === 'file' ? (
        <View style={kit.row}>
          <Text style={[kit.muted, { flex: 1 }]} numberOfLines={1}>
            {text || 'Chưa chọn tệp'}
          </Text>
          <Button small kind="plain" label="Chọn tệp" onPress={() => void pick()} />
        </View>
      ) : type === 'date' || type === 'month' || type === 'period' || type === 'time' ? (
        <PickerInput kind={type} label={field.label} value={text} onChange={onChange} />
      ) : type !== 'bool' ? (
        <TextInput
          accessibilityLabel={field.label}
          style={[
            kit.input,
            type === 'textarea' && { minHeight: 90, paddingTop: 12, textAlignVertical: 'top' },
          ]}
          value={text}
          onChangeText={onChange}
          multiline={type === 'textarea'}
          secureTextEntry={type === 'password'}
          autoCapitalize={type === 'email' || type === 'password' ? 'none' : 'sentences'}
          keyboardType={KEYBOARD[type as keyof typeof KEYBOARD] ?? 'default'}
        />
      ) : null}
      {props.error ? (
        <Text style={kit.error} accessibilityRole="alert">
          {props.error}
        </Text>
      ) : (
        field.hint && <Text style={kit.muted}>{field.hint}</Text>
      )}
    </View>
  );
}
