import { useCallback, useEffect, useState } from 'react';

export function useResource(load) {
  const [result, setResult] = useState(null);
  const [revision, setRevision] = useState(0);
  const reload = useCallback(() => setRevision(n => n + 1), []);
  useEffect(() => {
    let active = true;
    Promise.resolve().then(load).then(
      data => { if (active) setResult({ load, revision, data, error: '' }); },
      error => {
        if (active) setResult({
          load, revision, data: null,
          error: error?.response?.data?.message || error?.message || 'Unable to load data.',
        });
      },
    );
    return () => { active = false; };
  }, [load, revision]);
  const current = result?.load === load && result?.revision === revision;
  return {
    data: current ? result.data : null,
    error: current ? result.error : '',
    loading: !current,
    reload,
  };
}
