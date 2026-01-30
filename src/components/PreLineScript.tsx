'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

export default function PrelineScript() {
  const path = usePathname();

  useEffect(() => {
    // Wait for scripts to be loaded, then initialize
    const initPreline = () => {
      if ((window as any).HSStaticMethods) {
        (window as any).HSStaticMethods.autoInit();
        console.log('Preline autoInit called');
      }
      if ((window as any).HSDatepicker) {
        console.log('HSDatepicker is available');
      } else {
        console.log('HSDatepicker not found, retrying...');
        setTimeout(initPreline, 200);
      }
    };

    // Initial delay to let scripts load
    const timer = setTimeout(initPreline, 300);
    return () => clearTimeout(timer);
  }, [path]);

  return null;
}