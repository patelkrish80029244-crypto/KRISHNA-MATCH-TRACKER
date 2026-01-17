
import React from 'react';

interface Props {
  title: string;
  onSelect: (runs: number) => void;
  onCancel: () => void;
}

const RunsPromptModal: React.FC<Props> = ({ title, onSelect, onCancel }) => {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-[120] backdrop-blur-sm">
      <div className="bg-white rounded-3xl w-full max-w-sm p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
        <h3 className="text-xl font-black text-slate-800 mb-6 uppercase tracking-tight text-center">{title}</h3>
        <div className="grid grid-cols-3 gap-4">
          {[0, 1, 2, 3, 4, 6].map(r => (
            <button
              key={r}
              onClick={() => onSelect(r)}
              className="h-16 bg-slate-50 border border-slate-100 rounded-2xl font-black text-2xl text-slate-700 hover:bg-green-50 hover:text-green-600 hover:border-green-200 transition active:scale-95"
            >
              {r}
            </button>
          ))}
        </div>
        <button 
          onClick={onCancel}
          className="w-full mt-6 py-4 text-slate-400 font-bold uppercase tracking-widest text-xs"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export default RunsPromptModal;
