'use client';

import { useEffect } from 'react';
import { initFacebookSDK } from '../app/services/facebook';

export default function FacebookSDK() {
  useEffect(() => {
    // Initialize Facebook SDK when component mounts
    initFacebookSDK().catch((error) => {
      console.error('Failed to initialize Facebook SDK:', error);
    });
  }, []);

  return null; // This component doesn't render anything
}

