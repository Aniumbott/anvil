import React from 'react';
import { Image, View, StyleSheet } from 'react-native';
import type { Equipment } from '@/lib/types';

/**
 * Equipment illustration renderer.
 *
 * Loads PNG images from `assets/equipment/{slug}.png` via Metro's
 * `require.context`, which means new images dropped into that folder are
 * picked up automatically on the next Metro bundle — no code change needed.
 *
 * If an image is missing for a given slug, renders a minimal placeholder
 * that holds the same height so layout doesn't jump as images are added.
 */

type Props = {
  slug: Equipment;
  size?: number;
  /** Optional tint applied to the image. Useful for dark mode if your PNGs
   *  are transparent black-on-transparent — tinting recolors the black to
   *  the foreground color. */
  tint?: string;
};

// Metro's require.context. Expo SDK 50+ supports it. Picks up every .png
// directly under assets/equipment/.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const ctx: any = (require as any).context(
  '../../assets/equipment',
  false,
  /\.png$/,
);

const ASSETS: Record<string, number> = (() => {
  const out: Record<string, number> = {};
  for (const key of ctx.keys() as string[]) {
    const slug = key.replace(/^\.\//, '').replace(/\.png$/, '');
    out[slug] = ctx(key);
  }
  return out;
})();

export function EquipmentIllustration({ slug, size = 220, tint }: Props) {
  const source = ASSETS[slug];

  if (source) {
    return (
      <Image
        source={source}
        style={[
          styles.image,
          { width: size, height: size },
          tint ? { tintColor: tint } : null,
        ]}
        resizeMode="contain"
        accessibilityLabel={slug}
      />
    );
  }

  // Placeholder — keeps the hero box at a consistent height while the
  // image set is being completed. Subtle so it doesn't compete with the
  // equipment name shown below it.
  return (
    <View
      style={[
        styles.placeholder,
        { width: size, height: size },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  image: {},
  placeholder: {
    opacity: 0,
  },
});
