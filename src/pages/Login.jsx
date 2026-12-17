import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useAuth } from '../context/auth';
import { Button, ErrorText, TextField } from '../components/ui';

export default function Login() {
  const { user, error, login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await login(email.trim(), password);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-pastel px-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-sage-100">
        <Heart size={48} className="mx-auto mb-6 text-sage-500" aria-hidden="true" />
        <h1 className="text-3xl font-serif text-center text-sage-900 mb-2">Rasyid & Irma</h1>
        <p className="text-center text-gray-500 mb-6 text-sm">Wedding Planner Dashboard</p>
        <form onSubmit={submit} className="space-y-4">
          <ErrorText>{error}</ErrorText>
          <TextField label="Email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <TextField label="Password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          <Button type="submit" className="w-full" disabled={busy}>{busy ? 'Masuk…' : 'Masuk ke Dashboard'}</Button>
        </form>
      </div>
    </main>
  );
}
