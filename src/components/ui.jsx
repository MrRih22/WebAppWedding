import { useEffect, useId, useRef, useState } from 'react';
import { Edit, Search, Trash2 } from 'lucide-react';
import { formatIDR, toNumber } from '../lib/format';

const INPUT = 'w-full min-h-11 p-3 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-500';
const BUTTON = {
  primary: 'bg-sage-700 text-white hover:bg-sage-900',
  secondary: 'bg-gray-100 text-sage-900 hover:bg-gray-200',
  danger: 'bg-red-600 text-white hover:bg-red-700',
};

export function Card({ title, className = '', children }) {
  return (
    <section className={`bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-sage-100 ${className}`}>
      {title && <h2 className="text-lg font-bold text-sage-900 mb-4">{title}</h2>}
      {children}
    </section>
  );
}

export function Button({ variant = 'primary', className = '', type = 'button', ...props }) {
  return <button type={type} className={`min-h-11 px-4 rounded-lg text-sm font-semibold transition-colors disabled:opacity-60 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-sage-500 ${BUTTON[variant]} ${className}`} {...props} />;
}

export function ErrorText({ children }) {
  return children ? <p role="alert" className="bg-red-50 text-red-700 p-3 rounded-lg text-sm">{children}</p> : null;
}

function Field({ label, className = '', hint, children }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-xs font-semibold text-sage-900 mb-1">{label}</label>
      {children(id)}
      {hint && <p className="text-xs text-gray-500 mt-1">{hint}</p>}
    </div>
  );
}

export function TextField({ label, className, hint, ...props }) {
  return <Field label={label} className={className} hint={hint}>{(id) => <input id={id} className={INPUT} {...props} />}</Field>;
}

export function MoneyField({ label, className, ...props }) {
  return (
    <TextField label={label} className={className} type="number" inputMode="numeric" min="0" step="1"
      hint={toNumber(props.value) > 0 ? formatIDR(props.value) : undefined} {...props} />
  );
}

export function SelectField({ label, className, options, ...props }) {
  return (
    <Field label={label} className={className}>
      {(id) => (
        <select id={id} className={INPUT} {...props}>
          {options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      )}
    </Field>
  );
}

export function FormCard({ title, form, submitLabel = 'Tambah', columns = 'md:grid-cols-2', className, children }) {
  return (
    <Card title={`${form.editId ? 'Edit' : 'Tambah'} ${title}`} className={className}>
      <form onSubmit={form.submit} className={`grid grid-cols-1 ${columns} gap-4`}>
        {children}
        <div className="col-span-full space-y-2">
          <ErrorText>{form.error}</ErrorText>
          <div className="flex gap-2">
            <Button type="submit" className="flex-1" disabled={form.saving}>
              {form.saving ? 'Menyimpan…' : form.editId ? 'Simpan perubahan' : submitLabel}
            </Button>
            {form.editId && <Button variant="secondary" onClick={form.reset}>Batal</Button>}
          </div>
        </div>
      </form>
    </Card>
  );
}

export function Toolbar({ search, onSearch, searchLabel, count, children }) {
  return (
    <Card className="flex flex-col lg:flex-row lg:items-end gap-4">
      <div className="relative flex-1">
        <Search size={18} className="absolute left-3 top-3.5 text-gray-400" aria-hidden="true" />
        <input type="search" aria-label={searchLabel} placeholder={searchLabel} value={search}
          onChange={(e) => onSearch(e.target.value)} className={`${INPUT} pl-10`} />
      </div>
      {children}
      <p className="text-sm font-semibold text-sage-900 lg:pb-3">{count}</p>
    </Card>
  );
}

export function StatusSelect({ label, value, options, onChange }) {
  const done = value === options[options.length - 1];
  return (
    <select aria-label={label} value={value ?? options[0]} onChange={(e) => onChange(e.target.value)}
      className={`min-h-11 px-2 rounded-lg text-xs font-semibold ${done ? 'bg-sage-100 text-sage-900' : 'bg-amber-50 text-amber-800'}`}>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

export function RowActions({ name, onEdit, onDelete, children }) {
  const [confirming, setConfirming] = useState(false);
  return (
    <div className="flex items-center justify-end gap-1">
      {children}
      {onEdit && (
        <button type="button" onClick={onEdit} aria-label={`Edit ${name}`} className="w-11 h-11 grid place-items-center text-gray-500 hover:text-blue-600">
          <Edit size={18} />
        </button>
      )}
      <button type="button" onClick={() => setConfirming(true)} aria-label={`Hapus ${name}`} className="w-11 h-11 grid place-items-center text-gray-500 hover:text-red-600">
        <Trash2 size={18} />
      </button>
      {confirming && (
        <ConfirmDialog message={`Hapus "${name}"? Tidak bisa dibatalkan.`} onCancel={() => setConfirming(false)}
          onConfirm={() => { setConfirming(false); onDelete(); }} />
      )}
    </div>
  );
}

export function Dialog({ label, onClose, children }) {
  const ref = useRef(null);
  // <dialog> bawaan sudah mengurus fokus dan tombol Esc.
  useEffect(() => { ref.current.showModal(); }, []);
  return (
    <dialog ref={ref} aria-label={label} onClose={onClose} className="rounded-2xl p-6 w-[calc(100%-2rem)] max-w-sm backdrop:bg-black/40 whitespace-normal text-left">
      {children}
    </dialog>
  );
}

function ConfirmDialog({ message, onCancel, onConfirm }) {
  return (
    <Dialog label="Konfirmasi hapus" onClose={onCancel}>
      <p className="text-sm text-sage-900 mb-4">{message}</p>
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onCancel}>Batal</Button>
        <Button variant="danger" onClick={onConfirm}>Hapus</Button>
      </div>
    </Dialog>
  );
}

// Tabel di desktop, kartu di HP. Kolom pertama jadi judul kartu.
export function DataList({ columns, rows, actions, empty }) {
  if (rows.length === 0) return <Card><p className="text-center text-sm text-gray-500 py-4">{empty}</p></Card>;
  const [first, ...rest] = columns;
  return (
    <>
      <div className="hidden md:block bg-white rounded-2xl overflow-x-auto shadow-sm border border-sage-100">
        <table className="w-full text-sm text-left">
          <thead className="bg-sage-50 text-sage-900">
            <tr>
              {columns.map((c) => <th key={c.label} className="p-4">{c.label}</th>)}
              <th className="p-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.map((row) => (
              <tr key={row.id}>
                {columns.map((c) => <td key={c.label} className="p-4 break-words">{c.render(row)}</td>)}
                <td className="p-2">{actions(row)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="md:hidden space-y-3">
        {rows.map((row) => (
          <li key={row.id} className="bg-white p-4 rounded-2xl shadow-sm border border-sage-100 text-sm break-words">
            <div className="mb-2 font-semibold text-sage-900">{first.render(row)}</div>
            <dl className="space-y-2">
              {rest.map((c) => (
                <div key={c.label} className="flex justify-between items-center gap-3">
                  <dt className="text-gray-500">{c.label}</dt>
                  <dd className="text-right min-w-0">{c.render(row)}</dd>
                </div>
              ))}
            </dl>
            <div className="border-t border-gray-100 mt-3 pt-1">{actions(row)}</div>
          </li>
        ))}
      </ul>
    </>
  );
}

export function Highlight({ label, value }) {
  return (
    <div className="bg-sage-900 p-6 rounded-2xl text-white">
      <p className="text-sage-100 text-sm">{label}</p>
      <p className="text-2xl font-bold text-gold-400 break-words">{formatIDR(value)}</p>
    </div>
  );
}
