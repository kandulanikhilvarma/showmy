import { paths } from "@shared/paths.ts";
import { levelLabels, levels, minuteOptions } from "@shared/input.ts";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { choosePath } from "@/lib/data";
import { useSignedIn } from "@/lib/session";
import { radius, useColors } from "@/theme";
import { Button, Txt } from "./ui";

type Defaults = { path?: string; level?: string; minutes?: number };

function Choice({
  selected,
  onPress,
  title,
  line,
}: {
  selected: boolean;
  onPress: () => void;
  title: string;
  line?: string;
}) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.choice,
        { backgroundColor: c.card, borderColor: selected ? c.ink : c.lineSoft, opacity: pressed ? 0.85 : 1 },
      ]}
    >
      <View style={styles.choiceHead}>
        <View style={[styles.dot, { borderColor: selected ? c.ink : c.line }]}>
          {selected ? <View style={[styles.dotFill, { backgroundColor: c.ink }]} /> : null}
        </View>
        <Txt variant="button">{title}</Txt>
      </View>
      {line ? (
        <Txt variant="small" style={styles.line}>
          {line}
        </Txt>
      ) : null}
    </Pressable>
  );
}

export function PathForm({
  defaults = {},
  submitLabel,
  onSaved,
}: {
  defaults?: Defaults;
  submitLabel: string;
  onSaved?: () => void;
}) {
  const { userId, reloadSetup } = useSignedIn();
  const [path, setPath] = useState<string | null>(defaults.path ?? null);
  const [level, setLevel] = useState<string>(defaults.level ?? "new");
  const [minutes, setMinutes] = useState<number>(defaults.minutes ?? 30);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    setPending(true);
    setError("");
    const result = await choosePath(userId, { path, level, minutes });
    if (result.ok) {
      await reloadSetup();
      onSaved?.();
    } else {
      setError(result.message);
    }
    setPending(false);
  };

  return (
    <View style={styles.form}>
      <View accessibilityRole="radiogroup" accessibilityLabel="Pick a path">
        <Txt variant="title">Pick a path</Txt>
        <View style={styles.group}>
          {paths.map((p) => (
            <Choice key={p.slug} selected={path === p.slug} onPress={() => setPath(p.slug)} title={p.title} line={p.line} />
          ))}
        </View>
      </View>

      <View accessibilityRole="radiogroup" accessibilityLabel="Where are you with it?">
        <Txt variant="title">Where are you with it?</Txt>
        <View style={styles.group}>
          {levels.map((l) => (
            <Choice key={l} selected={level === l} onPress={() => setLevel(l)} title={levelLabels[l]} />
          ))}
        </View>
      </View>

      <View accessibilityRole="radiogroup" accessibilityLabel="Time most days">
        <Txt variant="title">Time most days</Txt>
        <View style={[styles.group, styles.rowGroup]}>
          {minuteOptions.map((m) => (
            <View key={m} style={{ flex: 1 }}>
              <Choice selected={minutes === m} onPress={() => setMinutes(m)} title={`${m} min`} />
            </View>
          ))}
        </View>
      </View>

      <View style={{ gap: 10 }}>
        <Button
          kind="raised"
          label={pending ? "Saving…" : submitLabel}
          onPress={() => void submit()}
          disabled={pending}
          style={{ alignSelf: "flex-start", minHeight: 44, paddingHorizontal: 20 }}
        />
        <Txt variant="small" tone="clay" accessibilityLiveRegion="polite">
          {error}
        </Txt>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { marginTop: 32, gap: 32 },
  group: { marginTop: 14, gap: 10 },
  rowGroup: { flexDirection: "row" },
  choice: { borderWidth: 1, borderRadius: radius.card, padding: 14, gap: 4 },
  choiceHead: { flexDirection: "row", alignItems: "center", gap: 10 },
  dot: { width: 16, height: 16, borderRadius: 8, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  dotFill: { width: 8, height: 8, borderRadius: 4 },
  line: { paddingLeft: 26 },
});
