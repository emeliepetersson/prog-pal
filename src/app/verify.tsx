import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';

import { Button } from '@/components/button';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { Brand } from '@/constants/theme';
import { authErrorMessage } from '@/features/auth/helpers';
import { supabase } from '@/lib/supabase';

const RESEND_SECONDS = 60;

export default function VerifyScreen() {
  const { email } = useLocalSearchParams<{ email: string }>();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  async function verify(token = code) {
    const clean = token.replace(/\D/g, '');
    if (clean.length < 6) {
      setError('Ange koden från mejlet.');
      return;
    }
    setBusy(true);
    setError(null);
    const { error: verifyError } = await supabase.auth.verifyOtp({ email, token: clean, type: 'email' });
    setBusy(false);
    // On success the auth state changes and the router moves on by itself.
    if (verifyError) setError(authErrorMessage(verifyError));
  }

  async function resend() {
    setError(null);
    setInfo(null);
    const { error: otpError } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
    if (otpError) {
      setError(authErrorMessage(otpError));
    } else {
      setInfo('En ny kod är skickad.');
      setCooldown(RESEND_SECONDS);
    }
  }

  return (
    <Screen>
      <ThemedText type="subtitle">Ange koden</ThemedText>
      <ThemedText themeColor="textSecondary">
        Vi har skickat en kod till {email}. Kolla skräpposten om du inte hittar mejlet.
      </ThemedText>
      <TextField
        value={code}
        onChangeText={(text) => {
          const digits = text.replace(/\D/g, '').slice(0, 8);
          setCode(digits);
          if (digits.length === 6 || digits.length === 8) verify(digits);
        }}
        placeholder="123456"
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        autoFocus
        maxLength={8}
        editable={!busy}
        style={styles.code}
      />
      {error && <ThemedText style={{ color: Brand.danger }}>{error}</ThemedText>}
      {info && <ThemedText themeColor="textSecondary">{info}</ThemedText>}
      <Button title={busy ? 'Kontrollerar…' : 'Logga in'} onPress={() => verify()} disabled={busy} />
      <Button
        title={cooldown > 0 ? `Skicka ny kod (${cooldown})` : 'Skicka ny kod'}
        variant="secondary"
        onPress={resend}
        disabled={cooldown > 0 || busy}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  code: { fontSize: 28, letterSpacing: 8, textAlign: 'center' },
});
