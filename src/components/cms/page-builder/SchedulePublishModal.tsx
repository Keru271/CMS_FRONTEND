'use client';

import React, { useState } from 'react';
import { X, CalendarClock, Send } from 'lucide-react';

interface SchedulePublishModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSchedule: (publishAt: string, unpublishAt: string | null) => void;
}

export const SchedulePublishModal: React.FC<SchedulePublishModalProps> = ({
  isOpen,
  onClose,
  onSchedule,
}) => {
  const [publishAt, setPublishAt] = useState('');
  const [unpublishAt, setUnpublishAt] = useState('');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[10060] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-md shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-amber-50 text-amber-600 flex items-center justify-center">
              <CalendarClock className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Schedule Publishing</h3>
              <p className="text-[11px] text-slate-500">Launch flash sales or seasonal pages automatically</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded hover:bg-slate-100 text-slate-500">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Go Live At *</label>
            <input
              type="datetime-local"
              value={publishAt}
              onChange={(e) => setPublishAt(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded focus:outline-none focus:border-amber-500"
            />
          </div>
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Auto-Unpublish At (Optional)</label>
            <input
              type="datetime-local"
              value={unpublishAt}
              onChange={(e) => setUnpublishAt(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200 rounded"
          >
            Cancel
          </button>
          <button
            disabled={!publishAt}
            onClick={() => {
              onSchedule(
                new Date(publishAt).toISOString(),
                unpublishAt ? new Date(unpublishAt).toISOString() : null
              );
              onClose();
            }}
            className="px-4 py-2 text-xs font-semibold bg-amber-600 text-white rounded hover:bg-amber-700 disabled:opacity-50 flex items-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" /> Schedule Page
          </button>
        </div>
      </div>
    </div>
  );
};
