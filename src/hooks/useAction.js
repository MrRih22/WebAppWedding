import { useState } from 'react';

// Untuk aksi sekali klik (hapus, ubah status): tangkap error supaya terlihat user.
export function useAction() {
  const [error, setError] = useState('');
  const run = async (action) => {
    setError('');
    try {
      await action();
    } catch (err) {
      setError(err.message);
    }
  };
  return { error, run };
}
