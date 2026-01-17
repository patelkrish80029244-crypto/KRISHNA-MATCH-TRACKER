
import React from 'react';
import { MatchState, MatchType } from '../types';
import { calculateInningsTotal } from '../logic/engine';
import Scorecard from './Scorecard';
import Analytics from './Analytics';

interface Props {
  match: MatchState;
  onReset: () => void;
}

const MatchSummary: React.FC<Props> = ({ match, onReset }) => {
  const isTest = match.settings.matchType === MatchType.TEST_MATCH;
  const inningsList = match.innings;

  let winnerText = "Match Ongoing";
  let marginText = "";

  const inn1A = calculateInningsTotal(match.innings[0].events, match.settings).runs;
  const inn1B = calculateInningsTotal(match.innings[1]?.events || [], match.settings).runs;

  if (!isTest) {
    const inn2B = calculateInningsTotal(match.innings[1]?.events || [], match.settings);
    if (inn2B.runs > inn1A) {
      winnerText = match.innings[1].battingTeam;
      marginText = `Won by ${match.settings.playersPerTeam - 1 - inn2B.wickets} wickets`;
    } else {
      winnerText = match.innings[0].battingTeam;
      marginText = `Won by ${inn1A - inn2B.runs} runs`;
    }
  } else {
    const inn2A = calculateInningsTotal(match.innings[2]?.events || [], match.settings).runs;
    const inn2B = calculateInningsTotal(match.innings[3]?.events || [], match.settings);
    const totalA = inn1A + inn2A;
    const totalB = inn1B + inn2B.runs;
    if (totalB > totalA) {
      winnerText = match.innings[1].battingTeam;
      marginText = `Won by ${match.settings.playersPerTeam - 1 - inn2B.wickets} wickets`;
    } else if (totalA > totalB) {
      winnerText = match.innings[0].battingTeam;
      marginText = `Won by ${totalA - totalB} runs`;
    } else {
      winnerText = "Match Drawn";
      marginText = "Deadlock reached";
    }
  }

  return (
    <div className="min-h-screen bg-white pb-20 print:bg-white print:pb-0 safe-area-inset">
      <div className="max-w-md mx-auto p-4 space-y-6 print:p-0">
        <header className="text-center space-y-2 py-6 print:py-4">
          <div className="text-2xl font-black italic tracking-tighter text-slate-900 uppercase">
            KRISHNA<span className="text-green-600">MATCHTRACKER</span>
          </div>
          <div className="text-[8px] font-black text-slate-400 uppercase tracking-[0.4em]">Official Tournament Report</div>
        </header>

        <div className="bg-slate-950 text-white p-8 rounded-[40px] text-center shadow-2xl relative overflow-hidden print:shadow-none print:border-4 print:border-slate-900 print:text-slate-900 print:bg-white print:rounded-3xl">
          <div className="relative z-10">
            <h2 className="text-3xl font-black italic mb-2 tracking-tighter uppercase print:text-2xl">{winnerText}</h2>
            <p className="text-base font-bold text-green-500 uppercase tracking-widest mb-6 print:text-slate-600">{marginText}</p>
            
            <div className="flex flex-col gap-2 mb-8 border-y border-white/10 py-4">
               {inningsList.map((inn, idx) => {
                 const stats = calculateInningsTotal(inn.events, match.settings);
                 return (
                   <div key={idx} className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest">
                     <span className="text-slate-500">{inn.battingTeam} ({idx % 2 === 0 ? 'Inn 1' : 'Inn 2'})</span>
                     <span>{stats.runs}/{stats.wickets} <span className="text-slate-600">({stats.overs})</span></span>
                   </div>
                 );
               })}
            </div>

            <div className="text-[9px] font-bold text-slate-500 uppercase tracking-[0.2em]">
              Match Type: {match.settings.matchType} • Players: {match.settings.playersPerTeam}
            </div>
          </div>
        </div>

        <div className="space-y-12">
          {inningsList.map((inn, idx) => (
            <div key={idx} className="page-break-inside-avoid">
              <div className="flex justify-between items-end mb-4 border-b-2 border-slate-900 pb-1">
                <h3 className="text-lg font-black italic uppercase text-slate-900">Innings {idx + 1}</h3>
                <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{inn.battingTeam}</span>
              </div>
              <Scorecard match={{...match, currentInningsIndex: idx}} />
              <div className="mt-6">
                 <Analytics events={inn.events} settings={match.settings} />
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-3 pt-8 pb-12 print:hidden">
          <button 
            onClick={() => window.print()}
            className="w-full bg-green-600 text-white py-5 rounded-[32px] font-black uppercase tracking-widest shadow-2xl flex items-center justify-center gap-2 hover:bg-green-700 transition active:scale-95 touch-manipulation"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
            Save as PDF
          </button>
          <button 
            onClick={onReset}
            className="w-full bg-slate-100 text-slate-600 py-5 rounded-[32px] font-black uppercase tracking-widest hover:bg-slate-200 transition active:scale-95 touch-manipulation"
          >
            Reset Tracker
          </button>
        </div>
      </div>
      <style>{`
        @media print {
          @page { margin: 1cm; }
          .page-break-inside-avoid { page-break-inside: avoid; }
          body { background: white !important; font-size: 10pt; }
        }
      `}</style>
    </div>
  );
};

export default MatchSummary;
