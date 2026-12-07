import { useRef, useState } from 'react';
import type { TextInputSelectionChangeEvent } from 'react-native';

import type { Selection } from '@/features/typing/textHelpers';

// Remembers where the cursor is in a TextInput, so quick keys can insert text there.
//
// We don't control the cursor all the time (that makes typing jumpy on Android). We only
// set it once, right after inserting, then hand control back to the user.
export function useCursorInsert(value: string, onChange: (text: string) => void) {
  const selectionRef = useRef<Selection>({ start: value.length, end: value.length });
  const [forcedSelection, setForcedSelection] = useState<Selection | undefined>(undefined);

  function onSelectionChange(event: TextInputSelectionChangeEvent) {
    selectionRef.current = event.nativeEvent.selection;
    if (forcedSelection) setForcedSelection(undefined);
  }

  // `edit` receives the current text + cursor and returns the new text + cursor.
  function apply(edit: (text: string, selection: Selection) => { text: string; cursor: number }) {
    const result = edit(value, selectionRef.current);
    const cursor = { start: result.cursor, end: result.cursor };
    selectionRef.current = cursor;
    setForcedSelection(cursor);
    onChange(result.text);
  }

  // Spread these onto the TextInput.
  const inputProps = { selection: forcedSelection, onSelectionChange };

  return { inputProps, apply };
}
