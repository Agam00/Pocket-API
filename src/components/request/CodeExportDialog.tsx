import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import * as Clipboard from 'expo-clipboard';
import { useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { PillTabs } from '@/components/ui/PillTabs';
import { SegmentedTabs } from '@/components/ui/SegmentedTabs';
import { Dialog } from '@/components/ui/Dialog';
import { QrCode } from '@/components/ui/QrCode';
import { CODE_LANGUAGES, generateCode, type CodeLanguage } from '@/features/codegen/generators';
import { findVariables } from '@/features/environments/variables';
import { makeQrMatrix } from '@/features/qr/qr';
import { useEnvironmentStore } from '@/store/environmentStore';
import { getRequestSnapshot } from '@/store/requestStore';
import { radius, spacing, type } from '@/theme/tokens';
import { makeStyles, useTheme } from '@/theme/useTheme';

// "Copy as code": pick a language, see the code, copy it.
// Or "QR code" (F23): the same request as a curl command inside a QR code, for another phone.
export function CodeExportDialog({ onClose }: { onClose: () => void }) {
  const styles = useStyles();
  const { colors } = useTheme();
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
      {/* Language pills (design): the open one inverted; QR is just another "language". */}
      <PillTabs
        options={[
          ...CODE_LANGUAGES.map((option) => ({ value: option.id, label: option.label })),
          { value: 'qr' as const, label: 'QR code', icon: 'qr-code-2' as const },
        ]}
        value={language}
        onChange={(value) => {
          setLanguage(value);
          setCopied(false);
        }}
      />

      {usesVariables && (
        <SegmentedTabs
          options={[
            { value: 'keep', label: 'Keep {{variables}}' },
            { value: 'fill', label: 'Fill in values' },
          ]}
          value={fillValues ? 'fill' : 'keep'}
          onChange={(value) => {
            setFillValues(value === 'fill');
            setCopied(false);
          }}
        />
      )}
      {usesVariables && fillValues && (
        <View style={styles.warningRow}>
          <MaterialIcons name="warning" size={16} color={colors.statusWarning} />
          <Text style={styles.warning}>Filling values includes real secret values.</Text>
        </View>
      )}

      {qr ? (
        <View style={styles.qrArea}>
          {qr.matrix ? (
            <>
              <View style={styles.qrCard}>
                <QrCode matrix={qr.matrix} size={240} accessibilityLabel="Request QR code" />
              </View>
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

      {language !== 'qr' && (
        <Button
          title={copied ? 'Copied ✓' : 'Copy'}
          icon={copied ? 'check' : 'content-copy'}
          variant={copied ? 'success' : 'primary'}
          onPress={handleCopy}
          accessibilityLabel={copied ? 'Copied ✓' : 'Copy code'}
          fullWidth
        />
      )}
    </Dialog>
  );
}

const useStyles = makeStyles((colors) => ({
  warningRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  warning: { ...type.bodySm, color: colors.statusWarning },
  hint: { ...type.bodySm, color: colors.onSurfaceVariant, textAlign: 'center' },
  qrArea: { alignItems: 'center', gap: spacing.md },
  // Always a white card behind the QR: scanners need dark dots on light, even in dark mode.
  qrCard: { padding: spacing.sm, borderRadius: radius.md, backgroundColor: '#FFFFFF' },
  codeBox: {
    maxHeight: 280,
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: radius.default,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    padding: spacing.md,
  },
  code: { ...type.monoSm, color: colors.onSurface },
}));
