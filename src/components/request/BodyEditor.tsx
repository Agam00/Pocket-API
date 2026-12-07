import { useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';

import { KeyValueEditor } from '@/components/request/KeyValueEditor';
import { Chip } from '@/components/ui/Chip';
import { Input } from '@/components/ui/Input';
import { QuickKeys } from '@/components/ui/QuickKeys';
import { formatJson, insertAtSelection, normalizeSmartQuotes } from '@/features/typing/textHelpers';
import { useCursorInsert } from '@/hooks/useCursorInsert';
import { fontSize, spacing } from '@/theme/tokens';
import { makeStyles } from '@/theme/useTheme';
import { BODY_TYPES, type BodyType, type KeyValue } from '@/types/http';

const BODY_TYPE_LABELS: Record<BodyType, string> = {
  none: 'None',
  json: 'JSON',
  raw: 'Text',
  'form-urlencoded': 'Form',
};

const JSON_KEYS = ['{ }', '[ ]', '"', ':', ',', 'true', 'false', 'null'] as const;

// '{ }' inserts both brackets with the cursor in between; the rest insert themselves.
function jsonKeyText(key: string): { insert: string; back: number } {
  if (key === '{ }') return { insert: '{}', back: 1 };
  if (key === '[ ]') return { insert: '[]', back: 1 };
  if (key === '"') return { insert: '""', back: 1 };
  return { insert: key, back: 0 };
}

type BodyEditorProps = {
  bodyType: BodyType;
  onBodyTypeChange: (type: BodyType) => void;
  body: string;
  onBodyChange: (body: string) => void;
  formFields: KeyValue[];
  onFormFieldsChange: (rows: KeyValue[]) => void;
};

export function BodyEditor({
  bodyType,
  onBodyTypeChange,
  body,
  onBodyChange,
  formFields,
  onFormFieldsChange,
}: BodyEditorProps) {
  const styles = useStyles();
  const [focused, setFocused] = useState(false);
  const [formatError, setFormatError] = useState<string | null>(null);
  const isJson = bodyType === 'json';

  // In JSON mode, curly quotes from the phone keyboard are straightened as you type.
  function handleBodyChange(text: string) {
    setFormatError(null);
    onBodyChange(isJson ? normalizeSmartQuotes(text) : text);
  }

  const cursor = useCursorInsert(body, handleBodyChange);

  function handleJsonKey(key: string) {
    const { insert, back } = jsonKeyText(key);
    cursor.apply((text, selection) => {
      const result = insertAtSelection(text, selection, insert);
      return { text: result.text, cursor: result.cursor - back };
    });
  }

  function handleFormat() {
    const result = formatJson(body);
    if (result.ok) onBodyChange(result.text);
    else setFormatError(result.error);
  }

  return (
    <View style={styles.container}>
      <View style={styles.types}>
        {BODY_TYPES.map((type) => (
          <Chip
            key={type}
            label={BODY_TYPE_LABELS[type]}
            selected={type === bodyType}
            onPress={() => onBodyTypeChange(type)}
          />
        ))}
      </View>

      {bodyType === 'none' && <Text style={styles.hint}>This request has no body.</Text>}

      {(isJson || bodyType === 'raw') && (
        <>
          {isJson && (
            <View style={styles.toolbar}>
              <Text style={styles.hint}>Curly quotes are fixed automatically.</Text>
              <Pressable
                onPress={handleFormat}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Format JSON"
              >
                <Text style={styles.format}>Format</Text>
              </Pressable>
            </View>
          )}
          <Input
            style={styles.textArea}
            value={body}
            onChangeText={handleBodyChange}
            {...cursor.inputProps}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            multiline
            textAlignVertical="top" // Android: start text at the top, not the middle
            placeholder={isJson ? '{\n  "name": "Pocket API"\n}' : 'Plain text body'}
            accessibilityLabel="Request body"
          />
          {isJson && focused && <QuickKeys keys={JSON_KEYS} onKey={handleJsonKey} />}
          {formatError && <Text style={styles.error}>Not valid JSON: {formatError}</Text>}
        </>
      )}

      {bodyType === 'form-urlencoded' && (
        <KeyValueEditor
          rows={formFields}
          onChange={onFormFieldsChange}
          keyPlaceholder="Field"
          emptyText="No form fields yet."
        />
      )}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  container: { gap: spacing.md },
  types: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  hint: { color: colors.textMuted, fontSize: fontSize.sm, textAlign: 'center' },
  toolbar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  format: { color: colors.primary, fontSize: fontSize.sm, fontWeight: '600' },
  error: { color: colors.danger, fontSize: fontSize.sm },
  textArea: {
    minHeight: 160,
    fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }),
    fontSize: fontSize.sm,
  },
}));
