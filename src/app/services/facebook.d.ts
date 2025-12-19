// types/facebook.d.ts (recommended location)

export {};

declare global {
  interface FBAuthResponse {
    accessToken: string;
    userID: string;
    expiresIn: number;
    signedRequest: string;
    graphDomain: string;
    data_access_expiration_time: number;
  }

  type FBLoginStatus = 'connected' | 'not_authorized' | 'unknown';

  interface FBLoginResponse {
    authResponse?: FBAuthResponse;
    status: FBLoginStatus;
  }

  interface FBInitConfig {
    appId: string;
    cookie: boolean;
    xfbml: boolean;
    version: string;
  }

  interface Window {
    FB: {
      init: (config: FBInitConfig) => void;

      login: (
        callback: (response: FBLoginResponse) => void,
        options?: { scope?: string }
      ) => void;

      getLoginStatus: (
        callback: (response: FBLoginResponse) => void
      ) => void;

      logout: (callback: (response: unknown) => void) => void;

      api: (
        path: string,
        params: Record<string, unknown>,
        callback: (response: unknown) => void
      ) => void;
    };

    fbAsyncInit?: () => void;
  }
}
