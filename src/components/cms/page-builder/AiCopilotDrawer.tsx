'use client';

import React, { useState } from 'react';
import { X, Sparkles, Send, Check, XCircle, RefreshCw } from 'lucide-react';
import { cmsService } from '@/src/services/cmsService';

interface CopilotMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  proposedBlock?: { type: string; data: Record<string, any> };
}

interface AiCopilotDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  selectedBlock?: { id: string; type: string; data: Record<string, any> } | null;
  onApplyProposedBlock: (block: { type: string; data: Record<string, any> }, replaceSelected: boolean) => void;
}

export const AiCopilotDrawer: React.FC<AiCopilotDrawerProps> = ({
  isOpen,
  onClose,
  selectedBlock,
  onApplyProposedBlock,
}) => {
  const [messages, setMessages] = useState<CopilotMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hi! I am your Page Builder AI Co-Pilot. Describe a new section to add or ask me to refine your selected block.',
    },
  ]);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSend = async () => {
    const trimmed = prompt.trim();
    if (!trimmed || loading) return;

    const userMsg: CopilotMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setPrompt('');
    setLoading(true);

    try {
      if (selectedBlock && /rewrite|improve|polish|shorter|longer|luxury|urgent|tone|update/i.test(trimmed)) {
        const res = await cmsService.rewriteBlockWithAi({
          blockType: selectedBlock.type,
          currentData: selectedBlock.data,
          instruction: trimmed,
        });
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            text: `I prepared an updated version of your "${selectedBlock.type}" block. Review and apply below:`,
            proposedBlock: { type: selectedBlock.type, data: res.data },
          },
        ]);
      } else {
        const res = await cmsService.generateBlockWithAi({
          prompt: trimmed,
          blockType: 'auto',
          tone: 'high_conversion',
        });
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            text: `I generated a new "${res.block?.type || 'section'}" block based on your request. Apply to canvas below:`,
            proposedBlock: res.block,
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: 'Sorry, I could not generate a proposal right now. Please try rephrasing or check your AI credits.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 z-[10060] w-full max-w-sm bg-white shadow-2xl border-l border-slate-200 flex flex-col">
      <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between bg-[#0F172A] text-white">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4" />
          <div>
            <h3 className="text-xs font-bold">AI Co-Pilot</h3>
            <p className="text-[10px] text-[#4ADE80]">
              {selectedBlock ? `Focused on: ${selectedBlock.type}` : 'Create or refine any section'}
            </p>
          </div>
        </div>
        <button onClick={onClose} className="p-1 rounded hover:bg-white/15">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-slate-50/60">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[90%] rounded-md px-3.5 py-2.5 text-xs leading-relaxed ${
                m.role === 'user'
                  ? 'bg-[#16A34A] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 shadow-xs'
              }`}
            >
              {m.text}
            </div>
            {m.proposedBlock && (
              <div className="mt-2 w-full rounded border border-[#86EFAC] bg-[#F0FDF4] p-3 space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#15803D]">
                  Proposed: {m.proposedBlock.type}
                </div>
                <pre className="text-[10px] bg-white border border-[#BBF7D0] rounded p-2 max-h-28 overflow-auto font-mono text-slate-600">
                  {JSON.stringify(m.proposedBlock.data, null, 2)}
                </pre>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => onApplyProposedBlock(m.proposedBlock!, false)}
                    className="flex-1 px-2.5 py-1.5 bg-[#16A34A] text-white rounded text-[11px] font-semibold hover:bg-[#15803D] flex items-center justify-center gap-1"
                  >
                    <Check className="w-3 h-3" /> Add Block
                  </button>
                  {selectedBlock && selectedBlock.type === m.proposedBlock.type && (
                    <button
                      onClick={() => onApplyProposedBlock(m.proposedBlock!, true)}
                      className="flex-1 px-2.5 py-1.5 bg-emerald-600 text-white rounded text-[11px] font-semibold hover:bg-emerald-700 flex items-center justify-center gap-1"
                    >
                      <Check className="w-3 h-3" /> Replace Selected
                    </button>
                  )}
                  <button
                    onClick={() =>
                      setMessages((prev) =>
                        prev.map((x) => (x.id === m.id ? { ...x, proposedBlock: undefined } : x))
                      )
                    }
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded hover:bg-white"
                    title="Dismiss proposal"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-500 px-2">
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#15803D]" /> Thinking…
          </div>
        )}
      </div>

      <div className="p-3 border-t border-slate-200 bg-white flex gap-2">
        <input
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask AI to add or rewrite a block…"
          className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded focus:outline-none focus:border-[#16A34A]"
        />
        <button
          onClick={handleSend}
          disabled={!prompt.trim() || loading}
          className="p-2 bg-[#16A34A] text-white rounded hover:bg-[#15803D] disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
