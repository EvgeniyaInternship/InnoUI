import TextField from '@mui/material/TextField';
import type { TextFieldProps } from '@mui/material/TextField';

const datePlaceholder = 'YYYY-MM-DD';
const datePattern = '\\d{4}-\\d{2}-\\d{2}';

type DateFieldProps = Omit<TextFieldProps, 'type' | 'placeholder'>;

export function DateField(props: DateFieldProps) {
  const { slotProps, ...rest } = props;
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
  return (
    <TextField
      {...rest}
      type="text"
      placeholder={datePlaceholder}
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
