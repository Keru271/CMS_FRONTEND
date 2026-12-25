'use client';

import React, { useEffect, useState } from 'react';
import {
  X,
  History,
  RotateCcw,
  Trash2,
  Link2,
  Check,
  Clock,
  RefreshCw,
} from 'lucide-react';
import { cmsService } from '@/src/services/cmsService';
import { PageRevision } from '@/src/types';

interface RevisionHistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  pageId?: string;
  hasDraft: boolean;
  onRestored: (sectionsJson: string, revision: PageRevision) => void;
  onDraftDiscarded: () => void;
}

export const RevisionHistoryDrawer: React.FC<RevisionHistoryDrawerProps> = ({
  isOpen,
  onClose,
  pageId,
  hasDraft,
  onRestored,
  onDraftDiscarded,
}) => {
  const [revisions, setRevisions] = useState<PageRevision[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadRevisions = async () => {
    if (!pageId) return;
    setIsLoading(true);
    try {
      const data = await cmsService.getPageRevisions(pageId);
      setRevisions(data);
    } catch {
      setRevisions([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && pageId) {
      loadRevisions();
    }
  }, [isOpen, pageId]);

  if (!isOpen) return null;

  const handleRestore = async (rev: PageRevision) => {
    if (!pageId) return;
    setBusyId(rev.id);
    try {
      const res = await cmsService.restorePageRevision(pageId, rev.id);
      onRestored(rev.sectionsJson, res.revision);
      await loadRevisions();
    } finally {
      setBusyId(null);
    }
  };

  const handleDiscard = async () => {
    if (!pageId) return;
    if (!confirm('Discard unpublished draft changes?')) return;
    setBusyId('discard');
    try {
      await cmsService.discardPageDraft(pageId);
      onDraftDiscarded();
      await loadRevisions();
    } finally {
      setBusyId(null);
    }
  };

  const handleGeneratePreview = async (revisionId?: string) => {
    if (!pageId) return;
    setBusyId(revisionId || 'preview');
    try {
      const res = await cmsService.createPagePreviewLink(pageId, { revisionId, ttlHours: 24 });
      const url = `${window.location.origin}${res.previewPath}`;
      setPreviewUrl(url);
      navigator.clipboard?.writeText(url).catch(() => {});
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-[10060] bg-slate-900/40 backdrop-blur-xs flex justify-end">
      <div className="w-full max-w-md bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-slate-100 flex items-center justify-center text-slate-700">
              <History className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Revision History</h3>
              <p className="text-[11px] text-slate-500">Restore any snapshot non-destructively</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded hover:bg-slate-100 text-slate-500">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 border-b border-slate-100 bg-slate-50/70 space-y-2">
          <div className="flex gap-2">
            <button
              onClick={() => handleGeneratePreview()}
              disabled={!pageId || busyId === 'preview'}
              className="flex-1 px-3 py-2 bg-[#16A34A] text-white rounded text-xs font-semibold hover:bg-[#15803D] disabled:opacity-50 flex items-center justify-center gap-1.5"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
              {copied ? 'Preview Link Copied!' : 'Share Preview Link (24h)'}
            </button>
            {hasDraft && (
              <button
                onClick={handleDiscard}
                disabled={busyId === 'discard'}
                className="px-3 py-2 border border-rose-200 text-rose-600 bg-white rounded text-xs font-semibold hover:bg-rose-50 flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Discard
              </button>
            )}
          </div>
          {previewUrl && (
            <input
              readOnly
              value={previewUrl}
              className="w-full text-[11px] px-2.5 py-1.5 bg-white border border-slate-200 rounded-md font-mono text-slate-600"
            />
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {!pageId ? (
            <div className="text-center py-12 text-xs text-slate-400">
              Save this page first to start tracking revision history.
            </div>
          ) : isLoading ? (
            <div className="flex items-center justify-center py-12 text-xs text-slate-400 gap-2">
              <RefreshCw className="w-4 h-4 animate-spin" /> Loading revisions…
            </div>
          ) : revisions.length === 0 ? (
            <div className="text-center py-12 text-xs text-slate-400">
              No revisions recorded yet. Save a draft or publish to create v1.
            </div>
          ) : (
            revisions.map((rev) => (
              <div
                key={rev.id}
                className="p-3.5 rounded border border-slate-200 bg-white hover:border-[#86EFAC] transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-xs font-bold text-slate-900">v{rev.version}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        rev.status === 'PUBLISHED'
                          ? 'bg-emerald-50 text-emerald-700'
                          : rev.status === 'SCHEDULED'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {rev.status}
                    </span>
                    {rev.isAutosave && (
                      <span className="text-[10px] text-slate-400">autosave</span>
                    )}
                  </div>
                  <button
                    onClick={() => handleRestore(rev)}
                    disabled={busyId === rev.id}
                    className="px-2.5 py-1 text-[11px] font-semibold text-[#15803D] bg-[#DCFCE7]/60 rounded-md hover:bg-[#DCFCE7] flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Restore
                  </button>
                </div>
                <div className="text-xs text-slate-700 font-medium mt-1 truncate">
                  {rev.label || `Revision v${rev.version}`}
                </div>
                <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1.5">
                  <Clock className="w-3 h-3" />
                  {new Date(rev.createdAt).toLocaleString()}
                  {rev.createdBy && <span>· {rev.createdBy}</span>}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
