import { supabase } from '@/lib/supabase';

export type MyClientRecord = {
  id: string;
  name: string;
  pt: { id: string; name: string } | null;
};

/** The signed-in client's own record(s), with their PT's name. */
export async function getMyClientRecords(userId: string): Promise<MyClientRecord[]> {
  const { data, error } = await supabase
    .from('clients')
    .select('id, name, pt:pts(id, name)')
    .eq('user_id', userId);
  if (error) throw error;
  return (data ?? []) as unknown as MyClientRecord[];
}
