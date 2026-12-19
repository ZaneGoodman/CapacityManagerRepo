import { isMsalConfigured } from '@/lib/msal';
import { useCapacities } from '@/hooks/use-capacities';

const STATE_STYLES: Record<string, string> = {
  Active: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  Paused: 'bg-muted text-muted-foreground',
  Scaling: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  Updating: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
};

function StateBadge({ state }: { state: string }) {
  const cls = STATE_STYLES[state] ?? 'bg-muted text-muted-foreground';
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-200 font-medium ${cls}`}>
      {state}
    </span>
  );
}

function MissingConfig() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 text-center shadow-lg">
        <h2 className="mb-2 text-400 font-semibold text-card-foreground">
          Entra app registration required
        </h2>
        <p className="mb-4 text-300 text-muted-foreground">
          Add <code className="rounded bg-muted px-1 py-0.5">VITE_ENTRA_CLIENT_ID</code> to{' '}
          <code className="rounded bg-muted px-1 py-0.5">packages/frontend/.env.local</code> and
          restart the dev server.
        </p>
        <p className="text-200 text-muted-foreground">
          Create a SPA app registration in Entra with <strong>Capacity.Read.All</strong> (Power BI
          Service) and redirect URI{' '}
          <code className="rounded bg-muted px-1 py-0.5">http://localhost:5173</code>.
        </p>
      </div>
    </div>
  );
}

export function CapacityList() {
  if (!isMsalConfigured()) return <MissingConfig />;

  return <CapacityListInner />;
}

function CapacityListInner() {
  const { capacities, isLoading, error } = useCapacities();

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card px-600 py-400">
        <h1 className="text-500 font-semibold text-foreground">Fabric Capacity Manager</h1>
        <p className="mt-100 text-300 text-muted-foreground">
          Capacities your account can access
        </p>
      </header>

      <main className="p-600">
        {isLoading && (
          <div className="flex items-center gap-200 text-300 text-muted-foreground">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-muted border-t-primary" />
            Loading capacities…
          </div>
        )}

        {error && !isLoading && (
          <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-400 text-300 text-destructive">
            {error.message}
          </div>
        )}

        {!isLoading && !error && capacities.length === 0 && (
          <p className="text-300 text-muted-foreground">
            No capacities found for your account.
          </p>
        )}

        {!isLoading && !error && capacities.length > 0 && (
          <div className="overflow-hidden rounded-lg border border-border">
            <table className="w-full text-300">
              <thead>
                <tr className="border-b border-border bg-muted">
                  <th className="px-400 py-300 text-left font-medium text-muted-foreground">
                    Name
                  </th>
                  <th className="px-400 py-300 text-left font-medium text-muted-foreground">
                    SKU
                  </th>
                  <th className="px-400 py-300 text-left font-medium text-muted-foreground">
                    Region
                  </th>
                  <th className="px-400 py-300 text-left font-medium text-muted-foreground">
                    State
                  </th>
                </tr>
              </thead>
              <tbody>
                {capacities.map((capacity) => (
                  <tr
                    key={capacity.id}
                    className="border-b border-border last:border-0 hover:bg-accent/50"
                  >
                    <td className="px-400 py-300 font-medium text-foreground">
                      {capacity.displayName}
                    </td>
                    <td className="px-400 py-300 text-muted-foreground">{capacity.sku}</td>
                    <td className="px-400 py-300 text-muted-foreground">{capacity.region}</td>
                    <td className="px-400 py-300">
                      <StateBadge state={capacity.state} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
