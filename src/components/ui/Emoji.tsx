import { Image } from 'expo-image';

// Microsoft Fluent 3D Emoji (MIT license, see assets/emoji/LICENSE-fluentui-emoji.txt),
// resized to 128 px. `require()` is resolved when the app is BUILT: Metro bundles each image,
// so a name that doesn't exist is a build error, not a blank square at runtime.
const EMOJI = {
  bolt: require('../../../assets/emoji/bolt.png'),
  broom: require('../../../assets/emoji/broom.png'),
  camera: require('../../../assets/emoji/camera.png'),
  check: require('../../../assets/emoji/check.png'),
  clock: require('../../../assets/emoji/clock.png'),
  cross: require('../../../assets/emoji/cross.png'),
  floppy: require('../../../assets/emoji/floppy.png'),
  gear: require('../../../assets/emoji/gear.png'),
  globe: require('../../../assets/emoji/globe.png'),
  info: require('../../../assets/emoji/info.png'),
  key: require('../../../assets/emoji/key.png'),
  lock: require('../../../assets/emoji/lock.png'),
  memo: require('../../../assets/emoji/memo.png'),
  package: require('../../../assets/emoji/package.png'),
  palette: require('../../../assets/emoji/palette.png'),
  party: require('../../../assets/emoji/party.png'),
  plug: require('../../../assets/emoji/plug.png'),
  rocket: require('../../../assets/emoji/rocket.png'),
  search: require('../../../assets/emoji/search.png'),
  shield: require('../../../assets/emoji/shield.png'),
  stopwatch: require('../../../assets/emoji/stopwatch.png'),
  user: require('../../../assets/emoji/user.png'),
  weather: require('../../../assets/emoji/weather.png'),
} as const;

export type EmojiName = keyof typeof EMOJI;

// Decorative by default: the text next to it already says what it means, so screen readers
// skip it. Pass a label only when the emoji is the ONLY thing that carries the meaning.
export function Emoji({
  name,
  size = 32,
  label,
}: {
  name: EmojiName;
  size?: number;
  label?: string;
}) {
  return (
    <Image
      source={EMOJI[name]}
      style={{ width: size, height: size }}
      contentFit="contain"
      accessible={label !== undefined}
      accessibilityLabel={label}
    />
  );
}
