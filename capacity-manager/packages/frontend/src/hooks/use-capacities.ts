import { useEffect, useState } from 'react';

import { useAuth } from '@/hooks/auth.context';
import {
  listCapacities,
  type FabricCapacity,
} from '@/services/fabric-capacity.service';

export function useCapacities() {
  const { session } = useAuth();
  const [capacities, setCapacities] = useState<FabricCapacity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const loginHint = session?.user?.email ?? undefined;

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    listCapacities(loginHint)
      .then((data) => {
        if (!cancelled) setCapacities(data);
      })
      .catch((err) => {
        if (!cancelled)
          setError(err instanceof Error ? err : new Error(String(err)));
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [loginHint]);

  return { capacities, isLoading, error };
}
