import { useCallback } from "react";
import { StyleSheet, View } from "react-native";
import { Card, ErrorNote, Loading, PageHead, Screen, Txt } from "@/components/ui";
import { getProgress } from "@/lib/data";
import { useSignedIn } from "@/lib/session";
import { useLoader } from "@/lib/use-loader";
import { useColors } from "@/theme";

function hours(minutes: number) {
  return minutes >= 60 ? `${Math.floor(minutes / 60)} h ${minutes % 60} min` : `${minutes} min`;
}

export default function ProgressScreen() {
  const c = useColors();
  const { setup } = useSignedIn();
  const load = useCallback(() => getProgress(setup), [setup]);
  const { data: p, failed, refreshing, refresh } = useLoader(load);
  if (!p && !failed) return <Loading />;

  return (
    <Screen refreshing={refreshing} onRefresh={() => void refresh()}>
      <PageHead label="Progress" title="What you've finished." quiet="Counted, not judged." />
      {failed ? <ErrorNote message="Couldn't load your progress. Check your connection." onRetry={() => void refresh()} /> : null}

      {p && p.totalFinished === 0 ? (
        <Txt style={{ marginTop: 28 }}>
          Nothing finished yet. When you mark a pick done, it shows up here with the time it took.
        </Txt>
      ) : null}

      {p && p.totalFinished > 0 ? (
        <>
          <View style={styles.stats}>
            {[
              { label: "Finished", value: String(p.totalFinished) },
              { label: "Time spent", value: hours(p.totalMinutes) },
              { label: "Days in a row", value: String(p.streak) },
            ].map((s) => (
              <Card key={s.label} style={styles.stat}>
                <Txt variant="label">{s.label}</Txt>
                <Txt variant="stat" style={{ marginTop: 8 }}>
                  {s.value}
                </Txt>
              </Card>
            ))}
          </View>

          <View style={{ marginTop: 32 }}>
            <Txt variant="title" accessibilityRole="header">
              Last four weeks
            </Txt>
            <View style={styles.grid}>
              {p.last28.map((d) => (
                <View
                  key={d.day}
                  accessible
                  accessibilityLabel={`${d.day}: ${d.done ? "finished something" : "nothing finished"}`}
                  style={[
                    styles.day,
                    d.done
                      ? { backgroundColor: c.moss, borderColor: c.moss }
                      : { backgroundColor: c.card, borderColor: c.lineSoft },
                  ]}
                />
              ))}
            </View>
          </View>

          <View style={{ marginTop: 32 }}>
            <Txt variant="title" accessibilityRole="header">
              By path
            </Txt>
            <View style={[styles.list, { borderColor: c.lineSoft }]}>
              {p.byPath.map((row, i) => (
                <View key={row.slug} style={[styles.rowItem, i > 0 && { borderTopWidth: 1, borderColor: c.lineSoft }]}>
                  <Txt tone="ink" style={{ flexShrink: 1 }}>
                    {row.title}
                    {row.slug === p.activeSlug ? (
                      <Txt variant="label" tone="moss">
                        {"  "}current
                      </Txt>
                    ) : null}
                  </Txt>
                  <Txt variant="label">
                    {row.finished} done · {hours(Math.round(row.seconds / 60))}
                  </Txt>
                </View>
              ))}
            </View>
          </View>
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  stats: { marginTop: 28, gap: 10 },
  stat: { padding: 18 },
  grid: { marginTop: 14, flexDirection: "row", flexWrap: "wrap", gap: 6, width: 7 * 26 + 6 * 6 },
  day: { width: 26, height: 26, borderRadius: 5, borderWidth: 1 },
  list: { marginTop: 14, borderTopWidth: 1, borderBottomWidth: 1 },
  rowItem: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", gap: 16, paddingVertical: 12 },
});
