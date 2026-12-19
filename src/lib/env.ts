import * as Updates from 'expo-updates';

/**
 * Which backend the app talks to.
 *
 * The environment is chosen at runtime from the EAS Update channel of the
 * installed build, so one JS bundle works for every build:
 *   - channel "production"            -> prod
 *   - channel "preview" / "development" / none (dev server, Expo Go) -> dev
 *
 * Supabase publishable keys are designed to be public (they ship inside the
 * app anyway), so they live in the repo. Data is protected by Row Level
 * Security, never by keeping these values secret.
 * NEVER put a secret key (sb_secret_...) or the database password here.
 */

export type AppEnv = 'dev' | 'prod';

type BackendConfig = {
  supabaseUrl: string;
  supabasePublishableKey: string;
};

const backends: Record<AppEnv, BackendConfig> = {
  dev: {
    supabaseUrl: 'https://affwaibqllxqwgycejxu.supabase.co',
    supabasePublishableKey: 'sb_publishable_Aks7tYczSLDYSxYO3ihJtg_75kYnzl7',
  },
  prod: {
    supabaseUrl: 'https://mrtlcydbqittctgxmytb.supabase.co',
    supabasePublishableKey: 'sb_publishable_URKEnkkmvbdap0cuC8bwuA_mC503JSq',
  },
};

function resolveEnv(): AppEnv {
  // Local override, e.g. EXPO_PUBLIC_APP_ENV=prod npx expo start
  const override = process.env.EXPO_PUBLIC_APP_ENV;
  if (override === 'dev' || override === 'prod') return override;

  return Updates.channel === 'production' ? 'prod' : 'dev';
}

export const appEnv: AppEnv = resolveEnv();
export const backend: BackendConfig = backends[appEnv];
