import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useData } from '../context/data';
import { useAction } from '../hooks/useAction';
import { useCrudForm } from '../hooks/useCrudForm';
import { formatIDR, sum, toNumber } from '../lib/format';
import { Card, DataList, ErrorText, FormCard, MoneyField, RowActions, SelectField, TextField } from '../components/ui';

const CATEGORIES = ['Mahar ( Uang + Emas )', 'Seserahan', 'Biaya Gedung', 'Undangan', 'Souvenir', 'Katering', 'Penginapan', 'Paket Wedding Lengkap', 'Transportasi', 'Mc + Entertaint', 'Pengeluaran Lainnya'];
const COLORS = ['#2C362A', '#879A83', '#D4AF37', '#B5542F', '#3F6E8C', '#8C4F7A', '#57664F', '#E5C158', '#C98B6B', '#7FA7BD', '#6B6B6B'];
const EMPTY = { kategori: CATEGORIES[0], deskripsi: '', rencana: '', aktual: '', dibayar: '', jatuhtempo: '' };

const toPayload = (v) => ({
  kategori: v.kategori,
  deskripsi: v.deskripsi.trim(),
  rencana: toNumber(v.rencana),
  aktual: toNumber(v.aktual),
  dibayar: toNumber(v.dibayar),
  jatuhtempo: v.jatuhtempo,
});

export default function BudgetManager() {
  const { budgets, edit, remove } = useData();
  const form = useCrudForm('budgets', EMPTY, toPayload, { islunas: false });
  const { error, run } = useAction();

  const chart = CATEGORIES
    .map((name, i) => ({ name, color: COLORS[i], value: sum(budgets.filter((b) => b.kategori === name), (b) => b.aktual) }))
    .filter((d) => d.value > 0);

  const columns = [
    { label: 'Kategori & Deskripsi', render: (b) => (<><div className="font-medium">{b.deskripsi}</div><div className="text-xs text-gray-500">{b.kategori}</div></>) },
    { label: 'Rencana', render: (b) => formatIDR(b.rencana) },
    { label: 'Aktual', render: (b) => formatIDR(b.aktual) },
    { label: 'Dibayar', render: (b) => formatIDR(b.dibayar) },
    { label: 'Sisa', render: (b) => formatIDR(toNumber(b.aktual) - toNumber(b.dibayar)) },
    { label: 'Jatuh tempo', render: (b) => b.jatuhtempo || '-' },
    {
      label: 'Lunas',
      render: (b) => (
        <input type="checkbox" className="w-6 h-6 accent-sage-700" aria-label={`Lunas: ${b.deskripsi}`} checked={Boolean(b.islunas)}
          onChange={() => run(() => edit('budgets', b.id, { islunas: !b.islunas }))} />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col xl:flex-row gap-6">
        <FormCard title="Pengeluaran" form={form} className="xl:w-2/5">
          <SelectField label="Kategori" options={CATEGORIES} {...form.bind('kategori')} />
          <TextField label="Deskripsi" required {...form.bind('deskripsi')} />
          <MoneyField label="Budget rencana" required {...form.bind('rencana')} />
          <MoneyField label="Budget aktual" {...form.bind('aktual')} />
          <MoneyField label="Telah dibayar" {...form.bind('dibayar')} />
          <TextField label="Jatuh tempo" type="date" required {...form.bind('jatuhtempo')} />
        </FormCard>
        <Card title="Aktual per kategori" className="xl:w-3/5">
          {chart.length === 0 ? <p className="text-sm text-gray-500">Belum ada data.</p> : (
            <div className="h-96">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={chart} dataKey="value" innerRadius={55} outerRadius={90} paddingAngle={3}>
                    {chart.map((d) => <Cell key={d.name} fill={d.color} />)}
                  </Pie>
                  <Tooltip formatter={formatIDR} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>
      <ErrorText>{error}</ErrorText>
      <DataList columns={columns} rows={budgets} empty="Belum ada pengeluaran."
        actions={(b) => <RowActions name={b.deskripsi} onEdit={() => form.startEdit(b)} onDelete={() => run(() => remove('budgets', b.id))} />} />
    </div>
  );
}
