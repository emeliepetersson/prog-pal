import { Link } from 'expo-router';
import * as Updates from 'expo-updates';
import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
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

export function VersionFooter() {
  return (
    <Link href="/status" style={styles.footer}>
      <ThemedText type="small" themeColor="textSecondary">
        {appEnv === 'prod' ? 'Produktion' : 'Utveckling'} · {versionLabel} · Status
      </ThemedText>
    </Link>
  );
}

const styles = StyleSheet.create({
  footer: { alignSelf: 'center', padding: Spacing.two },
});
