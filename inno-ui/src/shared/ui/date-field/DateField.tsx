import { useEffect, useRef } from 'react';
import TextField from '@mui/material/TextField';
import type { TextFieldProps } from '@mui/material/TextField';
import { calendarDateError } from '@/shared/lib/iso-date';

const datePlaceholder = 'YYYY-MM-DD';
const datePattern = '\\d{4}-\\d{2}-\\d{2}';

type DateFieldProps = Omit<TextFieldProps, 'type' | 'placeholder'>;

function boundValue(slot: object, name: 'min' | 'max'): string | undefined {
  const value = (slot as Record<string, unknown>)[name];
  return typeof value === 'string' && value.length > 0 ? value : undefined;
}

function inputValue(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

export function DateField(props: DateFieldProps) {
  const { slotProps, value, onChange, ...rest } = props;
  const inputLabel =
    slotProps?.inputLabel !== undefined &&
    typeof slotProps.inputLabel !== 'function'
      ? slotProps.inputLabel
      : {};
  const htmlInput =
    slotProps?.htmlInput !== undefined &&
    typeof slotProps.htmlInput !== 'function'
      ? slotProps.htmlInput
      : {};
  const min = boundValue(htmlInput, 'min');
  const max = boundValue(htmlInput, 'max');
  const fieldRef = useRef<HTMLInputElement | null>(null);
  const validityMessage = calendarDateError(inputValue(value), { min, max });

  useEffect(() => {
    fieldRef.current?.setCustomValidity(validityMessage);
  }, [validityMessage]);

  return (
    <TextField
      {...rest}
      value={value}
      type="text"
      placeholder={datePlaceholder}
      inputRef={fieldRef}
      onChange={(event) => {
        event.target.setCustomValidity(
          calendarDateError(event.target.value, { min, max }),
        );
        onChange?.(event);
      }}
      slotProps={{
        ...slotProps,
        inputLabel: { shrink: true, ...inputLabel },
        htmlInput: {
          lang: 'en',
          autoComplete: 'off',
          spellCheck: false,
          placeholder: datePlaceholder,
          pattern: datePattern,
          ...htmlInput,
        },
      }}
    />
  );
}
