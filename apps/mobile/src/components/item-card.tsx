import { Image } from "expo-image";
import * as Linking from "expo-linking";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { record, saveToShelf, type Item, type Status } from "@/lib/data";
import { useColors } from "@/theme";
import { Button, Card, Txt } from "./ui";

export type CardItem = {
  id: string;
  kind: Item["kind"];
  title: string;
  creator: string | null;
  url: string;
  image_url: string | null;
  duration_s: number | null;
  stage: 1 | 2 | 3 | null;
  status: Status;
  saved: boolean;
};

const kindLabel = {
  video: "video",
  episode: "podcast",
  book: "book",
  audiobook: "audiobook",
  paper: "paper",
} as const;
const stageLabel = { 1: "basics", 2: "build", 3: "depth" } as const;
const verb = {
  video: "Watch",
  episode: "Listen",
  book: "Read",
  audiobook: "Listen free",
  paper: "Read free",
} as const;

function hours(seconds: number) {
  const m = Math.round(seconds / 60);
  return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`;
}

function length(item: CardItem) {
  if (item.kind === "book" || item.kind === "paper") return "20 min sitting";
  if (!item.duration_s) return null;
  if (item.kind === "audiobook") return `${hours(item.duration_s)} in all`;
  return hours(item.duration_s);
}

export function ItemCard({ item, pathSlug, index }: { item: CardItem; pathSlug: string | null; index?: number }) {
  const c = useColors();
  const [view, setView] = useState({ status: item.status, saved: item.saved });
  const [busy, setBusy] = useState(false);
  const done = view.status === "finished";
  const skipped = view.status === "skipped";
  const meta = [
    index !== undefined ? String(index + 1).padStart(2, "0") : null,
    item.stage ? stageLabel[item.stage] : null,
    kindLabel[item.kind],
    length(item),
  ].filter(Boolean) as string[];

  const open = () => {
    if (view.status === "new") {
      setView((v) => ({ ...v, status: "started" }));
      void record(item.id, "started", pathSlug);
    }
    void Linking.openURL(item.url);
  };

  const act = async (event: "finished" | "skipped") => {
    const before = view;
    setView({ ...view, status: event });
    setBusy(true);
    if (!(await record(item.id, event, pathSlug))) setView(before);
    setBusy(false);
  };

  const toggleSave = async () => {
    const before = view;
    setView({ ...view, saved: !view.saved });
    setBusy(true);
    if (!(await saveToShelf(item.id, !before.saved))) setView(before);
    setBusy(false);
  };

  return (
    <Card style={[styles.card, (done || skipped) && styles.quiet]}>
      <View style={styles.row} accessibilityState={{ busy }}>
        <View style={[styles.thumb, { backgroundColor: c.paper }]}>
          {item.image_url ? (
            <Image source={{ uri: item.image_url }} style={StyleSheet.absoluteFill} contentFit="cover" accessible={false} />
          ) : null}
        </View>
        <View style={styles.body}>
          <Txt variant="label">{meta.join("  ")}</Txt>
          <Pressable onPress={open} accessibilityRole="link" accessibilityHint="Opens in another app">
            <Txt
              variant="cardTitle"
              style={[styles.title, done && { textDecorationLine: "line-through" }]}
              numberOfLines={3}
            >
              {item.title}
            </Txt>
          </Pressable>
          {item.creator ? (
            <Txt variant="small" numberOfLines={1} style={{ marginTop: 4 }}>
              {item.creator}
            </Txt>
          ) : null}
        </View>
      </View>

      <View style={styles.actions}>
        <Button kind="raised" label={`${verb[item.kind]} ↗`} onPress={open} accessibilityLabel={`${verb[item.kind]}: ${item.title}`} />
        {done ? (
          <Button kind="done" label="✓ Done" />
        ) : (
          <Button label="Mark done" onPress={() => void act("finished")} disabled={busy} />
        )}
        {!done && !skipped ? (
          <Button kind="ghost" label="Skip" onPress={() => void act("skipped")} disabled={busy} />
        ) : null}
        {skipped ? (
          <Txt variant="small" style={styles.skipped}>
            Skipped
          </Txt>
        ) : null}
        <Button
          kind="ghost"
          label={view.saved ? "On your shelf" : "Save to shelf"}
          onPress={() => void toggleSave()}
          disabled={busy}
          selected={view.saved}
          style={styles.save}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: 14 },
  quiet: { opacity: 0.7 },
  row: { flexDirection: "row", gap: 14 },
  thumb: { width: 56, height: 56, borderRadius: 8, overflow: "hidden" },
  body: { flex: 1, minWidth: 0 },
  title: { marginTop: 6 },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" },
  skipped: { paddingHorizontal: 4 },
  save: { marginLeft: "auto" },
});
