import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Input } from '@/components/ui/Input';
import { fontSize, spacing } from '@/theme/tokens';
import { makeStyles, useTheme } from '@/theme/useTheme';
import { createKeyValue, type KeyValue } from '@/types/http';

type KeyValueEditorProps = {
  rows: KeyValue[];
  onChange: (rows: KeyValue[]) => void;
  keyPlaceholder?: string;
  valuePlaceholder?: string;
  emptyText?: string;
  // Optional autocomplete for the key field: given what was typed, return suggestions.
  suggestKeys?: (input: string) => string[];
  // Hide values like a password field (dots), with an eye button to peek. For secrets.
  secureValues?: boolean;
};

// Edits a list of key/value rows. It keeps no state of its own:
// the parent owns `rows`, and every change is sent back as a NEW array through `onChange`.
export function KeyValueEditor({
  rows,
  onChange,
  keyPlaceholder = 'Key',
  valuePlaceholder = 'Value',
  emptyText = 'Nothing here yet.',
  suggestKeys,
  secureValues = false,
}: KeyValueEditorProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const [revealed, setRevealed] = useState(false);
  // Which row's KEY field has focus (only that row shows suggestions).
  const [focusedKeyRow, setFocusedKeyRow] = useState<string | null>(null);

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

      {rows.map((row, index) => {
        const suggestions = suggestKeys && focusedKeyRow === row.id ? suggestKeys(row.key) : [];
        return (
          <View key={row.id} style={styles.rowGroup}>
            <View style={styles.row}>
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
                onFocus={() => setFocusedKeyRow(row.id)}
                onBlur={() => setFocusedKeyRow((current) => (current === row.id ? null : current))}
                placeholder={keyPlaceholder}
                accessibilityLabel={`Key, row ${index + 1}`}
              />
              <Input
                style={[styles.input, !row.enabled && styles.disabled]}
                value={row.value}
                onChangeText={(value) => updateRow(row.id, { value })}
                placeholder={valuePlaceholder}
                secureTextEntry={secureValues && !revealed}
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
            {suggestions.length > 0 && (
              <View style={styles.suggestions}>
                {suggestions.map((suggestion) => (
                  <Chip
                    key={suggestion}
                    label={suggestion}
                    selected={false}
                    onPress={() => updateRow(row.id, { key: suggestion })}
                  />
                ))}
              </View>
            )}
          </View>
        );
      })}

      <View style={styles.footer}>
        <Button title="+ Add" variant="secondary" onPress={addRow} accessibilityLabel="Add row" />
        {secureValues && rows.length > 0 && (
          <Button
            title={revealed ? 'Hide values' : 'Show values'}
            variant="secondary"
            onPress={() => setRevealed((value) => !value)}
          />
        )}
      </View>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  container: { gap: spacing.sm },
  footer: { flexDirection: 'row', gap: spacing.sm },
  rowGroup: { gap: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  suggestions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, paddingLeft: 30 },
  input: { flex: 1 },
  disabled: { opacity: 0.5 },
  empty: { color: colors.textMuted, fontSize: fontSize.sm, textAlign: 'center' },
}));
