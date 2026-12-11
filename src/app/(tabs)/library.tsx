import { useState } from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CollectionsPane } from '@/components/library/CollectionsPane';
import { HistoryPane } from '@/components/library/HistoryPane';
import { SegmentedTabs } from '@/components/ui/SegmentedTabs';
import { spacing, type } from '@/theme/tokens';
import { makeStyles } from '@/theme/useTheme';

type Section = 'collections' | 'history';

// Library (from the redesign): Collections and History were two tabs; now they share one tab
// with a switcher at the top. Fewer tabs = bigger, easier targets in the bottom bar.
export default function LibraryScreen() {
  const styles = useStyles();
  const { top } = useSafeAreaInsets();
  const [section, setSection] = useState<Section>('collections');

  return (
    <View style={[styles.screen, { paddingTop: top }]}>
      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header">
          Library
        </Text>
        <SegmentedTabs
          options={[
            { value: 'collections', label: 'Collections' },
            { value: 'history', label: 'History' },
          ]}
          value={section}
          onChange={setSection}
        />
      </View>
      {/* Only the visible pane is mounted: it loads its data when it appears. */}
      {section === 'collections' ? <CollectionsPane /> : <HistoryPane />}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.background },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
    gap: spacing.md,
  },
  title: { ...type.headlineLg, color: colors.onSurface },
}));
