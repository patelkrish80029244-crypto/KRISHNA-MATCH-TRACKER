
import React, { useState } from 'react';
import { MatchSettings, WideRule, NoBallRule, MatchType } from '../types';

interface Props {
  onStart: (settings: MatchSettings) => void;
}

const MatchSetup: React.FC<Props> = ({ onStart }) => {
  const [settings, setSettings] = useState<MatchSettings>({
    teamAName: 'Team A',
    teamBName: 'Team B',
    matchType: MatchType.LIMITED_OVERS,
    totalOvers: 20,
    playersPerTeam: 11,
    tossWinner: 'A',
    tossDecision: 'BAT',
    wideRule: WideRule.RUN,
    noBallRule: NoBallRule.RUN,
    numDays: 5,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStart(settings);
  };

  const inputClass = "w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl font-bold text-slate-800 outline-none focus:ring-2 focus:ring-green-500 transition-all";
  const labelClass = "block text-[10px] font-black text-slate-400 uppercase ml-2 mb-1 tracking-widest";

  return (
    <div className="max-w-md mx-auto bg-white rounded-[40px] shadow-xl p-6 mb-24">
      <h2 className="text-xl font-black mb-8 text-slate-900 flex items-center gap-3 uppercase italic">
        <span className="text-2xl">⚙️</span> Setup Match
      </h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Match Type Selection */}
        <div className="grid grid-cols-2 gap-3 mb-6 p-1 bg-slate-100 rounded-3xl">
          <button
            type="button"
            onClick={() => setSettings({ ...settings, matchType: MatchType.LIMITED_OVERS })}
            className={`py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${settings.matchType === MatchType.LIMITED_OVERS ? 'bg-white text-green-600 shadow-sm' : 'text-slate-400'}`}
          >
            Limited Overs
          </button>
          <button
            type="button"
            onClick={() => setSettings({ ...settings, matchType: MatchType.TEST_MATCH })}
            className={`py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${settings.matchType === MatchType.TEST_MATCH ? 'bg-white text-green-600 shadow-sm' : 'text-slate-400'}`}
          >
            Test Match
          </button>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className={labelClass}>Team A Name</label>
              <input
                type="text"
                value={settings.teamAName}
                onChange={(e) => setSettings({ ...settings, teamAName: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Team B Name</label>
              <input
                type="text"
                value={settings.teamBName}
                onChange={(e) => setSettings({ ...settings, teamBName: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>{settings.matchType === MatchType.TEST_MATCH ? 'Overs/Day' : 'Total Overs'}</label>
              <input
                type="number"
                value={settings.totalOvers}
                onChange={(e) => setSettings({ ...settings, totalOvers: parseInt(e.target.value) || 0 })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Team Size</label>
              <input
                type="number"
                value={settings.playersPerTeam}
                onChange={(e) => setSettings({ ...settings, playersPerTeam: parseInt(e.target.value) || 0 })}
                className={inputClass}
              />
            </div>
          </div>
        </div>

        <div className="bg-slate-50 p-6 rounded-3xl space-y-4">
          <label className={labelClass}>Toss Outcome</label>
          <div className="space-y-3">
            <select
              value={settings.tossWinner}
              onChange={(e) => setSettings({ ...settings, tossWinner: e.target.value as 'A' | 'B' })}
              className={inputClass}
            >
              <option value="A">{settings.teamAName}</option>
              <option value="B">{settings.teamBName}</option>
            </select>
            <select
              value={settings.tossDecision}
              onChange={(e) => setSettings({ ...settings, tossDecision: e.target.value as 'BAT' | 'BOWL' })}
              className={inputClass}
            >
              <option value="BAT">Chose to BAT First</option>
              <option value="BOWL">Chose to BOWL First</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-green-600 text-white font-black py-6 rounded-[32px] hover:bg-green-700 transition shadow-2xl shadow-green-900/20 uppercase tracking-widest touch-manipulation"
        >
          Confirm & Start
        </button>
      </form>
    </div>
  );
};

export default MatchSetup;
