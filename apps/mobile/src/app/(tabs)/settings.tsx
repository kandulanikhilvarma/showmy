import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, TextInput, View } from "react-native";
import { PathForm } from "@/components/path-form";
import { Button, Card, PageHead, Screen, Txt } from "@/components/ui";
import { deleteAccount, signOut } from "@/lib/data";
import { useSignedIn } from "@/lib/session";
import { fonts, radius, useColors } from "@/theme";

function DeleteAccount() {
  const c = useColors();
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    setPending(true);
    setError("");
    const result = await deleteAccount(confirm);
    if (!result.ok) setError(result.message);
    setPending(false);
  };

  return (
    <Card style={{ marginTop: 24, gap: 12 }}>
      <Button
        kind="ghost"
        label={open ? "Delete account ▴" : "Delete account ▾"}
        onPress={() => setOpen(!open)}
        style={styles.left}
        selected={open}
      />
      {open ? (
        <View style={{ gap: 12 }}>
          <Txt variant="small" tone="ink2">
            This removes your account, path, shelf and progress for good. It can&apos;t be undone.
          </Txt>
          <Txt variant="small" tone="ink" nativeID="confirm-label">
            Type delete to confirm
          </Txt>
          <TextInput
            accessibilityLabelledBy="confirm-label"
            accessibilityLabel="Type delete to confirm"
            value={confirm}
            onChangeText={setConfirm}
            autoCapitalize="none"
            autoCorrect={false}
            style={[styles.input, { borderColor: c.line, backgroundColor: c.paper, color: c.ink }]}
          />
          <Button
            kind="danger"
            label={pending ? "Deleting…" : "Delete my account"}
            onPress={() => void submit()}
            disabled={pending}
            style={styles.left}
          />
          <Txt variant="small" tone="clay" accessibilityLiveRegion="polite">
            {error}
          </Txt>
        </View>
      ) : null}
    </Card>
  );
}

export default function Settings() {
  const { email, setup } = useSignedIn();
  const [saved, setSaved] = useState(false);

  return (
    <Screen>
      <PageHead label="Settings" title="Settings." />

      <View style={styles.section}>
        <Txt variant="label">Path and pace</Txt>
        <PathForm
          key={setup ? `${setup.path.slug}:${setup.level}:${setup.minutes}` : "none"}
          submitLabel="Save changes"
          defaults={setup ? { path: setup.path.slug, level: setup.level, minutes: setup.minutes } : undefined}
          onSaved={() => {
            setSaved(true);
            router.navigate("/today");
          }}
        />
        {setup ? (
          <Txt variant="small" style={{ marginTop: 12 }}>
            Days start at midnight in {setup.timeZone}.{saved ? " Saved." : ""}
          </Txt>
        ) : null}
      </View>

      <View style={styles.section}>
        <Txt variant="label">Appearance</Txt>
        <Txt style={{ marginTop: 12 }}>ShowMy follows your phone&apos;s light or dark setting.</Txt>
      </View>

      <View style={styles.section}>
        <Txt variant="label">Account</Txt>
        <Txt style={{ marginTop: 12 }}>
          Signed in as <Txt tone="ink">{email}</Txt>
        </Txt>
        <Button label="Sign out" onPress={() => void signOut()} style={[styles.left, { marginTop: 12 }]} />
        <DeleteAccount />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: 40 },
  left: { alignSelf: "flex-start" },
  input: {
    height: 44,
    borderWidth: 1,
    borderRadius: radius.button,
    paddingHorizontal: 12,
    fontFamily: fonts.sans,
    fontSize: 16,
  },
});
