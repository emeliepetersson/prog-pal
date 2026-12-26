import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { VersionFooter } from '@/components/version-footer';
import { Brand, Spacing } from '@/constants/theme';
import { authErrorMessage, isValidEmail, normalizeEmail } from '@/features/auth/helpers';
import { supabase } from '@/lib/supabase';

export default function SignInScreen() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function sendCode() {
    const normalized = normalizeEmail(email);
    if (!isValidEmail(normalized)) {
      setError('Ange en giltig e-postadress.');
      return;
    }
    setBusy(true);
    setError(null);
    const { error: otpError } = await supabase.auth.signInWithOtp({
      email: normalized,
      options: { shouldCreateUser: true },
    });
    setBusy(false);
    if (otpError) {
      setError(authErrorMessage(otpError));
      return;
    }
    router.push({ pathname: '/verify', params: { email: normalized } });
  }

  return (
    <Screen centered>
      <View style={styles.hero}>
        <ThemedText type="title">ProgPal</ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.center}>
          Träning och kost, tillsammans med din PT. 💪
        </ThemedText>
      </View>

      <ThemedText type="smallBold">Logga in med e-post</ThemedText>
      <TextField
        value={email}
        onChangeText={setEmail}
        placeholder="namn@exempel.se"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="send"
        onSubmitEditing={sendCode}
        editable={!busy}
      />
      {error && <ThemedText style={{ color: Brand.danger }}>{error}</ThemedText>}
      <Button title={busy ? 'Skickar…' : 'Skicka kod'} onPress={sendCode} disabled={busy} />
      <ThemedText type="small" themeColor="textSecondary" style={styles.center}>
        Du får en kod via e-post. Inget lösenord behövs.
      </ThemedText>

      <View style={styles.spacer} />
      <VersionFooter />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: Spacing.two, marginBottom: Spacing.five },
  center: { textAlign: 'center' },
  spacer: { flexGrow: 1 },
});
