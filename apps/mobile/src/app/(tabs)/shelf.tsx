import { router } from "expo-router";
import { View } from "react-native";
import { ItemCard } from "@/components/item-card";
import { Button, ErrorNote, Loading, PageHead, Screen, Txt } from "@/components/ui";
import { getShelf } from "@/lib/data";
import { useLoader } from "@/lib/use-loader";

export default function Shelf() {
  const { data, failed, refreshing, refresh } = useLoader(getShelf);
  if (!data && !failed) return <Loading />;

  return (
    <Screen refreshing={refreshing} onRefresh={() => void refresh()}>
      <PageHead label="Shelf" title="Saved for later." quiet="No deadline on any of it." />
      {failed ? <ErrorNote message="Couldn't load your shelf. Check your connection." onRetry={() => void refresh()} /> : null}
      {data && data.length === 0 ? (
        <View style={{ marginTop: 28, gap: 12 }}>
          <Txt>
            Nothing saved yet. Use <Txt tone="ink">Save to shelf</Txt> on any pick in today&apos;s five to keep it here.
          </Txt>
          <Button label="Go to today" onPress={() => router.navigate("/today")} style={{ alignSelf: "flex-start" }} />
        </View>
      ) : null}
      {data && data.length > 0 ? (
        <View style={{ marginTop: 28, gap: 12 }}>
          {data.map((item) => (
            <ItemCard
              key={`${item.id}:${item.finished}`}
              item={{ ...item, stage: null, status: item.finished ? "finished" : "new", saved: true }}
              pathSlug={null}
            />
          ))}
        </View>
      ) : null}
    </Screen>
  );
}
