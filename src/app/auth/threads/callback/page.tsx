'use client';

import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';

export default function ThreadsCallbackPage() {
  const searchParams = useSearchParams();

  useEffect(() => {
    const accessToken = searchParams.get('accessToken');
    const userId = searchParams.get('userId');
    const userName = searchParams.get('userName');
    const error = searchParams.get('error');

    if (error) {
      if (window.opener) {
        window.opener.postMessage(
          {
            type: 'THREADS_OAUTH_ERROR',
            error: error,
          },
          window.location.origin
        );
      }
      window.close();
      return;
    }

    if (accessToken && window.opener) {
      window.opener.postMessage(
        {
          type: 'THREADS_OAUTH_SUCCESS',
          accessToken,
          userId,
          userName,
        },
        window.location.origin
      );
      window.close();
    } else if (!accessToken) {
      if (window.opener) {
        window.opener.postMessage(
          {
            type: 'THREADS_OAUTH_ERROR',
            error: 'Missing access token',
          },
          window.location.origin
        );
      }
      window.close();
    }
  }, [searchParams]);

  return (
    <div style={{ padding: '20px', textAlign: 'center' }}>
      <p>Completing authentication...</p>
      <p>You can close this window.</p>
    </div>
  );
}

