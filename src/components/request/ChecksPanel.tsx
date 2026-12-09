import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { Chip } from '@/components/ui/Chip';
import { Input } from '@/components/ui/Input';
import {
  describeCheck,
  OPERATOR_LABELS,
  OPERATORS_FOR,
  TARGET_LABELS,
} from '@/features/checks/runChecks';
import { useRequestStore } from '@/store/requestStore';
import { fonts, fontSize, radius, spacing } from '@/theme/tokens';
import { makeStyles, useTheme } from '@/theme/useTheme';
import { CHECK_TARGETS, createCheck, type Check, type CheckTarget } from '@/types/http';

// One-tap starters for the checks people write most (type less!).
const PRESETS: { label: string; check: () => Check }[] = [
  { label: 'Status is 200', check: () => createCheck() },
  {
    label: 'Time < 1 s',
    check: () => createCheck({ target: 'time', operator: 'less-than', expected: '1000' }),
  },
  {
    label: 'JSON field exists',
    check: () => createCheck({ target: 'json', property: 'id', operator: 'exists', expected: '' }),
  },
  {
    label: 'Body contains',
    check: () => createCheck({ target: 'body', operator: 'contains', expected: '' }),
  },
];

const PROPERTY_PLACEHOLDER: Partial<Record<CheckTarget, string>> = {
  header: 'Header name, e.g. content-type',
  json: 'Path, e.g. data.items[0].id',
};

export function ChecksPanel() {
  const styles = useStyles();
  const { colors } = useTheme();
  const checks = useRequestStore((state) => state.checks);
  const setChecks = useRequestStore((state) => state.setChecks);

  function update(id: string, changes: Partial<Check>) {
    setChecks(checks.map((check) => (check.id === id ? { ...check, ...changes } : check)));
  }

  // Switching target keeps the operator only if the new target allows it.
  function changeTarget(check: Check, target: CheckTarget) {
    const allowed = OPERATORS_FOR[target];
    update(check.id, {
      target,
      operator: allowed.includes(check.operator) ? check.operator : allowed[0],
    });
  }

  return (
    <View style={styles.container}>
      <Text style={styles.hint}>
        Checks run after every Send and show ✅ or ❌. Tap one to add it:
      </Text>
      <View style={styles.presets}>
        {PRESETS.map((preset) => (
          <Chip
            key={preset.label}
            label={`+ ${preset.label}`}
            selected={false}
            onPress={() => setChecks([...checks, preset.check()])}
          />
        ))}
      </View>

      {checks.map((check, index) => {
        const n = index + 1;
        const needsProperty = check.target === 'header' || check.target === 'json';
        const needsExpected = check.operator !== 'exists';
        return (
          <View key={check.id} style={[styles.card, !check.enabled && styles.disabled]}>
            <View style={styles.cardHeader}>
              <Pressable
                onPress={() => update(check.id, { enabled: !check.enabled })}
                hitSlop={8}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: check.enabled }}
                accessibilityLabel={`Enable check ${n}`}
              >
                <Ionicons
                  name={check.enabled ? 'checkbox' : 'square-outline'}
                  size={22}
                  color={check.enabled ? colors.primary : colors.textMuted}
                />
              </Pressable>
              <Text style={styles.summary} numberOfLines={1}>
                {describeCheck(check)}
              </Text>
              <Pressable
                onPress={() => setChecks(checks.filter((c) => c.id !== check.id))}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={`Remove check ${n}`}
              >
                <Ionicons name="close" size={22} color={colors.danger} />
              </Pressable>
            </View>

            {/* What to check */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.row}>
                {CHECK_TARGETS.map((target) => (
                  <Chip
                    key={target}
                    label={TARGET_LABELS[target]}
                    selected={check.target === target}
                    onPress={() => changeTarget(check, target)}
                  />
                ))}
              </View>
            </ScrollView>

            {needsProperty && (
              <Input
                value={check.property}
                onChangeText={(property) => update(check.id, { property })}
                placeholder={PROPERTY_PLACEHOLDER[check.target]}
                accessibilityLabel={`Check ${n} ${check.target === 'json' ? 'path' : 'header name'}`}
              />
            )}

            {/* How to compare */}
            <View style={styles.row}>
              {OPERATORS_FOR[check.target].map((operator) => (
                <Chip
                  key={operator}
                  label={OPERATOR_LABELS[operator]}
                  selected={check.operator === operator}
                  onPress={() => update(check.id, { operator })}
                />
              ))}
            </View>

            {needsExpected && (
              <Input
                value={check.expected}
                onChangeText={(expected) => update(check.id, { expected })}
                placeholder="Expected value"
                keyboardType={
                  check.target === 'status' || check.target === 'time' ? 'number-pad' : 'default'
                }
                accessibilityLabel={`Check ${n} expected value`}
              />
            )}
          </View>
        );
      })}

      {checks.length === 0 && <Text style={styles.empty}>No checks yet.</Text>}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  container: { gap: spacing.sm },
  hint: { color: colors.textMuted, fontSize: fontSize.sm },
  presets: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  card: {
    gap: spacing.sm,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  disabled: { opacity: 0.5 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  summary: { flex: 1, color: colors.text, fontSize: fontSize.md, fontFamily: fonts.semibold },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  empty: { color: colors.textMuted, fontSize: fontSize.sm, textAlign: 'center' },
}));
