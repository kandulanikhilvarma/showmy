import { useRef, type ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { fonts, radius, useColors, type Colors } from "@/theme";

type Variant = "label" | "display" | "title" | "cardTitle" | "body" | "small" | "button" | "stat";

const variants: Record<Variant, TextStyle> = {
  label: { fontFamily: fonts.mono, fontSize: 12, lineHeight: 16 },
  display: { fontFamily: fonts.serif, fontSize: 32, lineHeight: 35, letterSpacing: -0.6 },
  title: { fontFamily: fonts.serif, fontSize: 22, lineHeight: 28 },
  cardTitle: { fontFamily: fonts.serif, fontSize: 19, lineHeight: 24 },
  body: { fontFamily: fonts.sans, fontSize: 17, lineHeight: 26 },
  small: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20 },
  button: { fontFamily: fonts.sansMedium, fontSize: 15, lineHeight: 20 },
  stat: { fontFamily: fonts.serif, fontSize: 32, lineHeight: 34 },
};

const defaultTone: Record<Variant, keyof Colors> = {
  label: "muted",
  display: "ink",
  title: "ink",
  cardTitle: "ink",
  body: "ink2",
  small: "muted",
  button: "ink",
  stat: "ink",
};

export function Txt({
  variant = "body",
  tone,
  style,
  ...props
}: TextProps & { variant?: Variant; tone?: keyof Colors }) {
  const c = useColors();
  return <Text {...props} style={[variants[variant], { color: c[tone ?? defaultTone[variant]] }, style]} />;
}

export function Screen({
  children,
  refreshing,
  onRefresh,
  onNearEnd,
}: {
  children: ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
  // Called when the reader scrolls within a screen or so of the bottom, or
  // when the content is too short to scroll at all. Callers guard repeats.
  onNearEnd?: () => void;
}) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const viewport = useRef(0);
  const nearEnd = (contentHeight: number, scrolled: number) => {
    if (onNearEnd && viewport.current > 0 && contentHeight - scrolled - viewport.current < 800) onNearEnd();
  };
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: c.ground }}
      contentContainerStyle={[styles.screen, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 32 }]}
      keyboardShouldPersistTaps="handled"
      scrollEventThrottle={onNearEnd ? 200 : undefined}
      onLayout={(e) => {
        viewport.current = e.nativeEvent.layout.height;
      }}
      onScroll={
        onNearEnd
          ? (e) => nearEnd(e.nativeEvent.contentSize.height, e.nativeEvent.contentOffset.y)
          : undefined
      }
      onContentSizeChange={onNearEnd ? (_w, h) => nearEnd(h, 0) : undefined}
      refreshControl={
        onRefresh ? (
          <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={c.muted} />
        ) : undefined
      }
    >
      {children}
    </ScrollView>
  );
}

export function PageHead({
  label,
  title,
  quiet,
  children,
}: {
  label: string;
  title: string;
  quiet?: string;
  children?: ReactNode;
}) {
  return (
    <View accessibilityRole="header">
      <Txt variant="label">{label}</Txt>
      <Txt variant="display" style={{ marginTop: 12 }}>
        {title}
        {quiet ? (
          <Txt variant="display" tone="muted">
            {"\n"}
            {quiet}
          </Txt>
        ) : null}
      </Txt>
      {children ? <View style={{ marginTop: 14 }}>{children}</View> : null}
    </View>
  );
}

type ButtonKind = "raised" | "soft" | "ghost" | "danger" | "done";

export function Button({
  kind = "soft",
  label,
  onPress,
  disabled,
  style,
  accessibilityLabel,
  selected,
}: {
  kind?: ButtonKind;
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  selected?: boolean;
}) {
  const c = useColors();
  const look: Record<ButtonKind, { bg: string; fg: keyof Colors; border?: string }> = {
    raised: { bg: c.ink, fg: "card" },
    soft: { bg: c.card, fg: "ink", border: c.lineSoft },
    ghost: { bg: "transparent", fg: "ink2" },
    danger: { bg: c.clay, fg: "card" },
    done: { bg: c.mossSoft, fg: "moss" },
  };
  const l = look[kind];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !!disabled, selected }}
      onPress={onPress}
      disabled={disabled || !onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: l.bg, borderColor: l.border ?? "transparent", opacity: disabled ? 0.6 : pressed ? 0.8 : 1 },
        style,
      ]}
    >
      <Txt variant="button" tone={selected && kind === "ghost" ? "moss" : l.fg}>
        {label}
      </Txt>
    </Pressable>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const c = useColors();
  return <View style={[styles.card, { backgroundColor: c.card, borderColor: c.lineSoft }, style]}>{children}</View>;
}

export function Loading() {
  const c = useColors();
  return (
    <View style={[styles.center, { backgroundColor: c.ground }]}>
      <ActivityIndicator color={c.muted} accessibilityLabel="Loading" />
    </View>
  );
}

export function ErrorNote({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <Card style={{ marginTop: 24, gap: 12 }}>
      <Txt variant="body" tone="clay">
        {message}
      </Txt>
      {onRetry ? <Button label="Try again" onPress={onRetry} style={{ alignSelf: "flex-start" }} /> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  screen: { paddingHorizontal: 20, maxWidth: 720, width: "100%", alignSelf: "center" },
  button: {
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: radius.button,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  card: { borderRadius: radius.card, borderWidth: 1, padding: 16 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
});
