import { useEffect, useState } from 'react';

export function useFetch(key, fetcher) {
  const [state, setState] = useState({ data: null, error: '', loading: true });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let active = true;
    fetcher()
      .then((data) => active && setState({ data, error: '', loading: false }))
      .catch((e) => active && setState({ data: null, error: e.message, loading: false }));
    return () => { active = false; };
  }, [key, tick]);

  return { ...state, reload: () => setTick((t) => t + 1) };
}

export function useAction() {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const run = async (action) => {
    setBusy(true);
    setError('');
    try {
      await action();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  return { run, error, busy };
}

export const formValues = (form) => Object.fromEntries(new FormData(form));
export const label = (text) => text.replaceAll('_', ' ');

export function ErrorText({ children }) {
  return children ? <p role="alert" className="text-red-700">{children}</p> : null;
}

export function State({ loading, error, empty }) {
  if (loading) return <p>Loading…</p>;
  if (error) return <ErrorText>{error}</ErrorText>;
  if (empty) return <p className="text-slate-500">Nothing here yet.</p>;
  return null;
}