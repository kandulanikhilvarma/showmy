import { Redirect } from "expo-router";
import { ErrorNote, Loading, PageHead, Screen, Txt } from "@/components/ui";
import { useSession } from "@/lib/session";
import { configured } from "@/lib/supabase";

// The anchor screen: sends each person where they belong.
export default function Index() {
  const { session, setup, setupFailed, reloadSetup } = useSession();

  if (!configured) {
    return (
      <Screen>
        <PageHead label="Setup" title="Not connected yet.">
          <Txt>
            This build has no Supabase settings. Set EXPO_PUBLIC_SUPABASE_URL and
            EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY, then start it again.
          </Txt>
        </PageHead>
      </Screen>
    );
  }
  if (session === null) return <Redirect href="/signin" />;
  if (session && setupFailed) {
    return (
      <Screen>
        <PageHead label="Today" title="Couldn't load your path." />
        <ErrorNote message="Check your connection, then try again." onRetry={() => void reloadSetup()} />
      </Screen>
    );
  }
  if (session === undefined || setup === undefined) return <Loading />;
  return <Redirect href={setup ? "/today" : "/start"} />;
}
