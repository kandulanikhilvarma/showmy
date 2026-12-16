import { useState } from "react";
import { StyleSheet, TextInput, View } from "react-native";
import { Button, Card, PageHead, Screen, Txt } from "@/components/ui";
import { sendSignInLink } from "@/lib/data";
import { fonts, radius, useColors } from "@/theme";

export default function SignIn() {
  const c = useColors();
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);

  const submit = async () => {
    setPending(true);
    setError("");
    const result = await sendSignInLink(email);
    if (result.ok) setSentTo(email.trim().toLowerCase());
    else setError(result.message);
    setPending(false);
  };

  return (
    <Screen>
      <PageHead label="Sign in" title="Your path is waiting." quiet="No password needed.">
        <Txt>
          Enter your email and we&apos;ll send a link. Open it on this phone to sign in. New here? The same link creates
          your account.
        </Txt>
      </PageHead>

      <Card style={styles.card}>
        {sentTo ? (
          <View accessibilityRole="summary" accessibilityLiveRegion="polite" style={{ gap: 8 }}>
            <Txt variant="title">Check your inbox.</Txt>
            <Txt>
              We sent a sign-in link to <Txt tone="ink">{sentTo}</Txt>. It works once and expires in an hour. Nothing
              there? Look in spam, or try again in a minute.
            </Txt>
            <Button kind="ghost" label="Use a different email" onPress={() => setSentTo(null)} style={styles.left} />
          </View>
        ) : (
          <View style={{ gap: 12 }}>
            <Txt variant="button" nativeID="email-label">
              Email
            </Txt>
            <TextInput
              accessibilityLabelledBy="email-label"
              accessibilityLabel="Email"
              value={email}
              onChangeText={setEmail}
              onSubmitEditing={() => void submit()}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              keyboardType="email-address"
              textContentType="emailAddress"
              returnKeyType="send"
              placeholder="you@example.com"
              placeholderTextColor={c.muted}
              style={[styles.input, { borderColor: c.line, backgroundColor: c.paper, color: c.ink }]}
            />
            <Button
              kind="raised"
              label={pending ? "Sending…" : "Email me a sign-in link"}
              onPress={() => void submit()}
              disabled={pending}
              style={styles.submit}
            />
            <Txt variant="small" tone="clay" accessibilityLiveRegion="polite">
              {error}
            </Txt>
          </View>
        )}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: 28, padding: 20 },
  input: {
    height: 46,
    borderWidth: 1,
    borderRadius: radius.button,
    paddingHorizontal: 12,
    fontFamily: fonts.sans,
    fontSize: 16,
  },
  submit: { minHeight: 46 },
  left: { alignSelf: "flex-start", paddingHorizontal: 0 },
});
