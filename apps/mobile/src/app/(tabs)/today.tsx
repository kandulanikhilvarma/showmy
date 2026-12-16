import { router } from "expo-router";
import { useCallback } from "react";
import { View } from "react-native";
import { ItemCard } from "@/components/item-card";
import { Button, Card, ErrorNote, Loading, PageHead, Screen, Txt } from "@/components/ui";
import { getToday } from "@/lib/data";
import { useSignedIn } from "@/lib/session";
import { useLoader } from "@/lib/use-loader";

function longDate(day: string) {
  return new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(
    new Date(`${day}T00:00:00Z`),
  );
}

export default function Today() {
  const { userId, setup } = useSignedIn();
  const load = useCallback(() => getToday(userId, setup!), [userId, setup]);
  const { data, failed, refreshing, refresh } = useLoader(load);

  if (!data && !failed) return <Loading />;
  const done = data ? data.items.filter((i) => i.status === "finished").length : 0;

  return (
    <Screen refreshing={refreshing} onRefresh={() => void refresh()}>
      <PageHead
        label={data ? longDate(data.day) : "Today"}
        title="Today's five."
        quiet={setup ? `${setup.path.title}, about ${setup.minutes} minutes.` : undefined}
      >
        <Txt>
          Start at the top. Mark each one done when you finish, or skip what doesn&apos;t fit; tomorrow&apos;s picks
          learn from both.
        </Txt>
      </PageHead>

      {failed ? <ErrorNote message="Couldn't load today's picks. Check your connection." onRetry={() => void refresh()} /> : null}

      {data && data.items.length === 0 ? (
        <Card style={{ marginTop: 28, gap: 8 }}>
          <Txt variant="title">Nothing new for this path today.</Txt>
          <Txt>The catalogue refreshes every night. Your shelf still has what you saved, or try a different path.</Txt>
          <Button label="Change path" onPress={() => router.navigate("/settings")} style={{ alignSelf: "flex-start", marginTop: 4 }} />
        </Card>
      ) : null}

      {data && data.items.length > 0 ? (
        <>
          <Txt variant="label" style={{ marginTop: 28 }} accessibilityLiveRegion="polite">
            {done} of {data.items.length} done
          </Txt>
          <View style={{ marginTop: 12, gap: 12 }}>
            {data.items.map((item, i) => (
              <ItemCard
                key={`${item.id}:${item.status}:${item.saved}`}
                item={item}
                pathSlug={data.setup.path.slug}
                index={i}
              />
            ))}
          </View>
        </>
      ) : null}
    </Screen>
  );
}
