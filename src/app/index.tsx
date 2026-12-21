import { Link, router } from 'expo-router';
import * as Updates from 'expo-updates';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { appEnv } from '@/lib/env';

// Shows when the running JS was published, so it's easy to see that an OTA arrived.
const versionLabel =
  Updates.isEmbeddedLaunch || !Updates.createdAt
    ? 'inbyggd version'
    : `uppdaterad ${Updates.createdAt.toLocaleString('sv-SE', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      })}`;

export default function WelcomeScreen() {
  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedView style={styles.hero}>
          <ThemedText type="title">ProgPal</ThemedText>
          <ThemedText themeColor="textSecondary" style={styles.tagline}>
            Träning och kost, tillsammans med din PT. 💪
          </ThemedText>
        </ThemedView>

        <ThemedView style={styles.actions}>
          <Button title="Jag är PT" onPress={() => router.push('/pt')} />
          <Button title="Jag är klient" variant="secondary" onPress={() => router.push('/client')} />
        </ThemedView>

        <Link href="/status" style={styles.footer}>
          <ThemedText type="small" themeColor="textSecondary">
            {appEnv === 'prod' ? 'Produktion' : 'Utveckling'} · {versionLabel} · Status
          </ThemedText>
        </Link>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, flexDirection: 'row', justifyContent: 'center' },
  safeArea: {
    flex: 1,
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.three,
    gap: Spacing.four,
  },
  hero: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: Spacing.two },
  tagline: { textAlign: 'center' },
  actions: { gap: Spacing.three },
  footer: { alignSelf: 'center', padding: Spacing.two },
});
