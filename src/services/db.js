import { supabase } from '../supabaseClient';

function unwrap({ data, error }) {
  if (error) {
    if (import.meta.env.DEV) console.error(error);
    throw new Error('Gagal terhubung ke database. Coba lagi.');
  }
  return data;
}

// RLS tidak memberi error saat baris ditolak, hasilnya cuma kosong.
function expectRow(rows) {
  if (!rows?.length) throw new Error('Data tidak tersimpan. Muat ulang halaman lalu coba lagi.');
  return rows[0];
}

export const listRows = async (table) => unwrap(await supabase.from(table).select('*').order('id'));

export const insertRow = async (table, values) =>
  expectRow(unwrap(await supabase.from(table).insert({ id: Date.now(), ...values }).select()));

export const updateRow = async (table, id, patch) =>
  expectRow(unwrap(await supabase.from(table).update(patch).eq('id', id).select()));

export const deleteRow = async (table, id) => {
  expectRow(unwrap(await supabase.from(table).delete().eq('id', id).select()));
};

export const saveTarget = async (value) =>
  expectRow(unwrap(await supabase.from('config').upsert({ id: 1, rencanadana: value }).select()));

export async function findMember(userId) {
  return unwrap(await supabase.from('app_members').select('display_name').eq('user_id', userId).maybeSingle());
}

export function watchTables(onChange) {
  const channel = supabase
    .channel('wedding-changes')
    .on('postgres_changes', { event: '*', schema: 'public' }, (payload) => onChange(payload.table))
    .subscribe();
  return () => supabase.removeChannel(channel);
}
