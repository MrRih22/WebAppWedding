const rupiah = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });

export const toNumber = (value) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
};

export const formatIDR = (value) => rupiah.format(toNumber(value));

export const sum = (rows, pick) => rows.reduce((total, row) => total + toNumber(pick(row)), 0);
