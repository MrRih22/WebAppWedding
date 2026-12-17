import { useData } from '../context/data';
import { useAction } from '../hooks/useAction';
import { useCrudForm } from '../hooks/useCrudForm';
import { financeSummary } from '../lib/finance';
import { formatIDR, toNumber } from '../lib/format';
import { DataList, ErrorText, FormCard, Highlight, MoneyField, RowActions, SelectField, TextField } from '../components/ui';

const EMPTY = { nama: 'Azzam', jumlah: '', tanggal: '' };
const toPayload = (v) => ({ nama: v.nama, jumlah: toNumber(v.jumlah), tanggal: v.tanggal });

export default function Nabung() {
  const { savings, budgets, target, remove } = useData();
  const form = useCrudForm('savings', EMPTY, toPayload);
  const { error, run } = useAction();
  const { terkumpul } = financeSummary({ budgets, savings, target });

  const columns = [
    { label: 'Nama', render: (s) => s.nama },
    { label: 'Tanggal', render: (s) => s.tanggal },
    { label: 'Jumlah', render: (s) => formatIDR(s.jumlah) },
  ];

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-4">
        <Highlight label="Total Dana Terkumpul" value={terkumpul} />
        <Highlight label="Target Rencana Dana" value={target} />
      </div>
      <FormCard title="Tabungan" form={form} columns="md:grid-cols-3">
        <SelectField label="Nama" options={['Azzam', 'Irma']} {...form.bind('nama')} />
        <MoneyField label="Jumlah" required {...form.bind('jumlah')} />
        <TextField label="Tanggal" type="date" required {...form.bind('tanggal')} />
      </FormCard>
      <ErrorText>{error}</ErrorText>
      <DataList columns={columns} rows={savings} empty="Belum ada tabungan."
        actions={(s) => <RowActions name={`${s.nama} ${formatIDR(s.jumlah)}`} onEdit={() => form.startEdit(s)} onDelete={() => run(() => remove('savings', s.id))} />} />
    </div>
  );
}
