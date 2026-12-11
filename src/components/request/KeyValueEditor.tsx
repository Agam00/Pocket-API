import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Input } from '@/components/ui/Input';
import { rowsToText, textToRows } from '@/features/typing/bulkEdit';
import { spacing, TOUCH, type } from '@/theme/tokens';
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
  // Bulk edit: the rows as plain text ("Key: value" per line). The text is kept in local
  // state while you type (not rebuilt from rows), so blank lines and the cursor stay put.
  // Not offered for secrets: the text box would show them in plain view.
  const canBulkEdit = !secureValues;
  const [bulkText, setBulkText] = useState<string | null>(null); // null = key-value mode

  function handleBulkChange(text: string) {
    setBulkText(text);
    onChange(textToRows(text, rows));
  }

  function updateRow(id: string, changes: Partial<Omit<KeyValue, 'id'>>) {
    onChange(rows.map((row) => (row.id === id ? { ...row, ...changes } : row)));
  }

  function removeRow(id: string) {
    onChange(rows.filter((row) => row.id !== id));
  }

  function addRow() {
    onChange([...rows, createKeyValue()]);
  }

  const modeSwitch = canBulkEdit && (
    <Pressable
      onPress={() => setBulkText(bulkText === null ? rowsToText(rows) : null)}
      accessibilityRole="button"
      accessibilityLabel={bulkText === null ? 'Switch to bulk edit' : 'Switch to key-value edit'}
      style={styles.modeSwitch}
    >
      {/* "Bulk edit [☐]" like the design: the box is ticked while editing as text. */}
      <Text style={styles.modeText}>Bulk edit</Text>
      <MaterialIcons
        name={bulkText === null ? 'check-box-outline-blank' : 'check-box'}
        size={22}
        color={bulkText === null ? colors.outline : colors.primary}
      />
    </Pressable>
  );

  if (bulkText !== null) {
    return (
      <View style={styles.container}>
        {modeSwitch}
        <Input
          value={bulkText}
          onChangeText={handleBulkChange}
          multiline
          placeholder={'Key: value (one per line)\n# Disabled: row'}
          style={styles.bulkInput}
          accessibilityLabel="Bulk edit text"
        />
        <Text style={styles.empty}>
          One &quot;Key: value&quot; per line. Start a line with # to disable it.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {modeSwitch}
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
                <MaterialIcons
                  name={row.enabled ? 'check-box' : 'check-box-outline-blank'}
                  size={22}
                  color={row.enabled ? colors.primary : colors.outline}
                />
              </Pressable>

              <Input
                style={[styles.input, styles.keyInput, !row.enabled && styles.disabled]}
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
                style={styles.remove}
              >
                <MaterialIcons name="close" size={18} color={colors.onSurfaceVariant} />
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
  modeSwitch: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    alignSelf: 'flex-end',
    minHeight: TOUCH,
    paddingHorizontal: spacing.sm,
  },
  modeText: { ...type.labelLg, color: colors.onSurface },
  bulkInput: {
    minHeight: 140,
    textAlignVertical: 'top',
    ...type.monoSm,
  },
  container: { gap: spacing.sm },
  footer: { flexDirection: 'row', gap: spacing.sm },
  rowGroup: { gap: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  suggestions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, paddingLeft: 28 },
  // Soft beige fields without a border, in mono (design). The key is the narrower one.
  input: {
    flex: 2,
    borderWidth: 0,
    backgroundColor: colors.surfaceContainerLow,
    paddingHorizontal: spacing.sm,
    ...type.monoSm,
  },
  keyInput: { flex: 1.2 },
  remove: { width: 40, height: TOUCH, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.5 },
  empty: { ...type.bodySm, color: colors.onSurfaceVariant, textAlign: 'center' },
}));
