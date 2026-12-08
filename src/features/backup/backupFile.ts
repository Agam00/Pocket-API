import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as LegacyFileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

// The phone side of backups: write JSON to a file and open the share sheet (Drive, email,
// WhatsApp, Files...), or let the user pick a file and read its text.
// (Kept apart from backupFormat/backupRepo, which are pure / database code and fully tested.)

export async function shareJsonFile(fileName: string, json: string): Promise<void> {
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error('Sharing is not available on this device.');
  }
  // A temporary file in the app's cache folder; the share sheet copies it wherever you choose.
  const file = new File(Paths.cache, fileName);
  if (file.exists) file.delete();
  file.create();
  file.write(json);
  await Sharing.shareAsync(file.uri, {
    mimeType: 'application/json',
    dialogTitle: 'Save or share your Pocket API backup',
  });
}

// Reading a picked file is the part that differs between Expo Go, development builds and
// Android versions (sandboxed folders, content:// URIs). Try the readers in order and use
// the first that works; if none does, report every reason (much easier to debug).
async function readText(uri: string): Promise<string> {
  const readers: [string, () => Promise<string>][] = [
    ['File.text', () => new File(uri).text()],
    ['legacy readAsStringAsync', () => LegacyFileSystem.readAsStringAsync(uri)],
    ['fetch', async () => (await fetch(uri)).text()],
  ];
  const failures: string[] = [];
  for (const [name, read] of readers) {
    try {
      return await read();
    } catch (error) {
      failures.push(`${name}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  throw new Error(`Could not read ${uri}\n${failures.join('\n')}`);
}

// Returns the file's text, or null if the user cancelled.
export async function pickJsonFile(): Promise<string | null> {
  const result = await DocumentPicker.getDocumentAsync({
    // Some apps label .json files as text or "unknown", so don't filter too strictly.
    type: ['application/json', 'text/plain', 'application/octet-stream'],
    // Copy to a cache folder we can read. (Without the copy, Expo Go doesn't return to the
    // project after picking.) In Expo Go the copy lands in Expo Go's own cache, which the
    // file-system APIs refuse ("Missing READ permission"), so readText falls back to fetch.
    copyToCacheDirectory: true,
  });
  if (result.canceled) return null;
  return readText(result.assets[0].uri);
}
