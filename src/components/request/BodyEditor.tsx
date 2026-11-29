import { Platform, StyleSheet, Text, View } from 'react-native';

import { KeyValueEditor } from '@/components/request/KeyValueEditor';
import { Chip } from '@/components/ui/Chip';
import { Input } from '@/components/ui/Input';
import { colors, fontSize, spacing } from '@/theme/tokens';
import { BODY_TYPES, type BodyType, type KeyValue } from '@/types/http';

const BODY_TYPE_LABELS: Record<BodyType, string> = {
  none: 'None',
  json: 'JSON',
  raw: 'Text',
  'form-urlencoded': 'Form',
};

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

      {(bodyType === 'json' || bodyType === 'raw') && (
        <Input
          style={styles.textArea}
          value={body}
          onChangeText={onBodyChange}
          multiline
          textAlignVertical="top" // Android: start text at the top, not the middle
          placeholder={bodyType === 'json' ? '{\n  "name": "Pocket API"\n}' : 'Plain text body'}
          accessibilityLabel="Request body"
        />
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

const styles = StyleSheet.create({
  container: { gap: spacing.md },
  types: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  hint: { color: colors.textMuted, fontSize: fontSize.sm, textAlign: 'center' },
  textArea: {
    minHeight: 160,
    fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }),
    fontSize: fontSize.sm,
  },
});
