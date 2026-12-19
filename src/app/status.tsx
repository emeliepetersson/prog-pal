import Constants from 'expo-constants';
import * as Updates from 'expo-updates';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Brand, Spacing } from '@/constants/theme';
import { appEnv, backend } from '@/lib/env';
import { checkBackendHealth } from '@/lib/supabase';

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
      <ThemedText type="small" style={styles.value} selectable>
        {value}
      </ThemedText>
    </View>
  );
}

export default function StatusScreen() {
  const [health, setHealth] = useState<{ ok: boolean; detail: string } | null>(null);
  const [updateMsg, setUpdateMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    checkBackendHealth().then(setHealth);
  }, []);

  async function checkForUpdate() {
    if (!Updates.isEnabled) {
      setUpdateMsg('OTA-uppdateringar är inte aktiva i det här läget (t.ex. dev-server).');
      return;
    }
    setBusy(true);
    try {
      const result = await Updates.checkForUpdateAsync();
      if (!result.isAvailable) {
        setUpdateMsg('Du har senaste versionen.');
        return;
      }
      setUpdateMsg('Laddar ner uppdatering…');
      await Updates.fetchUpdateAsync();
      await Updates.reloadAsync();
    } catch (e) {
      setUpdateMsg(e instanceof Error ? e.message : 'Kunde inte söka efter uppdatering.');
    } finally {
      setBusy(false);
    }
  }

  const updateLabel = Updates.isEmbeddedLaunch
    ? 'Inbyggd i bygget'
    : `${Updates.updateId?.slice(0, 8) ?? '–'} (${Updates.createdAt?.toLocaleString('sv-SE') ?? '–'})`;

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <ThemedView type="backgroundElement" style={styles.card}>
          <Row label="Miljö" value={appEnv === 'prod' ? 'Produktion' : 'Utveckling'} />
          <Row label="Appversion" value={Constants.expoConfig?.version ?? '–'} />
          <Row label="Kanal" value={Updates.channel ?? 'ingen (dev)'} />
          <Row label="Runtime" value={Updates.runtimeVersion?.slice(0, 12) ?? '–'} />
          <Row label="Uppdatering" value={updateLabel} />
        </ThemedView>

        <ThemedView type="backgroundElement" style={styles.card}>
          <Row label="Supabase" value={backend.supabaseUrl.replace('https://', '')} />
          <View style={styles.row}>
            <ThemedText type="small" themeColor="textSecondary">
              Anslutning
            </ThemedText>
            <ThemedText
              type="smallBold"
              style={{ color: health == null ? undefined : health.ok ? Brand.success : Brand.danger }}>
              {health?.detail ?? 'Kontrollerar…'}
            </ThemedText>
          </View>
        </ThemedView>

        <Button title={busy ? 'Söker…' : 'Sök efter uppdatering'} disabled={busy} onPress={checkForUpdate} />
        {updateMsg && (
          <ThemedText type="small" themeColor="textSecondary" style={styles.center}>
            {updateMsg}
          </ThemedText>
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: Spacing.four, gap: Spacing.three },
  card: { borderRadius: 14, padding: Spacing.three, gap: Spacing.two },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.three },
  value: { flexShrink: 1, textAlign: 'right' },
  center: { textAlign: 'center' },
});
