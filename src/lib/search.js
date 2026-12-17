export const matches = (term, ...values) => {
  const needle = term.trim().toLowerCase();
  return !needle || values.some((v) => String(v ?? '').toLowerCase().includes(needle));
};

export const compareText = (a, b) => String(a ?? '').localeCompare(String(b ?? ''), 'id');

// Tanggal kosong selalu di bawah.
export const compareDate = (a, b) => compareText(a || '9999-12-31', b || '9999-12-31');
