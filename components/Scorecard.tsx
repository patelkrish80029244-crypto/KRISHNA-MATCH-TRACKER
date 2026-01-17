
import React from 'react';
import { MatchState, WicketType, WideRule, NoBallRule } from '../types';
import { calculateInningsTotal, getPlayerStats } from '../logic/engine';

interface Props {
  match: MatchState;
}

const Scorecard: React.FC<Props> = ({ match }) => {
  const innings = match.innings[match.currentInningsIndex];
  if (!innings) return null;
  const { runs, wickets, overs, extras } = calculateInningsTotal(innings.events, match.settings);
  const stats = getPlayerStats(innings, match.settings);

  return (
    <div className="space-y-6 pb-24 print:pb-0">
      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden print:shadow-none print:border-slate-200">
        <div className="bg-slate-900 text-white p-6 flex justify-between items-center print:bg-slate-100 print:text-slate-900">
          <div>
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] opacity-50 mb-1">{innings.battingTeam}</h3>
            <div className="text-2xl font-black italic uppercase">Batting Scorecard</div>
          </div>
          <div className="text-right">
            <span className="text-3xl font-black">{runs}/{wickets}</span>
            <div className="text-[10px] font-bold opacity-50 uppercase tracking-widest">{overs} Overs</div>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-[9px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
              <tr>
                <th className="px-6 py-4">Batter</th>
                <th className="px-4 py-4 text-right">R</th>
                <th className="px-4 py-4 text-right">B</th>
                <th className="px-4 py-4 text-right">4s</th>
                <th className="px-4 py-4 text-right">6s</th>
                <th className="px-4 py-4 text-right">SR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stats.filter(s => s.batting.balls > 0 || s.batting.isOut).map(s => (
                <tr key={s.id} className="hover:bg-slate-50/50 transition">
                  <td className="px-6 py-4">
                    <div className="font-black text-sm text-slate-800">{s.name}</div>
                    <div className="text-[10px] text-red-600 font-black lowercase italic mt-0.5 print:text-slate-600">
                       {s.batting.isOut ? (s.batting.dismissalText || 'Out') : <span className="text-green-600">Not Out</span>}
                    </div>
                  </td>
                  <td className="px-4 py-4 text-right font-black text-sm text-slate-900">{s.batting.runs}</td>
                  <td className="px-4 py-4 text-right text-xs font-bold text-slate-400">{s.batting.balls}</td>
                  <td className="px-4 py-4 text-right text-xs font-bold text-slate-400">{s.batting.fours}</td>
                  <td className="px-4 py-4 text-right text-xs font-bold text-slate-400">{s.batting.sixes}</td>
                  <td className="px-4 py-4 text-right text-xs font-black text-green-600">
                    {s.batting.balls > 0 ? ((s.batting.runs / s.batting.balls) * 100).toFixed(1) : '0.0'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-6 bg-slate-50 border-t border-slate-100 print:bg-white">
           <div className="flex justify-between items-center mb-4">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Innings Extras</span>
              <span className="text-lg font-black text-slate-900">
                {(extras.wideRuns + extras.noBallRuns + extras.byes + extras.legByes) || 0}
              </span>
           </div>
           <div className="grid grid-cols-4 gap-2 mb-4">
              {[
                { l: 'W', v: extras.wides },
                { l: 'NB', v: extras.noBalls },
                { l: 'B', v: extras.byes },
                { l: 'LB', v: extras.legByes }
              ].map(x => (
                <div key={x.l} className="bg-white p-2 rounded-xl text-center border border-slate-200">
                   <div className="text-[8px] font-black text-slate-400 uppercase">{x.l}</div>
                   <div className="text-xs font-black">{x.v}</div>
                </div>
              ))}
           </div>
           <div className="bg-white p-3 rounded-2xl border border-slate-200 text-[9px] font-bold text-slate-400 uppercase tracking-widest text-center">
             Rules: WIDE({match.settings.wideRule === WideRule.RUN ? '+1' : '+0'}) | NO BALL({match.settings.noBallRule === NoBallRule.RUN ? '+1' : '+0'})
           </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden print:shadow-none print:border-slate-200">
        <div className="bg-slate-100 p-6 border-b border-slate-200">
          <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest">Bowling Analysis</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-[9px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
              <tr>
                <th className="px-6 py-4">Bowler</th>
                <th className="px-4 py-4 text-right">O</th>
                <th className="px-4 py-4 text-right">R</th>
                <th className="px-4 py-4 text-right">W</th>
                <th className="px-4 py-4 text-right">ECON</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stats.filter(s => s.bowling.legalBalls > 0 || s.bowling.wides > 0 || s.bowling.noBalls > 0).map(s => (
                <tr key={s.id} className="hover:bg-slate-50/50 transition">
                  <td className="px-6 py-4">
                    <div className="font-black text-sm text-slate-800">{s.name}</div>
                    <div className="text-[8px] text-slate-400 font-bold uppercase tracking-tighter mt-0.5">W: {s.bowling.wides} • NB: {s.bowling.noBalls}</div>
                  </td>
                  <td className="px-4 py-4 text-right text-sm font-bold text-slate-600">{s.bowling.overs}</td>
                  <td className="px-4 py-4 text-right text-sm font-black text-slate-900">{s.bowling.runsConceded}</td>
                  <td className="px-4 py-4 text-right text-sm font-black text-red-600">{s.bowling.wickets}</td>
                  <td className="px-4 py-4 text-right text-xs font-black text-slate-400">
                    {s.bowling.legalBalls > 0 ? (s.bowling.runsConceded / (s.bowling.legalBalls / 6)).toFixed(2) : '0.00'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Scorecard;
