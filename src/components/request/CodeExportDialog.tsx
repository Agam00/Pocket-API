import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { Platform, ScrollView, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Dialog } from '@/components/ui/Dialog';
import { CODE_LANGUAGES, generateCode, type CodeLanguage } from '@/features/codegen/generators';
import { findVariables } from '@/features/environments/variables';
import { useEnvironmentStore } from '@/store/environmentStore';
import { getRequestSnapshot } from '@/store/requestStore';
import { fontSize, radius, spacing } from '@/theme/tokens';
import { makeStyles } from '@/theme/useTheme';

// "Copy as code": pick a language, see the code, copy it.
export function CodeExportDialog({ onClose }: { onClose: () => void }) {
  const styles = useStyles();
  // Snapshot once when the dialog opens: the code describes THIS request.
  const [request] = useState(getRequestSnapshot);
  const variables = useEnvironmentStore((state) => state.variables);
  const [language, setLanguage] = useState<CodeLanguage>('curl');
  const usesVariables = findVariables(JSON.stringify(request)).length > 0;
  // Default: keep {{placeholders}}. Filling in values would put secrets into the clipboard.
  const [fillValues, setFillValues] = useState(false);
  const [copied, setCopied] = useState(false);

  // Derived during render: changes instantly when you switch language or the toggle.
  const code = generateCode(language, request, {
    variables: usesVariables && fillValues ? variables : undefined,
  });

  async function handleCopy() {
    await Clipboard.setStringAsync(code);
    setCopied(true);
  }

  return (
    <Dialog title="Copy as code" onClose={onClose}>
      <View style={styles.row}>
        {CODE_LANGUAGES.map((option) => (
          <Chip
            key={option.id}
            label={option.label}
            selected={language === option.id}
            onPress={() => {
              setLanguage(option.id);
              setCopied(false);
            }}
          />
        ))}
      </View>

      {usesVariables && (
        <View style={styles.row}>
          <Chip
            label="Keep {{variables}}"
            selected={!fillValues}
            onPress={() => {
              setFillValues(false);
              setCopied(false);
            }}
          />
          <Chip
            label="Fill in values"
            selected={fillValues}
            onPress={() => {
              setFillValues(true);
              setCopied(false);
            }}
          />
        </View>
      )}
      {usesVariables && fillValues && (
        <Text style={styles.warning}>⚠ Includes the real values, secrets too.</Text>
      )}

      {/* Long lines scroll sideways instead of wrapping, like in a code editor. */}
      <ScrollView style={styles.codeBox} nestedScrollEnabled>
        <ScrollView horizontal nestedScrollEnabled>
          <Text style={styles.code} selectable accessibilityLabel="Generated code">
            {code}
          </Text>
        </ScrollView>
      </ScrollView>

      <View style={styles.actions}>
        <Button title="Close" variant="secondary" onPress={onClose} />
        <Button
          title={copied ? 'Copied ✓' : 'Copy'}
          onPress={handleCopy}
          accessibilityLabel="Copy code"
        />
      </View>
    </Dialog>
  );
}

const useStyles = makeStyles((colors) => ({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  warning: { color: colors.warning, fontSize: fontSize.sm },
  codeBox: {
    maxHeight: 280,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  code: {
    fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }),
    fontSize: fontSize.sm,
    color: colors.text,
  },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.sm },
}));
