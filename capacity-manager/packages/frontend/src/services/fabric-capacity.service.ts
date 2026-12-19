import { InteractionRequiredAuthError } from '@azure/msal-browser';

import { getMsalInstance } from '@/lib/msal';

const CAPACITY_SCOPE = 'https://api.fabric.microsoft.com/Capacity.Read.All';

export interface FabricCapacity {
  id: string;
  displayName: string;
  sku: string;
  region: string;
  state: string;
}

async function acquireToken(loginHint?: string): Promise<string> {
  const msal = await getMsalInstance();
  const account = msal.getAllAccounts()[0];

  if (account) {
    try {
      const result = await msal.acquireTokenSilent({ scopes: [CAPACITY_SCOPE], account });
      return result.accessToken;
    } catch (err) {
      if (!(err instanceof InteractionRequiredAuthError)) throw err;
    }
  }

  const result = await msal.acquireTokenPopup({ scopes: [CAPACITY_SCOPE], loginHint });
  return result.accessToken;
}

export async function listCapacities(loginHint?: string): Promise<FabricCapacity[]> {
  const token = await acquireToken(loginHint);
  const capacities: FabricCapacity[] = [];
  let url: string | null = 'https://api.fabric.microsoft.com/v1/capacities';

  while (url) {
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) {
      throw new Error(`Fabric API error ${response.status}: ${response.statusText}`);
    }

    const data = (await response.json()) as {
      value: FabricCapacity[];
      continuationToken?: string;
    };

    capacities.push(...data.value);
    url = data.continuationToken
      ? `https://api.fabric.microsoft.com/v1/capacities?continuationToken=${encodeURIComponent(data.continuationToken)}`
      : null;
  }

  return capacities;
}
