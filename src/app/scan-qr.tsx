import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import { router, Stack } from 'expo-router';
import { useRef, useState } from 'react';
import { ActivityIndicator, Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { readScannedText } from '@/features/qr/qr';
import { useRequestStore } from '@/store/requestStore';
import { darkColors, lightColors, radius, spacing, TOUCH, type } from '@/theme/tokens';
import { makeStyles } from '@/theme/useTheme';

// Scan a QR code made by Pocket API (or any QR with a curl command / http link) and load it
// into the Request screen. Nothing is sent: the user checks it and taps Send.
export default function ScanQrScreen() {
  const styles = useStyles();
  const [permission, requestPermission] = useCameraPermissions();
  const [problem, setProblem] = useState<string | null>(null);
  const [torch, setTorch] = useState(false); // the flash, for dark rooms
  const insets = useSafeAreaInsets();
  // The camera reports the same code many times per second. A ref (not state) blocks the
  // repeats AT ONCE: state would only update on the next render, letting a few through.
  const handled = useRef(false);

  function handleScan({ data }: BarcodeScanningResult) {
    if (handled.current) return;
    handled.current = true;

    const result = readScannedText(data);
    if (result.kind === 'invalid') {
      setProblem(result.message); // stays paused until "Scan again"
      return;
    }
    useRequestStore.getState().loadRequest(result.request);
    router.back(); // back to the Request screen, now filled in
    if (result.warnings.length > 0)
      Alert.alert('Imported, with notes', result.warnings.join('\n\n'));
  }

  const header = <Stack.Screen options={{ headerShown: false }} />;
  const granted = permission?.granted === true;

  // One dark layout for every state (design): camera (or a dark backdrop) behind, a header,
  // the scan frame in the middle, and a light card at the bottom for permission / errors.
  return (
    <View style={styles.screen}>
      {header}
      {granted && (
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          enableTorch={torch}
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }} // only QR: faster, fewer false reads
          onBarcodeScanned={problem ? undefined : handleScan}
        />
      )}

      <View
        style={[
          styles.overlay,
          { paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + spacing.lg },
        ]}
      >
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Back"
            style={styles.roundButton}
          >
            <MaterialIcons name="arrow-back" size={24} color={dark.onSurface} />
          </Pressable>
          <Text style={styles.title} accessibilityRole="header">
            Scan QR code
          </Text>
          <Pressable
            onPress={() => setTorch((on) => !on)}
            disabled={!granted}
            accessibilityRole="button"
            accessibilityLabel={torch ? 'Turn flash off' : 'Turn flash on'}
            style={[styles.roundButton, !granted && styles.disabled]}
          >
            <MaterialIcons
              name={torch ? 'flash-off' : 'flash-on'}
              size={24}
              color={dark.onSurface}
            />
          </Pressable>
        </View>

        <View style={styles.middle}>
          {/* The scan frame: a rounded square with an orange border (camera shows through). */}
          <View style={[styles.frame, !granted && styles.frameIdle]}>
            {!granted && <MaterialIcons name="qr-code-scanner" size={48} color={dark.outline} />}
          </View>
          <Text style={styles.hint}>Point the camera at a Pocket API QR code</Text>
        </View>

        {(!granted || problem) && (
          <View style={styles.card}>
            {!permission ? (
              <ActivityIndicator color={light.primary} />
            ) : !granted ? (
              // Explain WHY before the system popup, and handle "Don't ask again".
              <View style={styles.cardRow}>
                <View style={styles.flex}>
                  <Text style={styles.cardTitle}>Camera needed</Text>
                  <Text style={styles.cardText}>
                    Used only to read QR codes. Nothing is recorded or uploaded.
                  </Text>
                </View>
                {permission.canAskAgain ? (
                  <Button title="Allow camera" onPress={requestPermission} />
                ) : (
                  // Android won't show the popup again: only the Settings app can turn it on.
                  <Button title="Open settings" onPress={() => Linking.openSettings()} />
                )}
              </View>
            ) : null}
            {problem && (
              <View style={styles.problemRow} accessibilityRole="alert">
                <Text style={styles.problemText}>{problem}</Text>
                <Pressable
                  onPress={() => {
                    handled.current = false;
                    setProblem(null);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="Scan again"
                  style={styles.again}
                >
                  <Text style={styles.againText}>Scan again</Text>
                </Pressable>
              </View>
            )}
          </View>
        )}
      </View>
    </View>
  );
}

// This screen is always dark (a camera view reads better on black), with a light card.
const dark = darkColors;
const light = lightColors;

const useStyles = makeStyles(() => ({
  screen: { flex: 1, backgroundColor: dark.surfaceContainerLowest },
  overlay: { flex: 1, justifyContent: 'space-between', paddingHorizontal: spacing.lg },
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  roundButton: {
    width: TOUCH,
    height: TOUCH,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: dark.surfaceContainerHigh,
  },
  disabled: { opacity: 0.4 },
  title: { ...type.headlineMd, color: dark.onSurface },
  middle: { alignItems: 'center', gap: 20 },
  frame: {
    width: 240,
    height: 240,
    borderRadius: radius.xl,
    borderWidth: 2,
    borderColor: dark.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  frameIdle: { backgroundColor: dark.surfaceContainer },
  hint: { ...type.bodyMd, color: dark.onSurface, textAlign: 'center' },
  card: {
    borderRadius: radius.lg,
    backgroundColor: light.surfaceContainerLowest,
    padding: spacing.lg,
    gap: spacing.md,
  },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  cardTitle: { ...type.titleMd, color: light.onSurface },
  cardText: { ...type.bodySm, color: light.onSurfaceVariant },
  problemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    paddingVertical: spacing.xs,
    borderRadius: radius.default,
    backgroundColor: light.errorContainer,
  },
  problemText: { flex: 1, ...type.bodySm, color: light.onErrorContainer },
  again: {
    minHeight: TOUCH,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    justifyContent: 'center',
    backgroundColor: light.surfaceContainerLowest,
  },
  againText: { ...type.labelSm, color: light.error },
}));
