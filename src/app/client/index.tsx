import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { VersionFooter } from '@/components/version-footer';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useAuth } from '@/features/auth/auth-provider';
import { getMyClientRecords, type MyClientRecord } from '@/features/client/api';

export default function ClientHomeScreen() {
  const { session, signOut } = useAuth();
  const [records, setRecords] = useState<MyClientRecord[]>([]);

  useEffect(() => {
    if (session) getMyClientRecords(session.user.id).then(setRecords).catch(() => {});
  }, [session]);

  const me = records[0];

  return (
    <ThemedView style={styles.fill}>
      <ScrollView contentContainerStyle={styles.content}>
        <ThemedText type="subtitle">Hej {me?.name ?? ''}!</ThemedText>
        {records.map((r) => (
          <ThemedView key={r.id} type="backgroundElement" style={styles.card}>
            <ThemedText type="small" themeColor="textSecondary">
              Din PT
            </ThemedText>
            <ThemedText type="smallBold">{r.pt?.name ?? '–'}</ThemedText>
          </ThemedView>
        ))}
        <ThemedText themeColor="textSecondary">
          Här kommer du att se dina scheman och mål, och logga dina pass.
        </ThemedText>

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
  card: { borderRadius: 14, padding: Spacing.three, gap: Spacing.one },
  spacer: { flexGrow: 1, minHeight: Spacing.four },
});
