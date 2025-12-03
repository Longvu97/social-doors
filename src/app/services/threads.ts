/**
 * Initiates Threads OAuth flow by opening a popup window
 * @returns A Promise resolving to the access token and user info
 */
export async function threadsLogin(): Promise<{
  accessToken: string;
  userId?: string;
  userName?: string;
}> {
  return new Promise((resolve, reject) => {
    // Get the OAuth URL from the API
    fetch('/api/auth/threads/start')
      .then((res) => res.json())
      .then((data) => {
        if (!data.url) {
          reject(new Error('Failed to get OAuth URL'));
          return;
        }

        const authUrl = data.url;
        const width = 600;
        const height = 700;
        const left = window.screenX + (window.outerWidth - width) / 2;
        const top = window.screenY + (window.outerHeight - height) / 2;

        // Open popup window
        const popup = window.open(
          authUrl,
          'Threads OAuth',
          `width=${width},height=${height},left=${left},top=${top},toolbar=no,menubar=no,scrollbars=yes,resizable=yes,location=no,directories=no,status=no`
        );

        if (!popup) {
          reject(new Error('Popup blocked. Please allow popups for this site.'));
          return;
        }

        // Listen for messages from the popup
        const messageHandler = (event: MessageEvent) => {
          // Verify origin for security
          if (event.origin !== window.location.origin) {
            return;
          }

          if (event.data.type === 'THREADS_OAUTH_SUCCESS') {
            window.removeEventListener('message', messageHandler);
            popup.close();
            resolve({
              accessToken: event.data.accessToken,
              userId: event.data.userId,
              userName: event.data.userName,
            });
          } else if (event.data.type === 'THREADS_OAUTH_ERROR') {
            window.removeEventListener('message', messageHandler);
            popup.close();
            reject(new Error(event.data.error || 'Authentication failed'));
          }
        };

        window.addEventListener('message', messageHandler);

        // Also check if popup is closed manually
        const checkInterval = setInterval(() => {
          if (popup.closed) {
            clearInterval(checkInterval);
            window.removeEventListener('message', messageHandler);
            reject(new Error('User closed the authentication window'));
          }
        }, 500);

        // Timeout after 5 minutes
        setTimeout(() => {
          if (!popup.closed) {
            popup.close();
          }
          clearInterval(checkInterval);
          window.removeEventListener('message', messageHandler);
          reject(new Error('Authentication timeout'));
        }, 5 * 60 * 1000);
      })
      .catch((error) => {
        reject(error);
      });
  });
}

