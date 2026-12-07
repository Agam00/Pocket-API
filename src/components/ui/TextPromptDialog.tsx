import { useState } from 'react';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { validateName } from '@/features/collections/collectionsRepo';
import { fontSize, spacing } from '@/theme/tokens';
import { makeStyles } from '@/theme/useTheme';

type TextPromptDialogProps = {
  title: string;
  initialValue?: string;
  placeholder?: string;
  confirmLabel: string;
  onConfirm: (value: string) => Promise<void>;
  onClose: () => void;
};

// "Type a name" dialog. Android has no built-in text prompt (Alert.prompt is iOS-only),
// so we build our own.
export function TextPromptDialog({
  title,
  initialValue = '',
  placeholder,
  confirmLabel,
  onConfirm,
  onClose,
}: TextPromptDialogProps) {
  const styles = useStyles();
  const [value, setValue] = useState(initialValue);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleConfirm() {
    const problem = validateName(value);
    if (problem) {
      setError(problem);
      return;
    }
    setSaving(true);
    try {
      await onConfirm(value.trim());
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setSaving(false);
    }
  }

  return (
    <Dialog title={title} onClose={onClose}>
      <Input
        value={value}
        onChangeText={(text) => {
          setValue(text);
          setError(null);
        }}
        placeholder={placeholder}
        autoFocus
        autoCapitalize="sentences"
        returnKeyType="done"
        onSubmitEditing={handleConfirm}
        accessibilityLabel={title}
      />
      {error && <Text style={styles.error}>{error}</Text>}
      <View style={styles.actions}>
        <Button title="Cancel" variant="secondary" onPress={onClose} />
        <Button title={confirmLabel} onPress={handleConfirm} disabled={saving} />
      </View>
    </Dialog>
  );
}

const useStyles = makeStyles((colors) => ({
  error: { color: colors.danger, fontSize: fontSize.sm },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.sm },
}));
