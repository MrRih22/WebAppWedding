import { useData } from '../context/data';
import { useAction } from '../hooks/useAction';
import { useCrudForm } from '../hooks/useCrudForm';
import { formatIDR, sum, toNumber } from '../lib/format';
import { DataList, ErrorText, FormCard, Highlight, MoneyField, RowActions, StatusSelect, TextField } from '../components/ui';

const EMPTY = { item: '', harga: '', keterangan: '' };
const toPayload = (v) => ({ item: v.item.trim(), harga: toNumber(v.harga), keterangan: v.keterangan.trim() });

export default function Mahar() {
  const { mahar, edit, remove } = useData();
  const form = useCrudForm('mahar', EMPTY, toPayload, { status: 'Belum' });
  const { error, run } = useAction();

  const columns = [
    { label: 'Item', render: (m) => m.item },
    { label: 'Harga', render: (m) => formatIDR(m.harga) },
    { label: 'Keterangan', render: (m) => m.keterangan || '-' },
    { label: 'Status', render: (m) => <StatusSelect label={`Status ${m.item}`} value={m.status} options={['Belum', 'Sudah']} onChange={(status) => run(() => edit('mahar', m.id, { status }))} /> },
  ];

  return (
    <div className="space-y-6">
      <Highlight label="Total Estimasi Mahar" value={sum(mahar, (m) => m.harga)} />
      <FormCard title="Mahar" form={form} columns="md:grid-cols-3">
        <TextField label="Nama mahar" required placeholder="Emas 10 gram" {...form.bind('item')} />
        <MoneyField label="Perkiraan harga" required {...form.bind('harga')} />
        <TextField label="Keterangan" {...form.bind('keterangan')} />
      </FormCard>
      <ErrorText>{error}</ErrorText>
      <DataList columns={columns} rows={mahar} empty="Belum ada mahar."
        actions={(m) => <RowActions name={m.item} onEdit={() => form.startEdit(m)} onDelete={() => run(() => remove('mahar', m.id))} />} />
    </div>
  );
}
