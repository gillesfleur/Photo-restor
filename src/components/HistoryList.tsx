import React from 'react';
import { HistoryItem } from '@/src/services/geminiService';
import { Clock, Download, ExternalLink, Trash2 } from 'lucide-react';
import { formatBytes } from '@/src/lib/utils';

interface HistoryListProps {
  items: HistoryItem[];
  onDelete: (id: string) => void;
}

export const HistoryList: React.FC<HistoryListProps> = ({ items, onDelete }) => {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-zinc-400">
        <Clock className="w-12 h-12 mb-4 opacity-20" />
        <p>No restoration history yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {items.map((item) => (
        <div key={item.id} className="bg-white border border-zinc-100 rounded-2xl p-4 flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-16 h-16 rounded-lg overflow-hidden border border-zinc-100 shrink-0">
            <img src={item.restoredUrl} alt="Restored" className="w-full h-full object-cover" />
          </div>
          
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-zinc-900 truncate">{item.promptName}</h4>
            <div className="flex items-center gap-3 text-xs text-zinc-500 mt-1">
              <span>{new Date(item.timestamp).toLocaleDateString()}</span>
              <span className="w-1 h-1 bg-zinc-300 rounded-full" />
              <span className="uppercase">{item.format}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a 
              href={item.restoredUrl} 
              download={`restored-${item.id}.${item.format}`}
              className="p-2 hover:bg-emerald-50 hover:text-emerald-600 rounded-lg transition-colors text-zinc-400"
            >
              <Download className="w-5 h-5" />
            </a>
            <button 
              onClick={() => onDelete(item.id)}
              className="p-2 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors text-zinc-400"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};
