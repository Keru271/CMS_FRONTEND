'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';

function PreviewContent() {
  const searchParams = useSearchParams();
  const pageSlug = searchParams.get('page') || '/';
  const storeId = searchParams.get('storeId') || undefined;

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>('Provisioning Cloud Sandbox & cloning repository...');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const pollServer = async () => {
      try {
        const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
        const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
        const activeStoreId =
          storeId || (typeof window !== 'undefined' ? localStorage.getItem('active_store_id') : null) || '';

        if (!activeStoreId) {
          setError('Store context is required to load preview.');
          return;
        }

        const params = new URLSearchParams({ storeId: activeStoreId });
        const res = await fetch(`${apiBase}/website/preview-server?${params.toString()}`, {
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            'x-store-id': activeStoreId,
          },
        });
        const data = await res.json();
        if (!active) return;

        if (!res.ok || !data?.success) {
          setError(data?.message || 'Failed to start Cloud Sandbox preview.');
          return;
        }

        if (data.status === 'ready' && data.url) {
          const cleanSlug = pageSlug === '/' ? '' : pageSlug;
          const target = data.url.startsWith('https://')
            ? `${data.url.replace(/\/+$/, '')}${cleanSlug}`
            : `${apiBase}/website/preview-proxy/${activeStoreId}${cleanSlug}`;
          setPreviewUrl(target);
        } else if (data.status === 'error') {
          setError(data.error || 'Cloud Sandbox preview failed to start.');
        } else {
          setStatusMessage('Installing dependencies & starting Next.js in Cloud Sandbox...');
          timer = setTimeout(pollServer, 2000);
        }
      } catch (err: any) {
        if (!active) return;
        setError(err?.message || 'Failed to connect to Cloud Sandbox.');
      }
    };

    pollServer();
    return () => {
      active = false;
      if (timer) clearTimeout(timer);
    };
  }, [storeId, pageSlug]);

  if (error) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-6 text-center">
        <div className="max-w-md space-y-2">
          <p className="text-sm font-semibold text-slate-900">Preview Unavailable</p>
          <p className="text-xs text-slate-500">{error}</p>
        </div>
      </div>
    );
  }

  if (!previewUrl) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center gap-3 p-6 text-center">
        <div className="w-6 h-6 border-2 border-slate-300 border-t-slate-900 rounded-full animate-spin" />
        <p className="text-xs font-medium text-slate-600">{statusMessage}</p>
      </div>
    );
  }

  return (
    <div className="relative w-screen h-screen bg-white">
      {!iframeLoaded && (
        <div className="absolute inset-0 z-10 bg-white flex flex-col items-center justify-center gap-3 p-6 text-center">
          <div className="w-6 h-6 border-2 border-slate-300 border-t-slate-900 rounded-full animate-spin" />
          <p className="text-xs font-medium text-slate-600">Rendering React storefront...</p>
        </div>
      )}
      <iframe
        src={previewUrl}
        title="Cloud Sandbox Storefront Preview"
        onLoad={() => setIframeLoaded(true)}
        className="w-screen h-screen border-0 bg-white block"
      />
    </div>
  );
}

export default function WebsitePreviewPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white flex items-center justify-center text-xs text-slate-500">
          Loading Storefront Preview...
        </div>
      }
    >
      <PreviewContent />
    </Suspense>
  );
}
