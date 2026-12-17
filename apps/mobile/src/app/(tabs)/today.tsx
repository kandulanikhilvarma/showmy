import { router } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { View } from "react-native";
import { ItemCard } from "@/components/item-card";
import { Button, Card, ErrorNote, Loading, PageHead, Screen, Txt } from "@/components/ui";
import { getExplorePage, getToday, type ExploreItem } from "@/lib/data";
import { useSignedIn } from "@/lib/session";
import { useLoader } from "@/lib/use-loader";

function longDate(day: string) {
  return new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(
    new Date(`${day}T00:00:00Z`),
  );
}

type Page = { items: ExploreItem[]; pages: number };

// Under the five, the rest of the path loads a page at a time as the reader
// nears the bottom, the same as Today on the web. Page one arrives with the
// five; later pages are fetched here. A failed page stops the loop and offers
// a retry instead of asking again on every scroll.
function useMore(slug: string | null, first: Page | null | undefined) {
  const [extra, setExtra] = useState<{ items: ExploreItem[]; page: number; pages: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const busy = useRef(false);

  const page = extra?.page ?? 1;
  const pages = extra?.pages ?? first?.pages ?? 1;

  const load = useCallback(
    async (nextPage: number) => {
      if (!slug || busy.current) return;
      busy.current = true;
      setLoading(true);
      setFailed(false);
      try {
        const got = await getExplorePage(slug, nextPage);
        setExtra((prev) => ({ items: [...(prev?.items ?? []), ...got.items], page: nextPage, pages: got.pages }));
      } catch {
        setFailed(true);
      } finally {
        busy.current = false;
        setLoading(false);
      }
    },
    [slug],
  );

  const seen = new Set<string>();
  const items = [...(first?.items ?? []), ...(extra?.items ?? [])].filter((i) =>
    seen.has(i.id) ? false : (seen.add(i.id), true),
  );

  return {
    items,
    loading,
    failed: failed || first === null,
    done: page >= pages,
    many: pages > 1,
    next: () => {
      if (first && page < pages && !failed) void load(page + 1);
    },
    retry: () => void load(page + 1),
    reset: () => setExtra(null),
  };
}

export default function Today() {
  const { userId, setup } = useSignedIn();
  const slug = setup?.path.slug ?? null;
  const load = useCallback(async () => {
    const [today, first] = await Promise.all([
      getToday(userId, setup!),
      // The five still show if the rest of the path fails to load.
      slug ? getExplorePage(slug, 1).catch(() => null) : Promise.resolve(null),
    ]);
    return { ...today, first };
  }, [userId, setup, slug]);
  const { data, failed, refreshing, refresh } = useLoader(load);
  const rest = useMore(slug, data?.first);

  if (!data && !failed) return <Loading />;
  const done = data ? data.items.filter((i) => i.status === "finished").length : 0;

  const todayIds = new Set(data?.items.map((i) => i.id) ?? []);
  const others = rest.items.filter((i) => !todayIds.has(i.id) && i.status !== "finished");
  const showRest = data && (others.length > 0 || !rest.done || rest.failed);

  return (
    <Screen
      refreshing={refreshing}
      onRefresh={() => {
        rest.reset();
        void refresh();
      }}
      onNearEnd={rest.next}
    >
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

      {showRest ? (
        <View style={{ marginTop: 48 }}>
          <Txt variant="label" accessibilityRole="header">
            {`More from ${data.setup.path.title}`.toUpperCase()}
          </Txt>
          <Txt style={{ marginTop: 8 }}>
            Done early, or want something else? The rest of the path, in order, minus what you&apos;ve finished.
          </Txt>
          <View style={{ marginTop: 16, gap: 12 }}>
            {others.map((item) => (
              <ItemCard key={`${item.id}:${item.status}:${item.saved}`} item={item} pathSlug={data.setup.path.slug} />
            ))}
          </View>
          <View style={{ marginTop: 24, minHeight: 24 }} accessibilityLiveRegion="polite">
            {rest.failed ? (
              <ErrorNote
                message="Couldn't load more."
                onRetry={data.first === null ? () => void refresh() : rest.retry}
              />
            ) : rest.loading ? (
              <Txt variant="label">Loading more…</Txt>
            ) : rest.done && rest.many ? (
              <Txt variant="label">That&apos;s the whole path.</Txt>
            ) : null}
          </View>
        </View>
      ) : null}
    </Screen>
  );
}
