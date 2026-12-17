import { useState } from 'react';
import { useData } from '../context/data';

// Form tambah/edit satu tabel. Isian tidak dikosongkan kalau simpan gagal.
export function useCrudForm(table, empty, toPayload, initialValues = {}) {
  const { add, edit } = useData();
  const [values, setValues] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const reset = () => { setValues(empty); setEditId(null); setError(''); };

  const startEdit = (row) => {
    setEditId(row.id);
    setError('');
    setValues(Object.fromEntries(Object.keys(empty).map((key) => [key, row[key] ?? empty[key]])));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const bind = (key) => ({ value: values[key], onChange: (e) => setValues((v) => ({ ...v, [key]: e.target.value })) });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = toPayload(values);
      if (editId) await edit(table, editId, payload);
      else await add(table, { ...initialValues, ...payload });
      reset();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return { values, bind, submit, startEdit, reset, editId, saving, error };
}
