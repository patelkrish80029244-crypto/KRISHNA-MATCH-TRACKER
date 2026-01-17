
import React, { useState } from 'react';
import { WicketType } from '../types';

interface Props {
  striker: string;
  nonStriker: string;
  onConfirm: (data: { type: WicketType; playerOutId: string; fielderId?: string; isCrossed?: boolean }) => void;
  onCancel: () => void;
}

const DismissalModal: React.FC<Props> = ({ striker, nonStriker, onConfirm, onCancel }) => {
  const [type, setType] = useState<WicketType>(WicketType.BOWLED);
  const [playerOutId, setPlayerOutId] = useState(striker);
  const [fielderId, setFielderId] = useState('');
  const [isCrossed, setIsCrossed] = useState(false);

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-[100] backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
        <h3 className="text-xl font-black text-gray-800 mb-4 uppercase tracking-tight">Select Dismissal</h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Out Type</label>
            <select 
              value={type} 
              onChange={(e) => setType(e.target.value as WicketType)}
              className="w-full bg-gray-50 border border-gray-200 rounded-lg p-3 text-sm font-semibold focus:ring-2 focus:ring-red-500 outline-none"
            >
              {Object.values(WicketType).map(v => <option key={v} value={v}>{v.replace('_', ' ')}</option>)}
            </select>
          </div>

          {(type === WicketType.CAUGHT || type === WicketType.STUMPED || type === WicketType.RUN_OUT) && (
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Fielder Name</label>
              <input 
                type="text" 
                placeholder="Fielder name..."
                value={fielderId}
                onChange={(e) => setFielderId(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-lg p-3 text-sm font-semibold focus:ring-2 focus:ring-green-500 outline-none"
              />
            </div>
          )}

          {type === WicketType.RUN_OUT && (
            <>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Player Out</label>
                <div className="grid grid-cols-2 gap-2">
                  <button 
                    onClick={() => setPlayerOutId(striker)}
                    className={`p-3 rounded-lg text-xs font-bold border-2 transition ${playerOutId === striker ? 'border-red-500 bg-red-50 text-red-700' : 'border-gray-100 bg-gray-50 text-gray-500'}`}
                  >
                    {striker}
                  </button>
                  <button 
                    onClick={() => setPlayerOutId(nonStriker)}
                    className={`p-3 rounded-lg text-xs font-bold border-2 transition ${playerOutId === nonStriker ? 'border-red-500 bg-red-50 text-red-700' : 'border-gray-100 bg-gray-50 text-gray-500'}`}
                  >
                    {nonStriker}
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-2 bg-blue-50 p-3 rounded-lg border border-blue-100">
                <input 
                  type="checkbox" 
                  id="crossed" 
                  checked={isCrossed} 
                  onChange={(e) => setIsCrossed(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded"
                />
                <label htmlFor="crossed" className="text-xs font-bold text-blue-700">Did batters cross?</label>
              </div>
            </>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 mt-8">
          <button 
            onClick={onCancel}
            className="py-3 text-xs font-bold text-gray-500 hover:text-gray-700 transition"
          >
            Cancel
          </button>
          <button 
            onClick={() => onConfirm({ type, playerOutId, fielderId, isCrossed })}
            className="py-3 bg-red-600 text-white rounded-xl text-xs font-bold shadow-lg shadow-red-200 hover:bg-red-700 active:scale-95 transition"
          >
            Confirm Out
          </button>
        </div>
      </div>
    </div>
  );
};

export default DismissalModal;
