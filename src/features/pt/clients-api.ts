import { normalizeEmail } from '@/features/auth/helpers';
import { supabase } from '@/lib/supabase';

export type ClientRow = {
  id: string;
  name: string;
  email: string;
  /** Has the client signed in at least once? */
  linked: boolean;
};

export async function listClients(): Promise<ClientRow[]> {
  const { data, error } = await supabase
    .from('clients')
    .select('id, name, email, user_id')
    .order('name');
  if (error) throw error;
  return (data ?? []).map((c) => ({ id: c.id, name: c.name, email: c.email, linked: c.user_id != null }));
}

export async function addClient(ptId: string, name: string, email: string): Promise<void> {
  const { error } = await supabase
    .from('clients')
    .insert({ pt_id: ptId, name: name.trim(), email: normalizeEmail(email) });
  if (error) {
    if (error.code === '23505') throw new Error('Du har redan en klient med den e-postadressen.');
    throw error;
  }
}
