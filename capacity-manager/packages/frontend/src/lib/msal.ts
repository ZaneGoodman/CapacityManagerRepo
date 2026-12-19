import { PublicClientApplication, type Configuration } from '@azure/msal-browser';

const clientId = import.meta.env.VITE_ENTRA_CLIENT_ID as string | undefined;
const tenantId = import.meta.env.VITE_FABRIC_TENANT_ID as string;

const msalConfig: Configuration = {
  auth: {
    clientId: clientId ?? '',
    authority: `https://login.microsoftonline.com/${tenantId}`,
    redirectUri: window.location.origin,
  },
  cache: {
    cacheLocation: 'sessionStorage',
  },
};

let _initPromise: Promise<PublicClientApplication> | null = null;

export function isMsalConfigured(): boolean {
  return Boolean(clientId);
}

export function getMsalInstance(): Promise<PublicClientApplication> {
  if (!_initPromise) {
    _initPromise = (async () => {
      const instance = new PublicClientApplication(msalConfig);
      await instance.initialize();
      return instance;
    })().catch((err: unknown) => {
      _initPromise = null;
      throw err;
    });
  }
  return _initPromise;
}
