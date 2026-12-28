import { langOf, submitAction, tr, type Action, type Outcome, type Values } from '@migrantguard/app-core';
import { useState } from 'react';
import { Text } from 'react-native';
import { Button, Sheet, styles as kit } from '../ui/kit';
import { FieldInput } from './fields';
import { usePortal } from './store';

const KIND = { primary: 'primary', secondary: 'plain', danger: 'danger' } as const;

/** A button for an Action: runs it at once, or asks in a sheet when it needs input or confirmation. */
export function ActionButton(props: {
  action: Action;
  onOutcome: (outcome: Outcome) => void;
  small?: boolean;
}) {
  const { action } = props;
  const lang = langOf(usePortal().ctx.db);
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<Values>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  const run = (input: Values) => {
    const outcome = submitAction(action, input);
    if (outcome.errors) return setErrors(outcome.errors);
    setOpen(false);
    props.onOutcome({ ...outcome, go: outcome.go ?? action.go });
  };

  return (
    <>
      <Button
        small={props.small}
        label={action.label}
        kind={KIND[action.variant ?? 'primary']}
        onPress={() => {
          if (!action.fields?.length && !action.confirm) return run(action.initial ?? {});
          setValues(action.initial ?? {});
          setErrors({});
          setOpen(true);
        }}
      />
      <Sheet open={open} title={action.title ?? action.label} onClose={() => setOpen(false)}>
        {action.confirm && <Text style={kit.muted}>{action.confirm}</Text>}
        {action.fields?.map((field) => (
          <FieldInput
            key={field.key}
            field={field}
            value={values[field.key]}
            error={errors[field.key]}
            onChange={(v) => setValues((old) => ({ ...old, [field.key]: v }))}
          />
        ))}
        <Button
          label={action.submitLabel ?? tr(lang, 'Xác nhận')}
          kind={action.variant === 'danger' ? 'danger' : 'primary'}
          onPress={() => run(values)}
        />
        <Button kind="plain" label={tr(lang, 'Hủy')} onPress={() => setOpen(false)} />
      </Sheet>
    </>
  );
}
