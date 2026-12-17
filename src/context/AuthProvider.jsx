import { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';
import { findMember } from '../services/db';
import { AuthContext } from './auth';

export default function AuthProvider({ children }) {
  const [userId, setUserId] = useState(undefined); // undefined = sesi belum dicek
  const [member, setMember] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    // Sisa sesi buatan sendiri dari versi lama.
    localStorage.removeItem('wedding_session');
    localStorage.removeItem('wedding_user');

    // Jangan panggil supabase di dalam callback ini (bisa deadlock).
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setUserId(session?.user.id ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    findMember(userId)
      .then(async (row) => {
        if (!active) return;
        if (row) {
          setMember({ id: userId, name: row.display_name });
          return;
        }
        setError('Akun ini tidak punya akses.');
        await supabase.auth.signOut();
      })
      .catch(async (e) => {
        if (!active) return;
        setError(e.message);
        await supabase.auth.signOut();
      });
    return () => { active = false; };
  }, [userId]);

  const login = async (email, password) => {
    setError('');
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
    if (authError) setError('Email atau password salah, atau koneksi bermasalah.');
  };

  const logout = () => supabase.auth.signOut();

  const user = member && member.id === userId ? member : null;
  const loading = userId === undefined || (Boolean(userId) && !user);

  return <AuthContext.Provider value={{ user, loading, error, login, logout }}>{children}</AuthContext.Provider>;
}
