import { PathForm } from "@/components/path-form";
import { PageHead, Screen, Txt } from "@/components/ui";

export default function Start() {
  return (
    <Screen>
      <PageHead label="Set up" title="Choose one path." quiet="Change it any time.">
        <Txt>
          Each day you get five picks for it: videos, podcast episodes and books, ordered from basics to depth. Pick
          where you are and how long you have.
        </Txt>
      </PageHead>
      <PathForm submitLabel="Show me today's five" />
    </Screen>
  );
}
