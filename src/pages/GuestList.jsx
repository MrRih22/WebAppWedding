import { useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { useData } from '../context/data';
import { useAction } from '../hooks/useAction';
import { useCrudForm } from '../hooks/useCrudForm';
import { guestLink, invitationLink, safeUrl } from '../lib/links';
import { compareText, matches } from '../lib/search';
import { DataList, ErrorText, FormCard, RowActions, SelectField, StatusSelect, TextField, Toolbar } from '../components/ui';

const STATUSES = ['Belum Dikirim', 'Sudah Dikirim'];
const EMPTY = { nama: '', pihak: 'Azzam', hubungan: 'Keluarga', alamat: '', custom_link: '' };
const SORTS = {
  Default: null,
  'Nama A-Z': (a, b) => compareText(a.nama, b.nama),
  'Nama Z-A': (a, b) => compareText(b.nama, a.nama),
  'Pihak pengundang': (a, b) => compareText(a.pihak, b.pihak),
};

function toPayload(v) {
  const link = v.custom_link.trim();
  if (link && !safeUrl(link)) throw new Error('Link harus diawali http:// atau https://');
  return { nama: v.nama.trim(), pihak: v.pihak, hubungan: v.hubungan.trim(), alamat: v.alamat.trim(), custom_link: link || null };
}

export default function GuestList() {
  const { guests, edit, remove } = useData();
  const form = useCrudForm('guests', EMPTY, toPayload, { status: STATUSES[0] });
  const { error, run } = useAction();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('Semua');
  const [sort, setSort] = useState('Default');
  const [copiedId, setCopiedId] = useState(null);

  const rows = guests.filter((g) => matches(search, g.nama, g.alamat, g.hubungan, g.pihak, guestLink(g)) && (status === 'Semua' || g.status === status));
  if (SORTS[sort]) rows.sort(SORTS[sort]);

  const copy = (g) => run(async () => {
    try {
      await navigator.clipboard.writeText(guestLink(g));
    } catch {
      throw new Error('Gagal menyalin. Buka link lalu salin manual.');
    }
    setCopiedId(g.id);
    setTimeout(() => setCopiedId(null), 2000);
  });

  const columns = [
    { label: 'Nama', render: (g) => g.nama },
    { label: 'Pihak', render: (g) => g.pihak },
    { label: 'Hubungan', render: (g) => g.hubungan },
    { label: 'Alamat', render: (g) => g.alamat },
    { label: 'Undangan', render: (g) => <a href={guestLink(g)} target="_blank" rel="noopener noreferrer" className="text-blue-700 underline inline-flex items-center gap-1 min-h-11"><ExternalLink size={14} aria-hidden="true" /> Buka</a> },
    { label: 'Status', render: (g) => <StatusSelect label={`Status ${g.nama}`} value={g.status} options={STATUSES} onChange={(value) => run(() => edit('guests', g.id, { status: value }))} /> },
  ];

  return (
    <div className="space-y-6">
      <FormCard title="Tamu" form={form} columns="md:grid-cols-2 xl:grid-cols-4">
        <TextField label="Nama tamu" required {...form.bind('nama')} />
        <SelectField label="Pihak" options={['Azzam', 'Irma', 'Bersama']} {...form.bind('pihak')} />
        <TextField label="Hubungan" required {...form.bind('hubungan')} />
        <TextField label="Alamat / kota" required {...form.bind('alamat')} />
        <TextField label="Link undangan khusus (opsional)" type="url" className="col-span-full"
          hint={`Kosongkan untuk otomatis: ${invitationLink(form.values.nama)}`} {...form.bind('custom_link')} />
      </FormCard>
      <Toolbar search={search} onSearch={setSearch} searchLabel="Cari nama, alamat, hubungan, link" count={`${rows.length} tamu`}>
        <SelectField label="Status" options={['Semua', ...STATUSES]} value={status} onChange={(e) => setStatus(e.target.value)} />
        <SelectField label="Urutkan" options={Object.keys(SORTS)} value={sort} onChange={(e) => setSort(e.target.value)} />
      </Toolbar>
      <ErrorText>{error}</ErrorText>
      <DataList columns={columns} rows={rows} empty="Tidak ada tamu yang cocok."
        actions={(g) => (
          <RowActions name={g.nama} onEdit={() => form.startEdit(g)} onDelete={() => run(() => remove('guests', g.id))}>
            <button type="button" onClick={() => copy(g)} aria-label={`Salin link ${g.nama}`} className="min-h-11 px-3 rounded-lg bg-gray-100 text-xs font-semibold inline-flex items-center gap-1">
              {copiedId === g.id ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
              {copiedId === g.id ? 'Disalin' : 'Salin'}
            </button>
          </RowActions>
        )} />
    </div>
  );
}
