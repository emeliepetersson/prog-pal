import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Brand, Spacing } from '@/constants/theme';
import { useAuth } from '@/features/auth/auth-provider';
import { createPtProfile } from '@/features/pt/api';

/** Signed in, but not a PT and not added as a client by any PT (or role unknown). */
export default function OnboardingScreen() {
  const { session, role, refreshRole, signOut } = useAuth();
  const email = session?.user.email ?? '';
  const [mode, setMode] = useState<'choose' | 'pt'>('choose');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function retry() {
    setBusy(true);
    setError(null);
    try {
      await refreshRole();
    } catch {
      setError('Kunde inte nå servern. Kontrollera internetanslutningen.');
    } finally {
      setBusy(false);
    }
  }

  async function createPt() {
    if (!name.trim()) {
      setError('Ange ditt namn.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await createPtProfile(name, email);
      await refreshRole(); // role becomes 'pt' and the router moves on
    } catch {
      setError('Kunde inte skapa kontot. Försök igen.');
      setBusy(false);
    }
  }

  // Role could not be determined (offline / backend error).
  if (role === null) {
    return (
      <Screen centered>
        <ThemedText type="subtitle">Ingen anslutning</ThemedText>
        <ThemedText themeColor="textSecondary">Vi kunde inte hämta ditt konto just nu.</ThemedText>
        {error && <ThemedText style={{ color: Brand.danger }}>{error}</ThemedText>}
        <Button title={busy ? 'Försöker…' : 'Försök igen'} onPress={retry} disabled={busy} />
        <Button title="Logga ut" variant="secondary" onPress={signOut} />
      </Screen>
    );
  }

  if (mode === 'pt') {
    return (
      <Screen centered>
        <ThemedText type="subtitle">Skapa PT-konto</ThemedText>
        <ThemedText themeColor="textSecondary">
          Ditt namn visas för dina klienter. Du loggar in med {email}.
        </ThemedText>
        <TextField
          value={name}
          onChangeText={setName}
          placeholder="Namn eller företagsnamn"
          autoCapitalize="words"
          autoComplete="name"
          textContentType="name"
          returnKeyType="done"
          onSubmitEditing={createPt}
          editable={!busy}
          autoFocus
        />
        {error && <ThemedText style={{ color: Brand.danger }}>{error}</ThemedText>}
        <Button title={busy ? 'Skapar…' : 'Skapa konto'} onPress={createPt} disabled={busy} />
        <Button title="Tillbaka" variant="secondary" onPress={() => setMode('choose')} disabled={busy} />
      </Screen>
    );
  }

  return (
    <Screen centered>
      <ThemedText type="subtitle">Välkommen!</ThemedText>
      <ThemedText themeColor="textSecondary">
        Vi hittade inget konto för {email}.
      </ThemedText>

      <ThemedView type="backgroundElement" style={styles.card}>
        <ThemedText type="smallBold">Är du klient?</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          Be din PT lägga till dig med e-postadressen {email}. Tryck sedan på Försök igen.
        </ThemedText>
        <Button title={busy ? 'Kollar…' : 'Försök igen'} variant="secondary" onPress={retry} disabled={busy} />
      </ThemedView>

      <ThemedView type="backgroundElement" style={styles.card}>
        <ThemedText type="smallBold">Är du PT?</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          Skapa ett konto och lägg till dina klienter.
        </ThemedText>
        <Button title="Jag är PT – skapa konto" onPress={() => setMode('pt')} />
      </ThemedView>

      {error && <ThemedText style={{ color: Brand.danger }}>{error}</ThemedText>}
      <View style={styles.spacer} />
      <Button title="Logga ut / byt e-post" variant="secondary" onPress={signOut} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 14, padding: Spacing.three, gap: Spacing.two },
  spacer: { height: Spacing.three },
});
