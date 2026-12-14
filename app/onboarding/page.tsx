'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { CMSProvider } from '@/src/context/CMSContext';
import { OnboardingWizard } from '@/src/components/onboarding/OnboardingWizard';
import { cmsService } from '@/src/services/cmsService';

function OnboardingGuard() {
  const router = useRouter();
  const [canAccess, setCanAccess] = useState<boolean | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function checkDbOnboardingStatus() {
      try {
        if (typeof window !== 'undefined') {
          const params = new URLSearchParams(window.location.search);
          if (params.get('from') === 'agency') {
            sessionStorage.setItem('miordr_from_agency', '1');
          }
        }
        const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
        if (!token) {
          router.replace('/login');
          return;
        }

        // Fetch user from Database to verify if onboarding process was already completed
        const dbUser = await cmsService.getCurrentUser();
        
        if (dbUser && dbUser.onboardingCompleted === true) {
          router.replace('/dashboard');
          return;
        }

        if (isMounted) {
          setCanAccess(true);
        }
      } catch (err) {
        console.error('Failed to check onboarding status from DB:', err);
        if (isMounted) {
          setCanAccess(true);
        }
      }
    }

    checkDbOnboardingStatus();

    return () => {
      isMounted = false;
    };
  }, [router]);

  if (canAccess === null) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-zinc-200 border-t-black rounded-full animate-spin" />
          <span className="text-xs font-mono font-semibold text-zinc-600 tracking-wide animate-pulse">
            Checking Setup Status from Database...
          </span>
        </div>
      </div>
    );
  }

  return <OnboardingWizard />;
}

export default function OnboardingPage() {
  return (
    <CMSProvider>
      <Suspense
        fallback={
          <div className="min-h-screen bg-white flex items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <div className="w-10 h-10 border-4 border-zinc-200 border-t-black rounded-full animate-spin" />
              <span className="text-xs font-mono font-semibold text-zinc-600 tracking-wide animate-pulse">
                Initializing Store Setup Wizard...
              </span>
            </div>
          </div>
        }
      >
        <OnboardingGuard />
      </Suspense>
    </CMSProvider>
  );
}
