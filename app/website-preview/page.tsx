'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { WebContainer, FileSystemTree } from '@webcontainer/api';

let webcontainerPromise: Promise<WebContainer> | null = null;

function getWebContainer(): Promise<WebContainer> {
  if (!webcontainerPromise) {
    webcontainerPromise = WebContainer.boot();
  }
  return webcontainerPromise;
}

function buildFileSystemTree(flatFiles: Record<string, string>): FileSystemTree {
  const tree: FileSystemTree = {};
  for (const [filePath, contents] of Object.entries(flatFiles)) {
    const parts = filePath.split('/').filter(Boolean);
    let current: any = tree;
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      if (i === parts.length - 1) {
        current[part] = { file: { contents } };
      } else {
        if (!current[part]) {
          current[part] = { directory: {} };
        }
        current = current[part].directory;
      }
    }
  }
  return tree;
}

function PreviewContent() {
  const searchParams = useSearchParams();
  const pageSlug = searchParams.get('page') || '/';
  const storeId = searchParams.get('storeId') || undefined;

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('Fetching repository files from Git...');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const startInBrowserRuntime = async () => {
      try {
        if (typeof window !== 'undefined' && !window.crossOriginIsolated) {
          setError(
            'In-browser WebContainer requires Cross-Origin Isolation (COOP/COEP headers). Please restart/refresh the frontend server.'
          );
          return;
        }

        const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
        const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
        const activeStoreId =
          storeId || (typeof window !== 'undefined' ? localStorage.getItem('active_store_id') : null) || '';
        const params = new URLSearchParams();
        if (activeStoreId) params.set('storeId', activeStoreId);

        const res = await fetch(`${apiBase}/website/repo-files?${params.toString()}`, {
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...(activeStoreId ? { 'x-store-id': activeStoreId } : {}),
          },
        });
        const data = await res.json();
        if (!active) return;

        if (!res.ok || !data?.success || !data?.files || Object.keys(data.files).length === 0) {
          setError(data?.message || 'No repository files found to run.');
          return;
        }

        setStatusMessage('Booting in-browser Node.js runtime (WebContainer)...');
        const wc = await getWebContainer();
        if (!active) return;

        const tree = buildFileSystemTree(data.files);
        await wc.mount(tree);
        if (!active) return;

        wc.on('server-ready', (_port, url) => {
          if (active) {
            setPreviewUrl(url);
          }
        });

        setStatusMessage('Installing dependencies in browser...');
        const installProc = await wc.spawn('npm', ['install', '--no-audit', '--no-fund']);
        const installExit = await installProc.exit;
        if (!active) return;
        if (installExit !== 0) {
          setError(`npm install failed in browser runtime (exit code ${installExit}).`);
          return;
        }

        setStatusMessage('Starting React dev server in browser...');
        await wc.spawn('npm', ['run', 'dev']);
      } catch (err: any) {
        if (!active) return;
        setError(err?.message || 'Failed to start in-browser runtime.');
      }
    };

    startInBrowserRuntime();
    return () => {
      active = false;
    };
  }, [storeId]);

  if (error) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-6 text-center">
        <div className="max-w-md space-y-2">
          <p className="text-sm font-semibold text-slate-900">In-Browser Preview Unavailable</p>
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

  const targetUrl = `${previewUrl.replace(/\/+$/, '')}${pageSlug === '/' ? '' : pageSlug}`;

  return (
    <iframe
      src={targetUrl}
      title="In-Browser WebContainer Preview"
      allow="cross-origin-isolated"
      className="w-screen h-screen border-0 bg-white block"
    />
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
