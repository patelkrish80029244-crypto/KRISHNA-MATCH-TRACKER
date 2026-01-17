
import React from 'react';
import { MatchState, MatchType } from '../types';
import { calculateInningsTotal } from '../logic/engine';

interface Props {
  match: MatchState;
  onClose: () => void;
}

const WinnerPopup: React.FC<Props> = ({ match, onClose }) => {
  let winner = "";
  let margin = "";

  const inn1A = calculateInningsTotal(match.innings[0].events, match.settings).runs;
  const inn1B = calculateInningsTotal(match.innings[1]?.events || [], match.settings).runs;

  if (match.settings.matchType === MatchType.LIMITED_OVERS) {
    const inn2B = calculateInningsTotal(match.innings[1]?.events || [], match.settings);
    if (inn2B.runs > inn1A) {
      winner = match.innings[1].battingTeam;
      margin = `Won by ${match.settings.playersPerTeam - 1 - inn2B.wickets} wickets`;
    } else if (inn2B.runs < inn1A) {
      winner = match.innings[0].battingTeam;
      margin = `Won by ${inn1A - inn2B.runs} runs`;
    } else {
      winner = "Match Tied";
      margin = "Scores were level";
    }
  } else {
    // Precise Test Match Multi-Innings Calculation
    const inn2A = calculateInningsTotal(match.innings[2]?.events || [], match.settings).runs;
    const inn2B = calculateInningsTotal(match.innings[3]?.events || [], match.settings);
    
    const totalA = inn1A + inn2A;
    const totalB = inn1B + inn2B.runs;

    if (totalB > totalA) {
      winner = match.innings[1].battingTeam; // Team B won chasing
      margin = `Won by ${match.settings.playersPerTeam - 1 - inn2B.wickets} wickets`;
    } else if (totalA > totalB) {
      winner = match.innings[0].battingTeam; // Team A won defending
      margin = `Won by ${totalA - totalB} runs`;
    } else {
      winner = "Match Drawn";
      margin = "Deadlock at match end";
    }
  }

  return (
    <div className="fixed inset-0 bg-black/95 flex items-center justify-center p-6 z-[300] backdrop-blur-xl animate-in fade-in duration-500">
      <div className="max-w-md w-full text-center space-y-8 animate-in zoom-in slide-in-from-bottom-12 duration-700">
        <div className="relative">
          <div className="absolute inset-0 bg-green-500 blur-3xl opacity-20 animate-pulse"></div>
          <div className="text-8xl mb-6">🏆</div>
        </div>
        
        <div className="space-y-2">
          <h2 className="text-xs font-black text-green-500 uppercase tracking-[0.4em]">Final Results</h2>
          <h1 className="text-6xl font-black text-white italic tracking-tighter uppercase break-words leading-none">{winner}</h1>
        </div>

        <div className="bg-white/10 p-8 rounded-[40px] border border-white/10">
          <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mb-2">Victory Margin</p>
          <p className="text-2xl font-black text-white">{margin}</p>
        </div>

        <button 
          onClick={onClose}
          className="w-full bg-green-600 text-white py-6 rounded-[32px] font-black uppercase tracking-widest shadow-2xl shadow-green-900/40 active:scale-95 transition-all"
        >
          View Scorecard
        </button>
      </div>
    </div>
  );
};

export default WinnerPopup;
