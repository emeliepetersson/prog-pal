import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { VersionFooter } from '@/components/version-footer';
import { Brand, MaxContentWidth, Spacing } from '@/constants/theme';
import { useAuth } from '@/features/auth/auth-provider';
import { isValidEmail, normalizeEmail } from '@/features/auth/helpers';
import { getPtProfile } from '@/features/pt/api';
import { addClient, listClients, type ClientRow } from '@/features/pt/clients-api';

async function fetchData(ptId: string) {
  try {
    const [profile, clients] = await Promise.all([getPtProfile(ptId), listClients()]);
    return { ok: true as const, ptName: profile?.name ?? null, clients };
  } catch {
    return { ok: false as const };
  }
}

export default function PtHomeScreen() {
  const { session, signOut } = useAuth();
  const ptId = session?.user.id ?? '';
  const [ptName, setPtName] = useState<string | null>(null);
  const [clients, setClients] = useState<ClientRow[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const apply = useCallback((result: Awaited<ReturnType<typeof fetchData>>) => {
    if (result.ok) {
      setPtName(result.ptName);
      setClients(result.clients);
    } else {
      setError('Kunde inte hämta klienter.');
    }
  }, []);

  const load = useCallback(async () => apply(await fetchData(ptId)), [apply, ptId]);

  useEffect(() => {
    fetchData(ptId).then(apply);
  }, [apply, ptId]);

  async function onRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  async function submit() {
    const cleanEmail = normalizeEmail(email);
    if (!name.trim() || !isValidEmail(cleanEmail)) {
      setError('Ange namn och en giltig e-postadress.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await addClient(ptId, name, cleanEmail);
      setName('');
      setEmail('');
      setShowAdd(false);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Kunde inte lägga till klienten.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <ThemedView style={styles.fill}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        <ThemedText type="subtitle">Hej {ptName ?? ''}!</ThemedText>

        {clients.length === 0 ? (
          <ThemedText themeColor="textSecondary">
            Du har inga klienter än. Lägg till en klient med deras e-postadress, så kan de logga in direkt.
          </ThemedText>
        ) : (
          clients.map((c) => (
            <ThemedView key={c.id} type="backgroundElement" style={styles.card}>
              <ThemedText type="smallBold">{c.name}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {c.email} · {c.linked ? 'Har loggat in' : 'Har inte loggat in än'}
              </ThemedText>
            </ThemedView>
          ))
        )}

        {showAdd ? (
          <ThemedView type="backgroundElement" style={styles.card}>
            <ThemedText type="smallBold">Ny klient</ThemedText>
            <TextField value={name} onChangeText={setName} placeholder="Namn" autoCapitalize="words" editable={!busy} />
            <TextField
              value={email}
              onChangeText={setEmail}
              placeholder="E-post"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!busy}
            />
            <Button title={busy ? 'Sparar…' : 'Lägg till'} onPress={submit} disabled={busy} />
            <Button title="Avbryt" variant="secondary" onPress={() => setShowAdd(false)} disabled={busy} />
          </ThemedView>
        ) : (
          <Button title="Lägg till klient" onPress={() => setShowAdd(true)} />
        )}

        {error && <ThemedText style={{ color: Brand.danger }}>{error}</ThemedText>}

        <View style={styles.spacer} />
        <Button title="Logga ut" variant="secondary" onPress={signOut} />
        <VersionFooter />
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    padding: Spacing.four,
    gap: Spacing.three,
  },
  card: { borderRadius: 14, padding: Spacing.three, gap: Spacing.two },
  spacer: { flexGrow: 1, minHeight: Spacing.four },
});
