// Ensure TS knows about extended Window (for in-file type safety)
declare global {
  interface Window {
    FB?: {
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

const SCOPES = 'email,public_profile,pages_show_list,pages_manage_posts,pages_read_engagement';

/**
 * Retrieves the list of Facebook Pages managed by the user.
 * @param userId The Facebook user ID.
 * @param userAccessToken The user's access token.
 * @returns A Promise resolving to the array of pages, or rejects with an error.
 */
function getPages(userId: string, userAccessToken: string): Promise<any[]> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.FB) {
      reject(new Error("Facebook SDK not loaded"));
      return;
    }

    window.FB.api(
      `/${userId}/accounts`,
      { access_token: userAccessToken },
      (response: any) => {
        if (response && !response.error) {
          resolve(response.data);
        } else {
          console.error("Error fetching pages:", response?.error);
          reject(response?.error || new Error("Unknown error fetching pages"));
        }
      }
    );
  });
}

function getLongLivedToken(clientId?: string, clienSecret?: string, userId?: string, userAccessToken?: string): Promise<any[]> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.FB) {
      reject(new Error("Facebook SDK not loaded"));
      return;
    }

    window.FB.api(
      `/oauth/access_token`,
      {
        grant_type: 'fb_exchange_token',
        client_id: clientId,
        client_secret: clienSecret,
        fb_exchange_token: userAccessToken,
      },
      (response: any) => {
        if (response && !response.error) {
          resolve([userId, response.access_token]);
        } else {
          console.error("Error fetching pages:", response?.error);
          reject(response?.error || new Error("Unknown error fetching pages"));
        }
      }
    );
  });
}

export const initFacebookSDK = (appId: string, version: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    // Check if SDK is already loaded
    if (typeof window !== "undefined" && window.FB) {
      resolve();
      return;
    }

    // Check if script is already being loaded
    if (typeof window !== "undefined" && document.getElementById('facebook-jssdk')) {
      // Wait for existing initialization
      const checkInterval = setInterval(() => {
        if (window.FB) {
          clearInterval(checkInterval);
          resolve();
        }
      }, 100);
      return;
    }

    // Set up initialization callback
    window.fbAsyncInit = function () {
      if (window.FB) {
        window.FB.init({
          appId,
          cookie: true,
          xfbml: true,
          version
        });
      }
      resolve();
    };

    // Load the Facebook SDK script
    const script = document.createElement('script');
    script.id = 'facebook-jssdk';
    script.src = 'https://connect.facebook.net/en_US/sdk.js';
    script.async = true;
    script.defer = true;
    script.crossOrigin = 'anonymous';

    script.onerror = () => {
      reject(new Error('Failed to load Facebook SDK'));
    };

    document.body.appendChild(script);
  });
};

export const fbLogin = (clientId?: string, clientSecret?: string): Promise<{
  pages?: any[];
}> => {
  return new Promise((resolve, reject) => {
    if (!window.FB) {
      reject(new Error('Facebook SDK is not initialized. Call initFacebookSDK() first.'));
      return;
    }

    window.FB.login((response) => {
      if (response.authResponse) {
        try {
          getLongLivedToken(clientId, clientSecret, response.authResponse.userID, response.authResponse.accessToken)
            .then(([userId, accessToken]) => {
              return getPages(userId, accessToken);
            })
            .then((pages) => {
              resolve({ pages });
            })
            .catch(error => {
              reject(error);
            });
          return;
        } catch (error) {
          reject(error);
        }
        reject(new Error('User cancelled login or did not fully authorize'));
      }
    }, { scope: SCOPES });
  });
};
