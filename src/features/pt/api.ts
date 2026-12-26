import { normalizeEmail } from '@/features/auth/helpers';
import { supabase } from '@/lib/supabase';

export type PtProfile = { id: string; name: string; email: string };

export async function createPtProfile(name: string, email: string): Promise<void> {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) throw userError ?? new Error('Not signed in');

  const { error } = await supabase
    .from('pts')
    .insert({ id: userData.user.id, name: name.trim(), email: normalizeEmail(email) });
  if (error) throw error;
}

export async function getPtProfile(id: string): Promise<PtProfile | null> {
  const { data, error } = await supabase.from('pts').select('id, name, email').eq('id', id).maybeSingle();
  if (error) throw error;
  return data;
}
