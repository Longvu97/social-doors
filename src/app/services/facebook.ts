export {}; // required for global augmentation

/* =====================
   Facebook Types
===================== */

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

interface FBApiError {
  message?: string;
  type?: string;
  code?: number;
}

interface FBApiResponse<T = unknown> {
  data?: T;
  error?: FBApiError;
  access_token?: string;
}

/* =====================
   Global Window
===================== */

declare global {
  interface Window {
    FB?: {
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
        callback: (response: FBApiResponse) => void
      ) => void;
    };

    fbAsyncInit?: () => void;
  }
}

/* =====================
   Constants
===================== */

const SCOPES =
  'email,public_profile,pages_show_list,pages_manage_posts,pages_read_engagement,pages_manage_engagement';

/* =====================
   Helpers
===================== */

interface FacebookPage {
  id: string;
  name: string;
  access_token: string;
}

function getPages(
  userId: string,
  userAccessToken: string
): Promise<FacebookPage[]> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.FB) {
      reject(new Error('Facebook SDK not loaded'));
      return;
    }

    window.FB.api(
      `/${userId}/accounts`,
      { access_token: userAccessToken },
      (response) => {
        if (response?.data && !response.error) {
          resolve(response.data as FacebookPage[]);
        } else {
          reject(response?.error ?? new Error('Failed to fetch pages'));
        }
      }
    );
  });
}

function getLongLivedToken(
  clientId: string,
  clientSecret: string,
  userId: string,
  userAccessToken: string
): Promise<{ userId: string; accessToken: string }> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.FB) {
      reject(new Error('Facebook SDK not loaded'));
      return;
    }

    window.FB.api(
      '/oauth/access_token',
      {
        grant_type: 'fb_exchange_token',
        client_id: clientId,
        client_secret: clientSecret,
        fb_exchange_token: userAccessToken,
      },
      (response) => {
        if (response?.access_token && !response.error) {
          resolve({
            userId,
            accessToken: response.access_token,
          });
        } else {
          reject(response?.error ?? new Error('Failed to exchange token'));
        }
      }
    );
  });
}

/* =====================
   SDK Init
===================== */

export const initFacebookSDK = (
  appId: string,
  version: string
): Promise<void> =>
  new Promise((resolve, reject) => {
    if (typeof window !== 'undefined' && window.FB) {
      resolve();
      return;
    }

    if (document.getElementById('facebook-jssdk')) {
      const interval = setInterval(() => {
        if (window.FB) {
          clearInterval(interval);
          resolve();
        }
      }, 100);
      return;
    }

    window.fbAsyncInit = () => {
      window.FB?.init({
        appId,
        cookie: true,
        xfbml: true,
        version,
      });
      resolve();
    };

    const script = document.createElement('script');
    script.id = 'facebook-jssdk';
    script.src = 'https://connect.facebook.net/en_US/sdk.js';
    script.async = true;
    script.defer = true;
    script.crossOrigin = 'anonymous';

    script.onerror = () =>
      reject(new Error('Failed to load Facebook SDK'));

    document.body.appendChild(script);
  });

/* =====================
   Login
===================== */

export const fbLogin = (
  clientId: string,
  clientSecret: string
): Promise<{ pages: FacebookPage[] }> =>
  new Promise((resolve, reject) => {
    if (!window.FB) {
      reject(
        new Error(
          'Facebook SDK is not initialized. Call initFacebookSDK() first.'
        )
      );
      return;
    }

    window.FB.login(
      (response) => {
        if (!response.authResponse) {
          reject(new Error('User cancelled login'));
          return;
        }

        getLongLivedToken(
          clientId,
          clientSecret,
          response.authResponse.userID,
          response.authResponse.accessToken
        )
          .then(({ userId, accessToken }) =>
            getPages(userId, accessToken)
          )
          .then((pages) => resolve({ pages }))
          .catch(reject);
      },
      { scope: SCOPES }
    );
  });
