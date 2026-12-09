import * as Clipboard from 'expo-clipboard';
import { useMemo, useState } from 'react';
import { Platform, ScrollView, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Dialog } from '@/components/ui/Dialog';
import { QrCode } from '@/components/ui/QrCode';
import { CODE_LANGUAGES, generateCode, type CodeLanguage } from '@/features/codegen/generators';
import { findVariables } from '@/features/environments/variables';
import { makeQrMatrix } from '@/features/qr/qr';
import { useEnvironmentStore } from '@/store/environmentStore';
import { getRequestSnapshot } from '@/store/requestStore';
import { fontSize, radius, spacing } from '@/theme/tokens';
import { makeStyles } from '@/theme/useTheme';

// "Copy as code": pick a language, see the code, copy it.
// Or "QR code" (F23): the same request as a curl command inside a QR code, for another phone.
export function CodeExportDialog({ onClose }: { onClose: () => void }) {
  const styles = useStyles();
  // Snapshot once when the dialog opens: the code describes THIS request.
  const [request] = useState(getRequestSnapshot);
  const variables = useEnvironmentStore((state) => state.variables);
  const [language, setLanguage] = useState<CodeLanguage | 'qr'>('curl');
  const usesVariables = findVariables(JSON.stringify(request)).length > 0;
  // Default: keep {{placeholders}}. Filling in values would put secrets into the clipboard.
  const [fillValues, setFillValues] = useState(false);
  const [copied, setCopied] = useState(false);

  // Derived during render: changes instantly when you switch language or the toggle.
  const code = generateCode(language === 'qr' ? 'curl' : language, request, {
    variables: usesVariables && fillValues ? variables : undefined,
  });
  // The QR grid is real work: build it only when needed, and only again if the code changes.
  const qr = useMemo(() => {
    if (language !== 'qr') return null;
    try {
      return { matrix: makeQrMatrix(code), error: null };
    } catch (error) {
      return { matrix: null, error: error instanceof Error ? error.message : String(error) };
    }
  }, [language, code]);

  async function handleCopy() {
    await Clipboard.setStringAsync(code);
    setCopied(true);
  }

  return (
    <Dialog title={language === 'qr' ? 'Share as QR code' : 'Copy as code'} onClose={onClose}>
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
        <Chip
          label="QR code"
          selected={language === 'qr'}
          onPress={() => {
            setLanguage('qr');
            setCopied(false);
          }}
        />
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

      {qr ? (
        <View style={styles.qrArea}>
          {qr.matrix ? (
            <>
              <QrCode matrix={qr.matrix} size={240} accessibilityLabel="Request QR code" />
              <Text style={styles.hint}>
                On another phone: Pocket API → Request → Scan QR code. Any camera app shows it as a
                curl command.
              </Text>
            </>
          ) : (
            <Text style={styles.warning}>{qr.error} Use Copy as cURL instead.</Text>
          )}
        </View>
      ) : (
        // Long lines scroll sideways instead of wrapping, like in a code editor.
        <ScrollView style={styles.codeBox} nestedScrollEnabled>
          <ScrollView horizontal nestedScrollEnabled>
            <Text style={styles.code} selectable accessibilityLabel="Generated code">
              {code}
            </Text>
          </ScrollView>
        </ScrollView>
      )}

      <View style={styles.actions}>
        <Button title="Close" variant="secondary" onPress={onClose} />
        {language !== 'qr' && (
          <Button
            title={copied ? 'Copied ✓' : 'Copy'}
            onPress={handleCopy}
            accessibilityLabel="Copy code"
          />
        )}
      </View>
    </Dialog>
  );
}

const useStyles = makeStyles((colors) => ({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  warning: { color: colors.warning, fontSize: fontSize.sm },
  hint: { color: colors.textMuted, fontSize: fontSize.sm, textAlign: 'center' },
  qrArea: { alignItems: 'center', gap: spacing.md },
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
