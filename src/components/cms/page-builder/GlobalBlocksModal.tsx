'use client';

import React, { useEffect, useState } from 'react';
import { X, Layers, Plus, Trash2, RefreshCw, Sparkles } from 'lucide-react';
import { cmsService } from '@/src/services/cmsService';
import { GlobalPageBlock } from '@/src/types';

interface GlobalBlocksModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedBlock?: { id: string; type: string; data: Record<string, any> } | null;
  onInsertBlock: (globalBlock: GlobalPageBlock) => void;
}

export const GlobalBlocksModal: React.FC<GlobalBlocksModalProps> = ({
  isOpen,
  onClose,
  selectedBlock,
  onInsertBlock,
}) => {
  const [blocks, setBlocks] = useState<GlobalPageBlock[]>([]);
  const [loading, setLoading] = useState(false);
  const [newName, setNewName] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await cmsService.getGlobalBlocks();
      setBlocks(data);
    } catch {
      setBlocks([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) load();
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSaveSelected = async () => {
    if (!selectedBlock || !newName.trim()) return;
    setSaving(true);
    try {
      await cmsService.createGlobalBlock({
        name: newName.trim(),
        blockType: selectedBlock.type,
        dataJson: JSON.stringify(selectedBlock.data || {}),
      });
      setNewName('');
      await load();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this global reusable block?')) return;
    await cmsService.deleteGlobalBlock(id);
    await load();
  };

  return (
    <div className="fixed inset-0 z-[10060] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-md shadow-2xl border border-slate-200 w-full max-w-xl max-h-[85vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded bg-[#F0FDF4] text-[#15803D] flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Global Reusable Blocks</h3>
              <p className="text-[11px] text-slate-500">
                Save blocks once and reuse them across every page in your store
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded hover:bg-slate-100 text-slate-500">
            <X className="w-4 h-4" />
          </button>
        </div>

        {selectedBlock && (
          <div className="p-4 bg-[#F0FDF4] border-b border-[#BBF7D0] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#15803D] shrink-0" />
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={`Save selected "${selectedBlock.type}" block as...`}
              className="flex-1 px-3 py-1.5 text-xs bg-white border border-[#86EFAC] rounded focus:outline-none focus:border-[#16A34A]"
            />
            <button
              onClick={handleSaveSelected}
              disabled={!newName.trim() || saving}
              className="px-3 py-1.5 bg-[#16A34A] text-white rounded text-xs font-semibold hover:bg-[#15803D] disabled:opacity-50 flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Save
            </button>
          </div>
        )}

        <div className="p-4 flex-1 overflow-y-auto space-y-2.5">
          {loading ? (
            <div className="py-12 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
              <RefreshCw className="w-4 h-4 animate-spin" /> Loading global blocks…
            </div>
          ) : blocks.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              No global blocks saved yet. Select any block on the canvas and save it here.
            </div>
          ) : (
            blocks.map((gb) => (
              <div
                key={gb.id}
                className="p-3.5 rounded border border-slate-200 flex items-center justify-between gap-3 hover:border-[#86EFAC] bg-white"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 truncate">{gb.name}</div>
                  <div className="text-[11px] text-slate-500">
                    Type: <code className="text-[#15803D]">{gb.blockType}</code>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => {
                      onInsertBlock(gb);
                      onClose();
                    }}
                    className="px-3 py-1.5 bg-[#16A34A] text-white rounded text-xs font-semibold hover:bg-[#15803D]"
                  >
                    Insert
                  </button>
                  <button
                    onClick={() => handleDelete(gb.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
