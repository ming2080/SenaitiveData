import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Search, ArrowRight, X, Hash } from 'lucide-react';
import { FEATURES, FeatureItem } from '../../data/featureRegistry';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onSelect: (feature: FeatureItem) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ open, onClose, onSelect }) => {
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIdx(0);
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  const results = useMemo(() => {
    const menuFeatures = FEATURES.filter((f) => f.seq !== 67);
    const q = query.trim().toLowerCase();
    if (!q) return menuFeatures.slice(0, 30);
    const numQ = q.startsWith('#') ? q.slice(1) : q;
    return menuFeatures.filter(
      (f) =>
        String(f.seq) === numQ ||
        f.l1.toLowerCase().includes(q) ||
        f.l2.toLowerCase().includes(q) ||
        f.l3.toLowerCase().includes(q) ||
        f.desc.toLowerCase().includes(q)
    ).slice(0, 40);
  }, [query]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query]);

  if (!open) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIdx((i) => Math.min(results.length - 1, i + 1));
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIdx((i) => Math.max(0, i - 1));
    }
    if (e.key === 'Enter' && results[selectedIdx]) {
      onSelect(results[selectedIdx]);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4 bg-slate-950/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden animate-fade-up"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200">
          <Search className="w-4.5 h-4.5 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="输入功能编号（如 #28）、一/二/三级菜单名称或关键词跳转..."
            className="flex-1 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700 rounded">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto divide-y divide-slate-100">
          {results.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              未匹配到相关功能点，请尝试更换关键词
            </div>
          ) : (
            results.map((item, idx) => (
              <button
                key={item.id}
                onClick={() => {
                  onSelect(item);
                  onClose();
                }}
                onMouseEnter={() => setSelectedIdx(idx)}
                className={`w-full px-4 py-2.5 flex items-center gap-3 text-left transition-colors ${
                  idx === selectedIdx ? 'bg-sky-50' : 'hover:bg-slate-50'
                }`}
              >
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-mono text-[11px] shrink-0">
                  <Hash className="w-2.5 h-2.5" />
                  {item.seq}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="text-slate-400">{item.l1}</span>
                    <span className="text-slate-300">/</span>
                    <span className={item.l3 ? 'text-slate-500' : 'font-semibold text-slate-900'}>
                      {item.l2}
                    </span>
                    {item.l3 && (
                      <>
                        <span className="text-slate-300">/</span>
                        <span className="font-semibold text-slate-900">{item.l3}</span>
                      </>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">{item.desc}</p>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              </button>
            ))
          )}
        </div>

        <div className="px-4 py-2 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
          <span>覆盖管理后台全部 466 项业务菜单（37 一级 / 386 二级 / 116 三级）</span>
          <span className="font-mono">↑↓ 选择 · Enter 跳转 · Esc 关闭</span>
        </div>
      </div>
    </div>
  );
};
