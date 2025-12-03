declare global {
  interface Window {
    FB: {
      init: (config: {
        appId: string;
        cookie: boolean;
        xfbml: boolean;
        version: string;
      }) => void;
      login: (
        callback: (response: {
          authResponse?: {
            accessToken: string;
            userID: string;
            expiresIn: number;
            signedRequest: string;
            graphDomain: string;
            data_access_expiration_time: number;
          };
          status: 'connected' | 'not_authorized' | 'unknown';
        }) => void,
        options?: { scope?: string }
      ) => void;
      getLoginStatus: (
        callback: (response: {
          authResponse?: {
            accessToken: string;
            userID: string;
            expiresIn: number;
            signedRequest: string;
            graphDomain: string;
            data_access_expiration_time: number;
          };
          status: 'connected' | 'not_authorized' | 'unknown';
        }) => void
      ) => void;
      logout: (callback: (response: any) => void) => void;
      api: (path: string, params: any, callback: (response: any) => void) => void;
    };
    fbAsyncInit?: () => void;
  }
}

export {};

