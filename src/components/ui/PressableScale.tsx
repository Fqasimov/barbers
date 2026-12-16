import * as Haptics from 'expo-haptics';
import { useState, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';

import { cssEase, duration } from '@/theme/tokens';

export type HapticKind = 'selection' | 'light' | 'medium' | 'none';

export function haptic(kind: HapticKind) {
  if (Platform.OS === 'web' || kind === 'none') return;
  if (kind === 'selection') Haptics.selectionAsync();
  else Haptics.impactAsync(kind === 'light' ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Medium);
}

/** How the surface sits in its parent's row or column; the outer hit area needs these too. */
const SIZING = ['flex', 'flexGrow', 'flexShrink', 'flexBasis', 'alignSelf', 'width', 'minWidth', 'maxWidth'] as const;

/**
 * The outer Pressable is what its parent lays out. Without the surface's own sizing
 * (flex: 1, maxWidth …) it takes its content's natural width, so a row's text never
 * wraps and runs off screen. An explicit hitStyle wins.
 */
function outerSizing(style: StyleProp<ViewStyle>): ViewStyle | undefined {
  const flat = StyleSheet.flatten(style);
  if (!flat) return undefined;
  const out: Record<string, unknown> = {};
  for (const k of SIZING) if (flat[k] !== undefined) out[k] = flat[k];
  // A fixed-height surface (a button) can never be squeezed shorter than itself.
  if (typeof flat.height === 'number') out.minHeight = flat.height;
  return Object.keys(out).length ? (out as ViewStyle) : undefined;
}

/**
 * The inner surface fills the outer hit area by growing from its own size. A plain `flex: 1`
 * there means "start from 0": inside an outer box whose height comes from its content,
 * iOS (Yoga) then lays the surface out 0 tall, so buttons and card rows collapsed.
 */
function innerStyle(style: StyleProp<ViewStyle>): StyleProp<ViewStyle> {
  const flat = StyleSheet.flatten(style);
  if (!flat || typeof flat.flex !== 'number' || flat.flex <= 0) return style;
  const { flex, ...rest } = flat;
  return { ...rest, flexGrow: flex, flexShrink: typeof flat.height === 'number' ? 0 : 1 };
}

type Props = Omit<PressableProps, 'style' | 'children'> & {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Style for the outer hit area (layout props such as flex). */
  hitStyle?: StyleProp<ViewStyle>;
  scaleTo?: number;
  haptic?: HapticKind;
};

/**
 * Press feedback for every tappable surface: 3% scale in 120ms, fired on
 * press-in (the moment the user perceives), committed on release.
 */
export function PressableScale({
  children,
  style,
  hitStyle,
  scaleTo = 0.97,
  haptic: hapticKind = 'none',
  disabled,
  onPressIn,
  onPressOut,
  onPress,
  ...rest
}: Props) {
  const [pressed, setPressed] = useState(false);
  return (
    <Pressable
      accessibilityRole="button"
      pressRetentionOffset={16}
      disabled={disabled}
      style={hitStyle ?? outerSizing(style)}
      onPressIn={(e) => {
        setPressed(true);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        setPressed(false);
        onPressOut?.(e);
      }}
      onPress={(e) => {
        haptic(hapticKind);
        onPress?.(e);
      }}
      {...rest}
    >
      <Animated.View
        style={[
          {
            transform: [{ scale: pressed && !disabled ? scaleTo : 1 }],
            transitionProperty: 'transform',
            transitionDuration: duration.press,
            transitionTimingFunction: cssEase.out,
          },
          innerStyle(style),
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}
