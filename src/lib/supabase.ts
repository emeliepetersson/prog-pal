import 'expo-sqlite/localStorage/install';

import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

import { backend } from '@/lib/env';

export const supabase = createClient(backend.supabaseUrl, backend.supabasePublishableKey, {
  auth: {
    storage: localStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Only refresh the session while the app is in the foreground.
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') {
      supabase.auth.startAutoRefresh();
    } else {
      supabase.auth.stopAutoRefresh();
    }
  });
}

/** Lightweight reachability check that needs no tables. */
export async function checkBackendHealth(): Promise<{ ok: boolean; detail: string }> {
  try {
    const res = await fetch(`${backend.supabaseUrl}/auth/v1/health`, {
      headers: { apikey: backend.supabasePublishableKey },
    });
    return { ok: res.ok, detail: res.ok ? 'Ansluten' : `HTTP ${res.status}` };
  } catch (e) {
    return { ok: false, detail: e instanceof Error ? e.message : 'Okänt fel' };
  }
}
