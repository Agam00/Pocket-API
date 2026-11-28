import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack>
      {/* The tab navigator is one screen of the root stack. Hide the stack header: each tab has its own. */}
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}
