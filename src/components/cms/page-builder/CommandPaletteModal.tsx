'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Search, Plus, X, Command } from 'lucide-react';

interface PaletteItem {
  type: string;
  label: string;
  desc: string;
  category: string;
}

interface CommandPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: PaletteItem[];
  onSelect: (type: string) => void;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  isOpen,
  onClose,
  items,
  onSelect,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const filtered = items.filter(
    (i) =>
      !query.trim() ||
      i.label.toLowerCase().includes(query.toLowerCase()) ||
      i.desc.toLowerCase().includes(query.toLowerCase()) ||
      i.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div
      className="fixed inset-0 z-[10070] bg-slate-900/50 backdrop-blur-xs flex items-start justify-center pt-[12vh] p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-md shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 border-b border-slate-200 flex items-center gap-2.5">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Quick insert block… (e.g. hero, pricing, FAQ, slider)"
            className="flex-1 text-sm focus:outline-none text-slate-800 placeholder:text-slate-400"
          />
          <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">
            ESC
          </kbd>
          <button onClick={onClose} className="p-1 rounded hover:bg-slate-100 text-slate-400">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">No matching blocks found.</div>
          ) : (
            filtered.map((item) => (
              <button
                key={item.type}
                onClick={() => {
                  onSelect(item.type);
                  onClose();
                }}
                className="w-full text-left px-3 py-2.5 rounded hover:bg-[#DCFCE7]/60 flex items-center justify-between gap-3 transition-colors group"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-800 group-hover:text-[#15803D]">
                    {item.label}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">{item.desc}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                    {item.category}
                  </span>
                  <Plus className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#15803D]" />
                </div>
              </button>
            ))
          )}
        </div>
        <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 flex items-center gap-1.5 text-[10px] text-slate-400">
          <Command className="w-3 h-3" /> Press Ctrl+K / Cmd+K anytime to quick insert a block
        </div>
      </div>
    </div>
  );
};
