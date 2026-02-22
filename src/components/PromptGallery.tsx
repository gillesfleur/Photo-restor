import React from 'react';
import { PromptTemplate } from '@/src/services/geminiService';
import { Check } from 'lucide-react';
import { cn } from '@/src/lib/utils';

interface PromptGalleryProps {
  prompts: PromptTemplate[];
  selectedId: string;
  onSelect: (prompt: PromptTemplate) => void;
}

export const PromptGallery: React.FC<PromptGalleryProps> = ({ prompts, selectedId, onSelect }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {prompts.map((p) => (
        <button
          key={p.id}
          onClick={() => onSelect(p)}
          className={cn(
            "group relative flex flex-col text-left rounded-2xl overflow-hidden border-2 transition-all duration-200",
            selectedId === p.id 
              ? "border-emerald-500 bg-emerald-50/30 ring-4 ring-emerald-500/10" 
              : "border-zinc-100 bg-white hover:border-zinc-200"
          )}
        >
          <div className="relative h-32 w-full overflow-hidden flex">
            <div className="w-1/2 h-full relative">
              <img src={p.beforeImage} alt="Before" className="w-full h-full object-cover grayscale" />
              <div className="absolute bottom-1 left-1 bg-black/40 text-[8px] text-white px-1 rounded uppercase">Before</div>
            </div>
            <div className="w-1/2 h-full relative">
              <img src={p.afterImage} alt="After" className="w-full h-full object-cover" />
              <div className="absolute bottom-1 right-1 bg-emerald-500/80 text-[8px] text-white px-1 rounded uppercase">After</div>
            </div>
            {selectedId === p.id && (
              <div className="absolute top-2 right-2 bg-emerald-500 text-white p-1 rounded-full shadow-lg">
                <Check className="w-3 h-3" />
              </div>
            )}
          </div>
          <div className="p-3">
            <h4 className="font-bold text-sm text-zinc-900 group-hover:text-emerald-700 transition-colors">{p.name}</h4>
            <p className="text-xs text-zinc-500 line-clamp-1">{p.description}</p>
          </div>
        </button>
      ))}
    </div>
  );
};
