import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import { router, Stack } from 'expo-router';
import { useRef, useState } from 'react';
import { Alert, Linking, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Emoji } from '@/components/ui/Emoji';
import { LoadingState } from '@/components/ui/ScreenStates';
import { readScannedText } from '@/features/qr/qr';
import { useRequestStore } from '@/store/requestStore';
import { fonts, fontSize, radius, spacing } from '@/theme/tokens';
import { makeStyles } from '@/theme/useTheme';

// Scan a QR code made by Pocket API (or any QR with a curl command / http link) and load it
// into the Request screen. Nothing is sent: the user checks it and taps Send.
export default function ScanQrScreen() {
  const styles = useStyles();
  const [permission, requestPermission] = useCameraPermissions();
  const [problem, setProblem] = useState<string | null>(null);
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

  const header = <Stack.Screen options={{ title: 'Scan QR code' }} />;

  // 1. Still asking Android whether we may use the camera.
  if (!permission) {
    return (
      <>
        {header}
        <LoadingState />
      </>
    );
  }

  // 2. No permission (yet). Explain WHY before the system popup, and handle "Don't ask again".
  if (!permission.granted) {
    return (
      <View style={styles.center}>
        {header}
        <View style={styles.emoji}>
          <Emoji name="camera" size={96} />
        </View>
        <Text style={styles.title}>Camera needed</Text>
        <Text style={styles.text}>
          Pocket API uses the camera only to read QR codes. Nothing is recorded or uploaded.
        </Text>
        {permission.canAskAgain ? (
          <Button title="Allow camera" onPress={requestPermission} />
        ) : (
          // Android won't show the popup again: only the Settings app can turn it on now.
          <Button title="Open settings" onPress={() => Linking.openSettings()} />
        )}
      </View>
    );
  }

  // 3. Scanning.
  return (
    <View style={styles.screen}>
      {header}
      <CameraView
        style={styles.camera}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }} // only QR: faster, fewer false reads
        onBarcodeScanned={problem ? undefined : handleScan}
      />
      <View style={styles.panel}>
        {problem ? (
          <>
            <Text style={styles.problem} accessibilityRole="alert">
              {problem}
            </Text>
            <Button
              title="Scan again"
              onPress={() => {
                handled.current = false;
                setProblem(null);
              }}
            />
          </>
        ) : (
          <Text style={styles.text}>Point the camera at a Pocket API QR code.</Text>
        )}
      </View>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.background },
  camera: { flex: 1 },
  panel: { padding: spacing.lg, gap: spacing.md, backgroundColor: colors.background },
  center: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.md,
    backgroundColor: colors.background,
  },
  emoji: { alignItems: 'center' },
  title: {
    color: colors.text,
    fontSize: fontSize.xl,
    fontFamily: fonts.black,
    textAlign: 'center',
  },
  text: { color: colors.textMuted, fontSize: fontSize.md, textAlign: 'center' },
  problem: {
    color: colors.danger,
    fontSize: fontSize.md,
    backgroundColor: colors.dangerSurface,
    padding: spacing.md,
    borderRadius: radius.md,
  },
}));
