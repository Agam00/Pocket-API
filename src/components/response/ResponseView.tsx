import * as Clipboard from 'expo-clipboard';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { SegmentedTabs } from '@/components/ui/SegmentedTabs';
import type { HttpResponse, RequestError } from '@/features/http/types';
import { colors, fontSize, radius, spacing } from '@/theme/tokens';
import { formatBytes, formatDuration } from '@/utils/format';

// Very large bodies make <Text> slow, so we only show the start.
const MAX_BODY_CHARS = 50_000;

type ResponseTab = 'body' | 'headers';

type ResponseViewProps = {
  loading: boolean;
  response: HttpResponse | null;
  error: RequestError | null;
};

export function ResponseView({ loading, response, error }: ResponseViewProps) {
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
        <Text style={styles.muted}>Sending…</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.card, styles.errorCard]} accessibilityRole="alert">
        <Text style={styles.errorTitle}>{ERROR_TITLES[error.kind]}</Text>
        <Text style={styles.errorText}>{error.message}</Text>
      </View>
    );
  }

  if (!response) {
    return <Text style={[styles.muted, styles.center]}>Send a request to see the response.</Text>;
  }

  // `key` gives each response a fresh panel: tab and "Copied" state reset on every send.
  return <ResponsePanel key={`${response.url}-${response.durationMs}`} response={response} />;
}

function ResponsePanel({ response }: { response: HttpResponse }) {
  const [tab, setTab] = useState<ResponseTab>('body');
  const [copied, setCopied] = useState(false);
  const copiedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Clear the "Copied" timer if the panel disappears first.
  useEffect(() => {
    return () => {
      if (copiedTimer.current) clearTimeout(copiedTimer.current);
    };
  }, []);

  const headerEntries = Object.entries(response.headers);
  const body = response.isBinary ? '' : prettyBody(response.bodyText, response.contentType);

  // What the Copy button copies depends on the open tab.
  const copyText =
    tab === 'body' ? body : headerEntries.map(([name, value]) => `${name}: ${value}`).join('\n');

  async function handleCopy() {
    await Clipboard.setStringAsync(copyText);
    setCopied(true);
    if (copiedTimer.current) clearTimeout(copiedTimer.current);
    copiedTimer.current = setTimeout(() => setCopied(false), 1500);
  }

  return (
    <View style={styles.card}>
      <View style={styles.meta}>
        <View style={[styles.badge, { backgroundColor: statusColor(response.status) }]}>
          <Text style={styles.badgeText}>
            {response.status} {response.statusText}
          </Text>
        </View>
        <Text style={styles.muted}>{formatDuration(response.durationMs)}</Text>
        <Text style={styles.muted}>{formatBytes(response.sizeBytes)}</Text>
        <View style={styles.spacer} />
        <Pressable
          onPress={handleCopy}
          disabled={copyText === ''}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={tab === 'body' ? 'Copy response body' : 'Copy response headers'}
        >
          <Text style={[styles.copy, copyText === '' && styles.copyDisabled]}>
            {copied ? 'Copied ✓' : 'Copy'}
          </Text>
        </Pressable>
      </View>

      <Text style={styles.url} numberOfLines={1}>
        {response.url}
      </Text>

      <SegmentedTabs
        options={[
          { value: 'body', label: 'Body' },
          { value: 'headers', label: `Headers (${headerEntries.length})` },
        ]}
        value={tab}
        onChange={setTab}
      />

      {tab === 'body' &&
        (response.isBinary ? (
          <Text style={styles.muted}>
            Binary response ({response.contentType}), {formatBytes(response.sizeBytes)}.
          </Text>
        ) : body === '' ? (
          <Text style={styles.muted}>Empty body.</Text>
        ) : (
          <Text style={styles.code} selectable>
            {body}
          </Text>
        ))}

      {tab === 'headers' &&
        (headerEntries.length === 0 ? (
          <Text style={styles.muted}>No headers.</Text>
        ) : (
          headerEntries.map(([name, value]) => (
            <View key={name} style={styles.headerRow}>
              <Text style={styles.headerName} selectable>
                {name}
              </Text>
              <Text style={styles.headerValue} selectable>
                {value}
              </Text>
            </View>
          ))
        ))}
    </View>
  );
}

const ERROR_TITLES: Record<RequestError['kind'], string> = {
  'invalid-url': 'Invalid URL',
  'invalid-json': 'Invalid JSON body',
  timeout: 'Request timed out',
  cancelled: 'Cancelled',
  network: 'Network error',
};

// 2xx green, 3xx blue, 4xx orange, 5xx red.
function statusColor(status: number): string {
  if (status >= 500) return '#D92D20';
  if (status >= 400) return '#F79009';
  if (status >= 300) return '#2E90FA';
  if (status >= 200) return '#12B76A';
  return colors.textMuted;
}

// JSON gets indented; everything else is shown as it came.
function prettyBody(text: string, contentType: string): string {
  let result = text;
  if (contentType.includes('json')) {
    try {
      result = JSON.stringify(JSON.parse(text), null, 2);
    } catch {
      // Server said JSON but sent something else. Show it raw.
    }
  }
  if (result.length > MAX_BODY_CHARS) {
    return `${result.slice(0, MAX_BODY_CHARS)}\n\n… (truncated)`;
  }
  return result;
}

const monospace = Platform.select({ ios: 'Menlo', default: 'monospace' });

const styles = StyleSheet.create({
  center: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.lg },
  muted: { color: colors.textMuted, fontSize: fontSize.sm, textAlign: 'center' },
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.md,
  },
  meta: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  spacer: { flex: 1 },
  badge: { borderRadius: radius.sm, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  badgeText: { color: colors.textOnPrimary, fontWeight: '700', fontSize: fontSize.sm },
  copy: { color: colors.primary, fontWeight: '600', fontSize: fontSize.sm },
  copyDisabled: { opacity: 0.4 },
  url: { color: colors.textMuted, fontSize: fontSize.sm, fontFamily: monospace },
  code: { fontFamily: monospace, fontSize: fontSize.sm, color: colors.text },
  headerRow: {
    gap: 2,
    paddingBottom: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  headerName: {
    fontFamily: monospace,
    fontSize: fontSize.sm,
    fontWeight: '700',
    color: colors.text,
  },
  headerValue: { fontFamily: monospace, fontSize: fontSize.sm, color: colors.textMuted },
  errorCard: { borderColor: colors.danger, backgroundColor: '#FEF3F2' },
  errorTitle: { color: colors.danger, fontWeight: '700', fontSize: fontSize.md },
  errorText: { color: colors.text, fontSize: fontSize.sm },
});
