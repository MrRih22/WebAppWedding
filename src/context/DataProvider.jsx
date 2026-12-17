import { useCallback, useEffect, useRef, useState } from 'react';
import { deleteRow, insertRow, listRows, saveTarget, updateRow, watchTables } from '../services/db';
import { toNumber } from '../lib/format';
import { DataContext } from './data';

const TABLES = ['budgets', 'tasks', 'guests', 'seserahan', 'mahar', 'contacts', 'savings', 'config'];
const EMPTY = Object.fromEntries(TABLES.map((t) => [t, []]));

export default function DataProvider({ children }) {
  const [data, setData] = useState(EMPTY);
  const [status, setStatus] = useState('loading');
  const latest = useRef({});

  // Nomor urut per tabel: balasan lama tidak boleh menimpa yang baru.
  const load = useCallback(async (table) => {
    const ticket = (latest.current[table] ?? 0) + 1;
    latest.current[table] = ticket;
    const rows = await listRows(table);
    if (latest.current[table] === ticket) setData((prev) => ({ ...prev, [table]: rows }));
  }, []);

  const loadAll = useCallback(
    () => Promise.all(TABLES.map(load)).then(() => setStatus('ready'), () => setStatus('error')),
    [load],
  );

  useEffect(() => {
    loadAll();
    return watchTables((table) => {
      if (TABLES.includes(table)) load(table).catch(() => {});
    });
  }, [load, loadAll]);

  const retry = () => { setStatus('loading'); loadAll(); };

  const change = (table, fn) => setData((prev) => ({ ...prev, [table]: fn(prev[table]) }));

  const add = async (table, values) => {
    const row = await insertRow(table, values);
    change(table, (rows) => [...rows.filter((r) => r.id !== row.id), row]);
  };
  const edit = async (table, id, patch) => {
    const row = await updateRow(table, id, patch);
    change(table, (rows) => rows.map((r) => (r.id === id ? row : r)));
  };
  const remove = async (table, id) => {
    await deleteRow(table, id);
    change(table, (rows) => rows.filter((r) => r.id !== id));
  };
  const setTarget = async (value) => {
    const row = await saveTarget(value);
    change('config', () => [row]);
  };

  const target = toNumber(data.config.find((c) => c.id === 1)?.rencanadana);

  return (
    <DataContext.Provider value={{ ...data, target, status, retry, add, edit, remove, setTarget }}>
      {children}
    </DataContext.Provider>
  );
}
