import { useEffect, useState } from 'react';

export function useRequest<T>(request: () => Promise<T>, key: string) {
  const [state, setState] = useState<{ key: string; data?: T; error?: string }>(
    { key: '' },
  );
  useEffect(() => {
    let active = true;
    request()
      .then((data) => {
        if (active) setState({ key, data });
      })
      .catch((error: unknown) => {
        if (active)
          setState({
            key,
            error: error instanceof Error ? error.message : 'Request failed.',
          });
      });
    return () => {
      active = false;
    };
    // The key identifies the request and all of its inputs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return state.key === key ? state : { key };
}
