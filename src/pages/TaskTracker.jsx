import { useState } from 'react';
import { useData } from '../context/data';
import { useAction } from '../hooks/useAction';
import { useCrudForm } from '../hooks/useCrudForm';
import { compareDate, compareText, matches } from '../lib/search';
import { DataList, ErrorText, FormCard, RowActions, SelectField, StatusSelect, TextField, Toolbar } from '../components/ui';

const STATUSES = ['Belum', 'In Progress', 'Selesai'];
const PICS = ['Azzam', 'Irma', 'Bersama'];
const EMPTY = { jenis: '', pic: 'Azzam', deadline: '', status: 'Belum' };
const SORTS = {
  Default: null,
  'Deadline terdekat': (a, b) => compareDate(a.deadline, b.deadline),
  'Nama A-Z': (a, b) => compareText(a.jenis, b.jenis),
  'Nama Z-A': (a, b) => compareText(b.jenis, a.jenis),
};
const toPayload = (v) => ({ jenis: v.jenis.trim(), pic: v.pic, deadline: v.deadline, status: v.status });

export default function TaskTracker() {
  const { tasks, edit, remove } = useData();
  const form = useCrudForm('tasks', EMPTY, toPayload);
  const { error, run } = useAction();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('Semua');
  const [sort, setSort] = useState('Default');

  const rows = tasks.filter((t) => matches(search, t.jenis, t.pic) && (status === 'Semua' || t.status === status));
  if (SORTS[sort]) rows.sort(SORTS[sort]);

  const columns = [
    { label: 'Tugas', render: (t) => t.jenis },
    { label: 'PIC', render: (t) => t.pic },
    { label: 'Deadline', render: (t) => t.deadline || '-' },
    { label: 'Status', render: (t) => <StatusSelect label={`Status ${t.jenis}`} value={t.status} options={STATUSES} onChange={(value) => run(() => edit('tasks', t.id, { status: value }))} /> },
  ];

  return (
    <div className="space-y-6">
      <FormCard title="Tugas" form={form} columns="md:grid-cols-4">
        <TextField label="Nama tugas" required {...form.bind('jenis')} />
        <SelectField label="PIC" options={PICS} {...form.bind('pic')} />
        <TextField label="Deadline" type="date" required {...form.bind('deadline')} />
        <SelectField label="Status" options={STATUSES} {...form.bind('status')} />
      </FormCard>
      <Toolbar search={search} onSearch={setSearch} searchLabel="Cari tugas atau PIC" count={`${rows.length} tugas`}>
        <SelectField label="Status" options={['Semua', ...STATUSES]} value={status} onChange={(e) => setStatus(e.target.value)} />
        <SelectField label="Urutkan" options={Object.keys(SORTS)} value={sort} onChange={(e) => setSort(e.target.value)} />
      </Toolbar>
      <ErrorText>{error}</ErrorText>
      <DataList columns={columns} rows={rows} empty="Tidak ada tugas yang cocok."
        actions={(t) => <RowActions name={t.jenis} onEdit={() => form.startEdit(t)} onDelete={() => run(() => remove('tasks', t.id))} />} />
    </div>
  );
}
