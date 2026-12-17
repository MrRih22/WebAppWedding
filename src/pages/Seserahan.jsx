import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useData } from '../context/data';
import { useAction } from '../hooks/useAction';
import { useCrudForm } from '../hooks/useCrudForm';
import { formatIDR, sum, toNumber } from '../lib/format';
import { safeUrl } from '../lib/links';
import { compareText, matches } from '../lib/search';
import { Card, DataList, ErrorText, FormCard, MoneyField, RowActions, SelectField, StatusSelect, TextField, Toolbar } from '../components/ui';

const EMPTY = { item: '', harga: '', qty: 1, link: '', keterangan: '' };
const total = (s) => toNumber(s.harga) * toNumber(s.qty);
const SORTS = {
  Default: null,
  'Nama A-Z': (a, b) => compareText(a.item, b.item),
  'Nama Z-A': (a, b) => compareText(b.item, a.item),
  Termurah: (a, b) => total(a) - total(b),
  Termahal: (a, b) => total(b) - total(a),
};

function toPayload(v) {
  const link = v.link.trim();
  if (link && !safeUrl(link)) throw new Error('Link harus diawali http:// atau https://');
  return { item: v.item.trim(), harga: toNumber(v.harga), qty: Math.max(1, Math.round(toNumber(v.qty))), link, keterangan: v.keterangan.trim() };
}

export default function Seserahan() {
  const { seserahan, edit, remove } = useData();
  const form = useCrudForm('seserahan', EMPTY, toPayload, { status: 'Belum' });
  const { error, run } = useAction();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('Semua');
  const [sort, setSort] = useState('Default');

  const rows = seserahan.filter((s) => matches(search, s.item, s.keterangan, s.link) && (status === 'Semua' || s.status === status));
  if (SORTS[sort]) rows.sort(SORTS[sort]);

  const chart = [
    { name: 'Sudah dibeli', color: '#879A83', value: sum(seserahan.filter((s) => s.status === 'Sudah'), total) },
    { name: 'Belum dibeli', color: '#B5542F', value: sum(seserahan.filter((s) => s.status !== 'Sudah'), total) },
  ].filter((d) => d.value > 0);

  const columns = [
    { label: 'Item', render: (s) => (<><div>{s.item}</div>{s.keterangan && <div className="text-xs text-gray-500 font-normal">{s.keterangan}</div>}</>) },
    { label: 'Harga', render: (s) => formatIDR(s.harga) },
    { label: 'Qty', render: (s) => s.qty },
    { label: 'Total', render: (s) => formatIDR(total(s)) },
    { label: 'Link', render: (s) => safeUrl(s.link) ? <a href={safeUrl(s.link)} target="_blank" rel="noopener noreferrer" className="text-blue-700 underline inline-flex items-center gap-1 min-h-11"><ExternalLink size={14} aria-hidden="true" /> Beli</a> : '-' },
    { label: 'Status', render: (s) => <StatusSelect label={`Status ${s.item}`} value={s.status} options={['Belum', 'Sudah']} onChange={(value) => run(() => edit('seserahan', s.id, { status: value }))} /> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col xl:flex-row gap-6">
        <FormCard title="Seserahan" form={form} className="xl:w-2/3">
          <TextField label="Nama item" required className="col-span-full" {...form.bind('item')} />
          <MoneyField label="Harga satuan" required {...form.bind('harga')} />
          <TextField label="Qty" type="number" min="1" step="1" required {...form.bind('qty')} />
          <TextField label="Link barang (opsional)" type="url" {...form.bind('link')} />
          <TextField label="Keterangan" {...form.bind('keterangan')} />
        </FormCard>
        <Card className="xl:w-1/3">
          {chart.length === 0 ? <p className="text-sm text-gray-500">Belum ada data.</p> : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={chart} dataKey="value" innerRadius={55} outerRadius={85}>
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
      <Toolbar search={search} onSearch={setSearch} searchLabel="Cari item atau keterangan" count={`${rows.length} item`}>
        <SelectField label="Status" options={['Semua', 'Belum', 'Sudah']} value={status} onChange={(e) => setStatus(e.target.value)} />
        <SelectField label="Urutkan" options={Object.keys(SORTS)} value={sort} onChange={(e) => setSort(e.target.value)} />
      </Toolbar>
      <ErrorText>{error}</ErrorText>
      <DataList columns={columns} rows={rows} empty="Tidak ada seserahan yang cocok."
        actions={(s) => <RowActions name={s.item} onEdit={() => form.startEdit(s)} onDelete={() => run(() => remove('seserahan', s.id))} />} />
    </div>
  );
}
