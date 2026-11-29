import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { colors, fontSize, spacing } from '@/theme/tokens';
import { createKeyValue, type KeyValue } from '@/types/http';

type KeyValueEditorProps = {
  rows: KeyValue[];
  onChange: (rows: KeyValue[]) => void;
  keyPlaceholder?: string;
  valuePlaceholder?: string;
  emptyText?: string;
};

// Edits a list of key/value rows. It keeps no state of its own:
// the parent owns `rows`, and every change is sent back as a NEW array through `onChange`.
export function KeyValueEditor({
  rows,
  onChange,
  keyPlaceholder = 'Key',
  valuePlaceholder = 'Value',
  emptyText = 'Nothing here yet.',
}: KeyValueEditorProps) {
  function updateRow(id: string, changes: Partial<Omit<KeyValue, 'id'>>) {
    onChange(rows.map((row) => (row.id === id ? { ...row, ...changes } : row)));
  }

  function removeRow(id: string) {
    onChange(rows.filter((row) => row.id !== id));
  }

  function addRow() {
    onChange([...rows, createKeyValue()]);
  }

  return (
    <View style={styles.container}>
      {rows.length === 0 && <Text style={styles.empty}>{emptyText}</Text>}

      {rows.map((row, index) => (
        <View key={row.id} style={styles.row}>
          <Pressable
            onPress={() => updateRow(row.id, { enabled: !row.enabled })}
            accessibilityRole="checkbox"
            accessibilityLabel={`Enable row ${index + 1}`}
            accessibilityState={{ checked: row.enabled }}
            hitSlop={8}
          >
            <Ionicons
              name={row.enabled ? 'checkbox' : 'square-outline'}
              size={22}
              color={row.enabled ? colors.primary : colors.textMuted}
            />
          </Pressable>

          <Input
            style={[styles.input, !row.enabled && styles.disabled]}
            value={row.key}
            onChangeText={(key) => updateRow(row.id, { key })}
            placeholder={keyPlaceholder}
            accessibilityLabel={`Key, row ${index + 1}`}
          />
          <Input
            style={[styles.input, !row.enabled && styles.disabled]}
            value={row.value}
            onChangeText={(value) => updateRow(row.id, { value })}
            placeholder={valuePlaceholder}
            accessibilityLabel={`Value, row ${index + 1}`}
          />

          <Pressable
            onPress={() => removeRow(row.id)}
            accessibilityRole="button"
            accessibilityLabel={`Remove row ${index + 1}`}
            hitSlop={8}
          >
            <Ionicons name="close" size={22} color={colors.danger} />
          </Pressable>
        </View>
      ))}

      <Button title="+ Add" variant="secondary" onPress={addRow} accessibilityLabel="Add row" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  input: { flex: 1 },
  disabled: { opacity: 0.5 },
  empty: { color: colors.textMuted, fontSize: fontSize.sm, textAlign: 'center' },
});
