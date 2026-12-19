'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { WebContainer, FileSystemTree } from '@webcontainer/api';

const globalForWC = globalThis as typeof globalThis & {
  __omnistoreWebContainerPromise?: Promise<WebContainer> | null;
};

function getWebContainer(): Promise<WebContainer> {
  if (!globalForWC.__omnistoreWebContainerPromise) {
    globalForWC.__omnistoreWebContainerPromise = WebContainer.boot();
  }
  return globalForWC.__omnistoreWebContainerPromise;
}

function stripUnusedDevDeps(pkgRaw: string): string {
  try {
    const pkg = JSON.parse(pkgRaw);
    if (pkg.devDependencies && typeof pkg.devDependencies === 'object') {
      const skip = new Set([
        'eslint',
        'eslint-config-next',
        'eslint-config-prettier',
        'prettier',
        '@playwright/test',
        'husky',
        'lint-staged',
      ]);
      for (const key of Object.keys(pkg.devDependencies)) {
        if (skip.has(key) || key.startsWith('eslint-plugin-')) {
          delete pkg.devDependencies[key];
        }
      }
    }
    return JSON.stringify(pkg, null, 2);
  } catch {
    return pkgRaw;
  }
}

function buildFileSystemTree(flatFiles: Record<string, string>): FileSystemTree {
  const tree: FileSystemTree = {};
  for (const [filePath, rawContents] of Object.entries(flatFiles)) {
    const contents = filePath === 'package.json' ? stripUnusedDevDeps(rawContents) : rawContents;
    const parts = filePath.split('/').filter(Boolean);
    let current: Record<string, any> = tree;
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
  const initialPageSlug = searchParams.get('page') || '/';
  const storeId = searchParams.get('storeId') || undefined;

  const innerIframeRef = React.useRef<HTMLIFrameElement | null>(null);
  const [activePageSlug, setActivePageSlug] = useState<string>(initialPageSlug);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>('Fetching repository files from Git...');
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  // Bidirectional postMessage bridge between WebsiteBuilderStudio (parent) and inner WebContainer iframe
  useEffect(() => {
    const handleRelay = (event: MessageEvent) => {
      if (!event.data || typeof event.data !== 'object') return;
      if (event.data.type === 'SET_PREVIEW_PAGE' && typeof event.data.pageSlug === 'string') {
        setActivePageSlug(event.data.pageSlug || '/');
        return;
      }
      const innerWin = innerIframeRef.current?.contentWindow;
      if (event.source === window.parent && innerWin && window.parent !== window) {
        innerWin.postMessage(event.data, '*');
      } else if (innerWin && event.source === innerWin && window.parent !== window) {
        window.parent.postMessage(event.data, '*');
      }
    };
    window.addEventListener('message', handleRelay);
    return () => window.removeEventListener('message', handleRelay);
  }, []);

  useEffect(() => {
    let active = true;
    let devProc: { kill: () => void } | null = null;
    let unsubscribeServerReady: (() => void) | null = null;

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

        if (!activeStoreId) {
          setError('Store context is required to load preview.');
          return;
        }

        const params = new URLSearchParams({ storeId: activeStoreId });
        const res = await fetch(`${apiBase}/website/repo-files?${params.toString()}`, {
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            'x-store-id': activeStoreId,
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

        unsubscribeServerReady = wc.on('server-ready', (_port, url) => {
          if (active) {
            setPreviewUrl(url);
          }
        });

        // Skip slow npm install if node_modules/.bin already exists in the reused WebContainer
        const checkProc = await wc.spawn('sh', ['-c', 'test -d node_modules/.bin']);
        const hasNodeModules = (await checkProc.exit) === 0;
        if (!active) return;

        if (!hasNodeModules) {
          setStatusMessage('Installing dependencies in browser...');
          let installLog = '';
          const installProc = await wc.spawn('npm', ['install', '--no-audit', '--no-fund']);
          installProc.output
            .pipeTo(
              new WritableStream({
                write(chunk) {
                  installLog += chunk;
                  if (installLog.length > 4000) {
                    installLog = installLog.slice(-4000);
                  }
                },
              })
            )
            .catch(() => {});
          const installExit = await installProc.exit;
          if (!active) return;
          if (installExit !== 0) {
            const tail = installLog.trim().slice(-600);
            setError(
              `npm install failed in browser runtime (exit code ${installExit}).${tail ? `\n${tail}` : ''}`
            );
            return;
          }
        }

        setStatusMessage('Starting dev server in browser...');
        const pkgJson = typeof data.files['package.json'] === 'string' ? data.files['package.json'] : '';
        const isNextApp = pkgJson.includes('"next"');
        const devCmd = isNextApp ? 'npx' : 'npm';
        const devArgs = isNextApp ? ['next', 'dev', '--webpack', '-p', '3002'] : ['run', 'dev'];
        let devLog = '';
        const proc = await wc.spawn(devCmd, devArgs, {
          env: { NEXT_TELEMETRY_DISABLED: '1' },
        });
        devProc = proc;
        proc.output
          .pipeTo(
            new WritableStream({
              write(chunk) {
                devLog += chunk;
                if (devLog.length > 4000) {
                  devLog = devLog.slice(-4000);
                }
              },
            })
          )
          .catch(() => {});

        proc.exit
          .then((code) => {
            if (!active) return;
            if (code !== 0) {
              const tail = devLog.trim().slice(-600);
              setError(
                `Dev server exited in browser runtime (exit code ${code}).${tail ? `\n${tail}` : ''}`
              );
            }
          })
          .catch(() => {});
      } catch (err: any) {
        if (!active) return;
        setError(err?.message || 'Failed to start in-browser runtime.');
      }
    };

    startInBrowserRuntime();
    return () => {
      active = false;
      if (unsubscribeServerReady) {
        unsubscribeServerReady();
      }
      if (devProc) {
        try {
          devProc.kill();
        } catch {
          // Ignore teardown errors
        }
      }
    };
  }, [storeId, retryCount]);

  if (error) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-6 text-center">
        <div className="max-w-md space-y-3">
          <p className="text-sm font-semibold text-slate-900">In-Browser Preview Unavailable</p>
          <p className="text-xs text-slate-500 whitespace-pre-wrap break-words">{error}</p>
          <button
            type="button"
            onClick={() => {
              setError(null);
              setPreviewUrl(null);
              setIframeLoaded(false);
              setStatusMessage('Fetching repository files from Git...');
              setRetryCount((c) => c + 1);
            }}
            className="inline-flex items-center justify-center rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Retry Preview
          </button>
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

  const targetUrl = `${previewUrl.replace(/\/+$/, '')}${activePageSlug === '/' ? '' : activePageSlug}`;

  return (
    <div className="relative w-screen h-screen bg-white">
      {!iframeLoaded && (
        <div className="absolute inset-0 z-10 bg-white flex flex-col items-center justify-center gap-3 p-6 text-center">
          <div className="w-6 h-6 border-2 border-slate-300 border-t-slate-900 rounded-full animate-spin" />
          <p className="text-xs font-medium text-slate-600">Rendering storefront...</p>
        </div>
      )}
      <iframe
        ref={innerIframeRef}
        src={targetUrl}
        title="In-Browser WebContainer Preview"
        allow="cross-origin-isolated"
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
