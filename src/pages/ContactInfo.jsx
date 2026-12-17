import { useState } from 'react';
import { Phone } from 'lucide-react';
import { useData } from '../context/data';
import { useAction } from '../hooks/useAction';
import { useCrudForm } from '../hooks/useCrudForm';
import { whatsappLink } from '../lib/links';
import { matches } from '../lib/search';
import { Card, ErrorText, FormCard, RowActions, SelectField, TextField, Toolbar } from '../components/ui';

const EMPTY = { nama: '', role: '', nohp: '', notes: '' };
const toPayload = (v) => ({ nama: v.nama.trim(), role: v.role.trim(), nohp: v.nohp.trim(), notes: v.notes.trim() });

export default function ContactInfo() {
  const { contacts, remove } = useData();
  const form = useCrudForm('contacts', EMPTY, toPayload);
  const { error, run } = useAction();
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('Semua');

  const roles = ['Semua', ...new Set(contacts.map((c) => c.role).filter(Boolean))];
  // Role yang dipilih bisa hilang setelah kontaknya dihapus.
  const activeRole = roles.includes(role) ? role : 'Semua';
  const rows = contacts.filter((c) => matches(search, c.nama, c.role, c.nohp, c.notes) && (activeRole === 'Semua' || c.role === activeRole));

  return (
    <div className="space-y-6">
      <FormCard title="Kontak Vendor/Keluarga" form={form} columns="md:grid-cols-4">
        <TextField label="Nama" required {...form.bind('nama')} />
        <TextField label="Role" required placeholder="WO / MUA / Keluarga" {...form.bind('role')} />
        <TextField label="Nomor WhatsApp" type="tel" required {...form.bind('nohp')} />
        <TextField label="Catatan" {...form.bind('notes')} />
      </FormCard>
      <Toolbar search={search} onSearch={setSearch} searchLabel="Cari nama, role, nomor HP" count={`${rows.length} kontak`}>
        <SelectField label="Role" options={roles} value={activeRole} onChange={(e) => setRole(e.target.value)} />
      </Toolbar>
      <ErrorText>{error}</ErrorText>
      {rows.length === 0 && <Card><p className="text-center text-sm text-gray-500">Tidak ada kontak yang cocok.</p></Card>}
      <ul className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {rows.map((c) => (
          <li key={c.id} className="bg-white p-5 rounded-2xl shadow-sm border border-sage-100 flex flex-col break-words">
            <div className="flex justify-between items-start gap-2 mb-2">
              <h3 className="font-bold text-sage-900 text-lg min-w-0">{c.nama}</h3>
              <span className="bg-sage-50 text-sage-900 text-xs px-2.5 py-1 rounded-md font-semibold">{c.role}</span>
            </div>
            <p className="text-sm text-gray-600 flex items-center gap-2 mb-2"><Phone size={14} aria-hidden="true" /> {c.nohp}</p>
            {c.notes && <p className="text-xs text-gray-600 bg-gray-50 p-2 rounded-lg">{c.notes}</p>}
            <div className="mt-auto pt-3">
              <RowActions name={c.nama} onEdit={() => form.startEdit(c)} onDelete={() => run(() => remove('contacts', c.id))}>
                {whatsappLink(c.nohp) && <a href={whatsappLink(c.nohp)} target="_blank" rel="noopener noreferrer" className="mr-auto min-h-11 px-4 inline-flex items-center rounded-lg bg-sage-700 text-white text-sm font-semibold">Chat WA</a>}
              </RowActions>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
