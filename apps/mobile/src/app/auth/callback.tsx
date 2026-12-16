import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Button, ErrorNote, Loading, PageHead, Screen } from "@/components/ui";
import { exchangeError, readSignInLink } from "@/lib/auth-link";
import { supabase } from "@/lib/supabase";

// The emailed link opens the app here (showmy://auth/callback?code=…). The code
// is swapped for a session with the verifier this phone saved when it asked
// for the link (PKCE).
export default function AuthCallback() {
  const params = useLocalSearchParams();
  const [error, setError] = useState<string | null>(null);
  const link = readSignInLink(params);
  const code = "code" in link ? link.code : null;

  useEffect(() => {
    if (!code) return;
    let cancelled = false;
    supabase()
      .auth.exchangeCodeForSession(code)
      .then(({ error: failed }) => {
        if (cancelled) return;
        if (failed) setError(exchangeError(failed.message));
        else router.replace("/");
      });
    return () => {
      cancelled = true;
    };
  }, [code]);

  const message = "error" in link ? link.error : error;
  if (!message) return <Loading />;
  return (
    <Screen>
      <PageHead label="Sign in" title="Not signed in yet." />
      <ErrorNote message={message} />
      <Button kind="raised" label="Ask for a new link" onPress={() => router.replace("/")} style={{ marginTop: 16, alignSelf: "flex-start" }} />
    </Screen>
  );
}
