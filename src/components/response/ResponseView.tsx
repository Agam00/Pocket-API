import * as Clipboard from 'expo-clipboard';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { SearchBar } from '@/components/ui/SearchBar';
import { SegmentedTabs } from '@/components/ui/SegmentedTabs';
import { formatMarkup } from '@/features/format/formatMarkup';
import { detectFileType, hexDump } from '@/features/format/hexDump';
import { searchText, type Segment } from '@/features/search/searchText';
import { summarize, type CheckResult } from '@/features/checks/runChecks';
import { statusColor, statusLabel } from '@/features/http/statusColor';
import type { HttpResponse, RequestError } from '@/features/http/types';
import { EDGE, fonts, fontSize, radius, spacing } from '@/theme/tokens';
import { cardStyle } from '@/theme/styles';
import { makeStyles, useTheme } from '@/theme/useTheme';
import { Character } from '@/components/ui/Character';
import { formatBytes, formatDuration } from '@/utils/format';

// Very large bodies make <Text> slow, so we only show the start.
const MAX_BODY_CHARS = 50_000;
// Formatting huge markup on the phone would freeze the screen: show those raw.
const MAX_FORMAT_CHARS = 300_000;

type ResponseTab = 'body' | 'headers' | 'checks';

type ResponseViewProps = {
  loading: boolean;
  response: HttpResponse | null;
  error: RequestError | null;
  checkResults?: CheckResult[];
};

export function ResponseView({ loading, response, error, checkResults = [] }: ResponseViewProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  if (loading) {
    return (
      <View style={[styles.card, styles.center]}>
        <Character who="astronaut" size={80} />
        <View style={styles.sendingRow}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.sendingText}>Sending…</Text>
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.card, styles.errorCard]} accessibilityRole="alert">
        {/* The mechanic for "couldn't reach it", the detective for "the request is wrong". */}
        <Character who={NO_CONNECTION.has(error.kind) ? 'mechanic' : 'detective'} size={80} />
        <Text style={styles.errorTitle}>{ERROR_TITLES[error.kind]}</Text>
        <Text style={styles.errorText}>{error.message}</Text>
      </View>
    );
  }

  if (!response) {
    return (
      <View style={styles.center}>
        <Character
          who="coder"
          says="Pick a template or type a URL, then tap Send. I'll show the response here."
        />
      </View>
    );
  }

  // `key` gives each response a fresh panel: tab and "Copied" state reset on every send.
  return (
    <ResponsePanel
      key={`${response.url}-${response.durationMs}`}
      response={response}
      checkResults={checkResults}
    />
  );
}

function ResponsePanel({
  response,
  checkResults,
}: {
  response: HttpResponse;
  checkResults: CheckResult[];
}) {
  const styles = useStyles();
  const { colors } = useTheme();
  const checks = summarize(checkResults);
  const allPassed = checks.passed === checks.total;
  // A failed check is the most important news: open the Checks tab straight away.
  const [tab, setTab] = useState<ResponseTab>(checks.total > 0 && !allPassed ? 'checks' : 'body');
  const [copied, setCopied] = useState(false);
  const [query, setQuery] = useState(''); // search inside the body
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
    tab === 'body'
      ? body
      : tab === 'headers'
        ? headerEntries.map(([name, value]) => `${name}: ${value}`).join('\n')
        : checkResults
            .map((r) => `${r.passed ? '✅' : '❌'} ${r.label}${r.passed ? '' : ` (${r.actual})`}`)
            .join('\n');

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
          <Text style={styles.badgeText}>{statusLabel(response.status, response.statusText)}</Text>
        </View>
        <Text style={styles.muted}>{formatDuration(response.durationMs)}</Text>
        <Text style={styles.muted}>{formatBytes(response.sizeBytes)}</Text>
        {checks.total > 0 && (
          <Text
            style={[styles.checkSummary, { color: allPassed ? colors.success : colors.danger }]}
            accessibilityLabel={`${checks.passed} of ${checks.total} checks passed`}
          >
            {allPassed ? '✓' : '✗'} {checks.passed}/{checks.total}
          </Text>
        )}
        <View style={styles.spacer} />
        <Pressable
          onPress={handleCopy}
          disabled={copyText === ''}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={`Copy response ${tab}`}
        >
          <Text style={[styles.copy, copyText === '' && styles.copyDisabled]}>
            {copied ? 'Copied ✓' : 'Copy'}
          </Text>
        </Pressable>
      </View>

      <Text style={styles.url} numberOfLines={1}>
        {response.url}
      </Text>

      {/* The Duolingo moment: a happy banner when every check passed, a clear one if not. */}
      {checks.total > 0 &&
        (allPassed ? (
          <View style={[styles.banner, styles.bannerPass]}>
            <Character who="hero" size={56} />
            <Text style={styles.bannerText}>
              {checks.total === 1 ? 'Your check passed!' : `All ${checks.total} checks passed!`}
            </Text>
          </View>
        ) : (
          <View style={[styles.banner, styles.bannerFail]}>
            <Character who="detective" size={48} />
            <Text style={[styles.bannerText, styles.bannerFailText]}>
              {checks.total - checks.passed} of {checks.total}{' '}
              {checks.total === 1 ? 'check' : 'checks'} failed
            </Text>
          </View>
        ))}

      <SegmentedTabs
        options={[
          { value: 'body', label: 'Body' },
          { value: 'headers', label: `Headers (${headerEntries.length})` },
          ...(checks.total > 0
            ? [{ value: 'checks' as const, label: `Checks ${checks.passed}/${checks.total}` }]
            : []),
        ]}
        value={tab}
        onChange={setTab}
      />

      {tab === 'body' &&
        (response.isBinary ? (
          <BinaryBody response={response} />
        ) : body === '' ? (
          <Text style={styles.muted}>Empty body.</Text>
        ) : (
          <BodyWithSearch body={body} query={query} onQueryChange={setQuery} />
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

      {tab === 'checks' &&
        checkResults.map((result) => (
          <View
            key={result.id}
            style={styles.checkRow}
            // accessible: read the row as ONE sentence ("Failed: Status equals 404, got 200")
            // instead of three separate bits. Android ignores the label without it.
            accessible
            accessibilityLabel={`${result.passed ? 'Passed' : 'Failed'}: ${result.label}${result.passed ? '' : `, ${result.actual}`}`}
          >
            <Text style={styles.checkIcon}>{result.passed ? '✅' : '❌'}</Text>
            <View style={styles.checkText}>
              <Text style={styles.checkLabel}>{result.label}</Text>
              {!result.passed && <Text style={styles.checkActual}>{result.actual}</Text>}
            </View>
          </View>
        ))}
    </View>
  );
}

// The body, with a search box. While searching, only the matching lines are shown
// (grep-style), with line numbers and highlighted matches: much easier to read on a phone
// than scrolling through a long JSON looking for the highlights.
function BodyWithSearch({
  body,
  query,
  onQueryChange,
}: {
  body: string;
  query: string;
  onQueryChange: (query: string) => void;
}) {
  const styles = useStyles();
  // Derived during render: recomputed only when body/query change (cheap, even for 50 KB).
  const result = searchText(body, query);

  return (
    <View style={styles.bodyArea}>
      <SearchBar value={query} onChangeText={onQueryChange} placeholder="Search in body" />
      {result === null ? (
        <Text style={styles.code} selectable>
          {body}
        </Text>
      ) : result.matchCount === 0 ? (
        <Text style={styles.muted}>No matches.</Text>
      ) : (
        <>
          <Text style={styles.muted}>
            {result.matchCount} {result.matchCount === 1 ? 'match' : 'matches'} in{' '}
            {result.lineCount} {result.lineCount === 1 ? 'line' : 'lines'}
            {result.truncated ? ` (showing the first ${result.lines.length})` : ''}
          </Text>
          {result.lines.map((line) => (
            <View key={line.lineNumber} style={styles.matchLine}>
              <Text style={[styles.code, styles.lineNumber]}>{line.lineNumber}</Text>
              <Text style={[styles.code, styles.lineText]} selectable>
                {/* Leading spaces (JSON indentation) only waste width in this list. */}
                {trimLeadingSpace(line.segments).map((segment, i) =>
                  segment.match ? (
                    <Text key={i} style={styles.highlight}>
                      {segment.text}
                    </Text>
                  ) : (
                    segment.text
                  ),
                )}
              </Text>
            </View>
          ))}
        </>
      )}
    </View>
  );
}

// Binary bodies (images, PDFs, zips): what kind of file it probably is, and its first bytes
// as a hex dump (offset · hex · printable characters).
function BinaryBody({ response }: { response: HttpResponse }) {
  const styles = useStyles();
  const preview = response.binaryPreview ?? new Uint8Array();
  const fileType = detectFileType(preview);
  return (
    <View style={styles.bodyArea}>
      <Text style={styles.muted}>
        Binary response ({response.contentType || 'unknown type'}),{' '}
        {formatBytes(response.sizeBytes)}.
      </Text>
      {fileType && <Text style={styles.fileType}>Looks like a {fileType}.</Text>}
      {preview.length > 0 && (
        <>
          <ScrollView horizontal nestedScrollEnabled>
            <Text style={styles.code} selectable accessibilityLabel="Hex dump">
              {hexDump(preview)}
            </Text>
          </ScrollView>
          <Text style={styles.muted}>
            First {preview.length} of {response.sizeBytes} bytes.
          </Text>
        </>
      )}
    </View>
  );
}

function trimLeadingSpace(segments: Segment[]): Segment[] {
  const [first, ...rest] = segments;
  if (!first || first.match) return segments;
  return [{ ...first, text: first.text.trimStart() }, ...rest];
}

// Errors where the request never reached a server (vs. a problem with the request itself).
const NO_CONNECTION = new Set<RequestError['kind']>(['network', 'timeout']);

const ERROR_TITLES: Record<RequestError['kind'], string> = {
  'invalid-url': 'Invalid URL',
  'invalid-json': 'Invalid JSON body',
  'unknown-variable': 'Unknown variable',
  timeout: 'Request timed out',
  cancelled: 'Cancelled',
  network: 'Network error',
};

// JSON gets indented; everything else is shown as it came.
function prettyBody(text: string, contentType: string): string {
  let result = text;
  if (contentType.includes('json')) {
    try {
      result = JSON.stringify(JSON.parse(text), null, 2);
    } catch {
      // Server said JSON but sent something else. Show it raw.
    }
  } else if (/xml|html/.test(contentType) && text.length <= MAX_FORMAT_CHARS) {
    // XML / HTML: one tag per line, indented. formatMarkup never throws.
    result = formatMarkup(text);
  }
  if (result.length > MAX_BODY_CHARS) {
    return `${result.slice(0, MAX_BODY_CHARS)}\n\n… (truncated)`;
  }
  return result;
}

const monospace = fonts.mono;

const useStyles = makeStyles((colors) => ({
  bodyArea: { gap: spacing.sm },
  fileType: { color: colors.text, fontSize: fontSize.sm, fontFamily: fonts.semibold },
  matchLine: { flexDirection: 'row', gap: spacing.sm },
  lineNumber: { color: colors.textMuted, minWidth: 28, textAlign: 'right' },
  lineText: { flex: 1 },
  highlight: { backgroundColor: colors.highlight, color: colors.text, fontFamily: fonts.bold },
  checkSummary: { fontSize: fontSize.sm, fontFamily: fonts.bold },
  checkRow: { flexDirection: 'row', gap: spacing.sm, paddingVertical: spacing.xs },
  checkIcon: { fontSize: fontSize.md },
  checkText: { flex: 1, gap: 2 },
  checkLabel: { color: colors.text, fontSize: fontSize.md },
  checkActual: { color: colors.danger, fontSize: fontSize.sm },
  center: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.lg },
  muted: { color: colors.textMuted, fontSize: fontSize.sm, textAlign: 'center' },
  card: { ...cardStyle(colors), padding: spacing.md, gap: spacing.md },
  sendingRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  sendingText: { color: colors.text, fontFamily: fonts.bold, fontSize: fontSize.md },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 2,
    borderBottomWidth: EDGE,
  },
  bannerPass: { backgroundColor: colors.accentSoft, borderColor: colors.accent },
  bannerFail: { backgroundColor: colors.dangerSurface, borderColor: colors.danger },
  bannerText: { flex: 1, color: colors.text, fontFamily: fonts.black, fontSize: fontSize.md + 1 },
  bannerFailText: { color: colors.danger },
  meta: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  spacer: { flex: 1 },
  badge: {
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderBottomWidth: 3,
    borderColor: 'rgba(0,0,0,0.18)',
  },
  badgeText: { color: colors.textOnPrimary, fontFamily: fonts.bold, fontSize: fontSize.sm },
  copy: { color: colors.primary, fontFamily: fonts.semibold, fontSize: fontSize.sm },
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
    fontFamily: fonts.monoBold,
    fontSize: fontSize.sm,
    color: colors.text,
  },
  headerValue: { fontFamily: monospace, fontSize: fontSize.sm, color: colors.textMuted },
  errorCard: {
    borderColor: colors.danger,
    borderBottomColor: colors.dangerEdge,
    backgroundColor: colors.dangerSurface,
    alignItems: 'center',
  },
  errorTitle: { color: colors.danger, fontFamily: fonts.bold, fontSize: fontSize.md },
  errorText: { color: colors.text, fontSize: fontSize.sm, textAlign: 'center' },
}));
