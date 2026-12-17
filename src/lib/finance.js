import { sum, toNumber } from './format.js';

export function financeSummary({ budgets = [], savings = [], target = 0 }) {
  const tabungan = sum(savings, (s) => s.jumlah);
  const dibayar = sum(budgets, (b) => b.dibayar);
  const terkumpul = tabungan + dibayar;
  return {
    tabungan,
    dibayar,
    terkumpul,
    aktual: sum(budgets, (b) => b.aktual),
    kurang: Math.max(toNumber(target) - terkumpul, 0),
    sisa: terkumpul - dibayar,
  };
}

// Rata-rata persentase tiap modul. Modul tanpa data tidak dihitung.
export function overallProgress({ tasks = [], budgets = [], guests = [], seserahan = [], mahar = [], savings = [], target = 0 }) {
  const ratios = [
    [tasks, (t) => t.status === 'Selesai'],
    [budgets, (b) => Boolean(b.islunas)],
    [guests, (g) => g.status === 'Sudah Dikirim'],
    [seserahan, (s) => s.status === 'Sudah'],
    [mahar, (m) => m.status === 'Sudah'],
  ]
    .filter(([rows]) => rows.length > 0)
    .map(([rows, done]) => rows.filter(done).length / rows.length);

  if (toNumber(target) > 0) {
    ratios.push(Math.min(financeSummary({ budgets, savings, target }).terkumpul / toNumber(target), 1));
  }
  if (ratios.length === 0) return 0;
  return Math.round((ratios.reduce((a, b) => a + b, 0) / ratios.length) * 100);
}
