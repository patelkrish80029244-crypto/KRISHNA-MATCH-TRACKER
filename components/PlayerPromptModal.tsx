
import React, { useState, useEffect } from 'react';

interface Props {
  title: string;
  placeholder: string;
  onConfirm: (name: string) => void;
  registry: string[];
}

const PlayerPromptModal: React.FC<Props> = ({ title, placeholder, onConfirm, registry }) => {
  const [name, setName] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);

  useEffect(() => {
    if (name.trim().length > 0) {
      const filtered = registry
        .filter(p => p.toLowerCase().includes(name.toLowerCase()) && p.toLowerCase() !== name.toLowerCase())
        .slice(0, 5);
      setSuggestions(filtered);
    } else {
      setSuggestions([]);
    }
  }, [name, registry]);

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-[200] backdrop-blur-md">
      <div className="bg-white rounded-[40px] w-full max-w-sm p-8 shadow-2xl animate-in fade-in slide-in-from-bottom-8 duration-300">
        <h3 className="text-xl font-black text-slate-900 mb-6 uppercase tracking-tight italic">{title}</h3>
        
        <div className="relative">
          <input 
            type="text" 
            autoFocus
            placeholder={placeholder}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-3xl p-5 text-sm font-bold focus:ring-4 focus:ring-green-500/20 outline-none transition-all"
            onKeyDown={(e) => e.key === 'Enter' && name.trim() && onConfirm(name)}
          />
          
          {suggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-100 rounded-3xl shadow-xl z-10 overflow-hidden">
              {suggestions.map((p, i) => (
                <button
                  key={i}
                  onClick={() => onConfirm(p)}
                  className="w-full text-left px-6 py-4 text-sm font-bold text-slate-600 hover:bg-slate-50 border-b border-slate-50 last:border-0"
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </div>

        <button 
          disabled={!name.trim()}
          onClick={() => onConfirm(name)}
          className="w-full mt-6 py-5 bg-slate-900 text-white rounded-3xl font-black uppercase tracking-widest shadow-xl shadow-slate-200 hover:bg-black active:scale-95 transition-all disabled:opacity-30 disabled:grayscale"
        >
          Confirm
        </button>
      </div>
    </div>
  );
};

export default PlayerPromptModal;
