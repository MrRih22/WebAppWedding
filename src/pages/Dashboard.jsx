import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useData } from '../context/data';
import { useAction } from '../hooks/useAction';
import { financeSummary } from '../lib/finance';
import { formatIDR, toNumber } from '../lib/format';
import { Button, Card, ErrorText, MoneyField } from '../components/ui';

// Dipasang dengan key={target}: isian ikut berubah kalau target diubah dari perangkat lain.
function TargetForm({ target, onSave, error }) {
  const [value, setValue] = useState(target || '');
  return (
    <Card>
      <form onSubmit={(e) => { e.preventDefault(); onSave(toNumber(value)); }} className="flex flex-col md:flex-row md:items-start gap-3">
        <MoneyField label="Target Rencana Dana" className="flex-1" value={value} onChange={(e) => setValue(e.target.value)} />
        <Button type="submit" className="md:mt-5">Simpan Target</Button>
      </form>
      <ErrorText>{error}</ErrorText>
    </Card>
  );
}

function Metric({ title, value, note, warn }) {
  return (
    <div className={`p-5 rounded-2xl border ${warn ? 'border-red-200 bg-red-50' : 'border-sage-100 bg-white'}`}>
      <p className="text-sm text-gray-600">{title}</p>
      <p className={`text-xl font-bold break-words ${warn ? 'text-red-700' : 'text-sage-900'}`}>{formatIDR(value)}</p>
      {note && <p className="text-xs text-gray-500 mt-2">{note}</p>}
    </div>
  );
}

export default function Dashboard() {
  const { budgets, savings, target, setTarget } = useData();
  const { error, run } = useAction();
  const s = financeSummary({ budgets, savings, target });
  const chart = [{ name: 'Finansial', 'Target Dana': target, Terkumpul: s.terkumpul, Kebutuhan: s.aktual, Dibayar: s.dibayar }];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-serif text-sage-900">Ringkasan Eksekutif</h1>
      <TargetForm key={target} target={target} error={error} onSave={(v) => run(() => setTarget(v))} />
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
        <Metric title="Target Rencana" value={target} />
        <Metric title="Dana Terkumpul" value={s.terkumpul} note="Tabungan + telah dibayar" />
        <Metric title="Kurang Dana" value={s.kurang} note="Target dikurangi terkumpul" warn={s.kurang > 0} />
        <Metric title="Kebutuhan Aktual" value={s.aktual} note="Total budget aktual" />
        <Metric title="Sisa Dana Tersedia" value={s.sisa} note="Terkumpul - telah dibayar" warn={s.sisa < 0} />
      </div>
      <Card title="Grafik Finansial">
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chart}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E9ECE8" />
              <XAxis dataKey="name" stroke="#57664F" />
              <YAxis stroke="#57664F" tickFormatter={(v) => `${v / 1000000}Jt`} />
              <Tooltip formatter={formatIDR} />
              <Legend />
              <Bar dataKey="Target Dana" fill="#2C362A" />
              <Bar dataKey="Terkumpul" fill="#879A83" />
              <Bar dataKey="Kebutuhan" fill="#B5542F" />
              <Bar dataKey="Dibayar" fill="#D4AF37" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
