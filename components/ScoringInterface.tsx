
import React, { useState } from 'react';
import { MatchState, BallEvent, ExtraType, WicketType, MatchType, SessionType } from '../types';
import { calculateInningsTotal, getPlayerStats, getCurrentPartnership } from '../logic/engine';
import DismissalModal from './DismissalModal';
import RunsPromptModal from './RunsPromptModal';

interface Props {
  match: MatchState;
  onAddEvent: (event: BallEvent) => void;
  onUndo: () => void;
  onFinishInnings: (declared?: boolean) => void;
  onUpdateDaySession?: (day: number, session: SessionType) => void;
}

const ScoringInterface: React.FC<Props> = ({ match, onAddEvent, onUndo, onFinishInnings, onUpdateDaySession }) => {
  const currentInnings = match.innings[match.currentInningsIndex];
  const { runs, wickets, overs, legalBalls } = calculateInningsTotal(currentInnings.events, match.settings);
  const allStats = getPlayerStats(currentInnings, match.settings);
  const partnership = getCurrentPartnership(currentInnings.events, match.settings);

  const [showWicketModal, setShowWicketModal] = useState(false);
  const [extraPrompt, setExtraPrompt] = useState<ExtraType | null>(null);

  const strikerId = currentInnings.strikerId;
  const nonStrikerId = strikerId === currentInnings.batter1 ? currentInnings.batter2 : currentInnings.batter1;
  const bowlerId = currentInnings.currentBowlerId;

  const strikerStats = allStats.find(s => s.id === strikerId)?.batting || { runs: 0, balls: 0, fours: 0, sixes: 0 };
  const nonStrikerStats = allStats.find(s => s.id === nonStrikerId)?.batting || { runs: 0, balls: 0, fours: 0, sixes: 0 };
  const bowlerStats = allStats.find(s => s.id === bowlerId)?.bowling || { overs: 0, runsConceded: 0, wickets: 0, legalBalls: 0 };

  const handleRun = (val: number) => {
    onAddEvent({
      timestamp: Date.now(), over: Math.floor(legalBalls / 6), ballInOver: legalBalls % 6,
      batsmanId: strikerId, nonStrikerId: nonStrikerId, bowlerId, runs: val,
      isFreeHit: currentInnings.events[currentInnings.events.length - 1]?.extra?.type === ExtraType.NO_BALL
    });
  };

  const handleExtra = (type: ExtraType, r: number = 0) => {
    onAddEvent({
      timestamp: Date.now(), over: Math.floor(legalBalls / 6), ballInOver: legalBalls % 6,
      batsmanId: strikerId, nonStrikerId: nonStrikerId, bowlerId, runs: 0, extra: { type, runs: r },
      isFreeHit: currentInnings.events[currentInnings.events.length - 1]?.extra?.type === ExtraType.NO_BALL
    });
  };

  const currentOverEvents = currentInnings.events.filter(e => e.over === Math.floor(legalBalls / 6));

  const btnStyle = "h-16 bg-white border border-slate-200 rounded-3xl font-black text-2xl text-slate-800 transition-all active:scale-90 shadow-sm flex items-center justify-center touch-manipulation";
  const extraBtn = "h-16 rounded-3xl font-black text-[9px] uppercase tracking-widest transition-all active:scale-90 shadow-sm border flex flex-col items-center justify-center gap-0.5 touch-manipulation";

  // Professional Test Match Targeting Info
  let targetingInfo = null;
  const isTest = match.settings.matchType === MatchType.TEST_MATCH;

  if (isTest) {
    const batTeam = currentInnings.battingTeam;
    if (match.currentInningsIndex === 1) {
      const inn1Runs = calculateInningsTotal(match.innings[0].events, match.settings).runs;
      const diff = inn1Runs - runs;
      targetingInfo = diff > 0 ? `${batTeam} trails by ${diff} runs` : `${batTeam} leads by ${Math.abs(diff)} runs`;
    } else if (match.currentInningsIndex === 2) {
       const inn1A = calculateInningsTotal(match.innings[0].events, match.settings).runs;
       const inn1B = calculateInningsTotal(match.innings[1].events, match.settings).runs;
       const diff = (inn1A + runs) - inn1B;
       targetingInfo = diff > 0 ? `${batTeam} leads by ${diff} runs` : `${batTeam} trails by ${Math.abs(diff)} runs`;
    } else if (match.currentInningsIndex === 3) {
       const inn1A = calculateInningsTotal(match.innings[0].events, match.settings).runs;
       const inn1B = calculateInningsTotal(match.innings[1].events, match.settings).runs;
       const inn2A = calculateInningsTotal(match.innings[2].events, match.settings).runs;
       const target = (inn1A + inn2A) - inn1B + 1;
       targetingInfo = runs >= target ? 'Target Reached!' : `${batTeam} needs ${target - runs} runs to win`;
    }
  } else {
    if (match.currentInningsIndex === 1) {
      const inn1 = calculateInningsTotal(match.innings[0].events, match.settings);
      const target = inn1.runs + 1;
      targetingInfo = `Need ${target - runs} in ${match.settings.totalOvers * 6 - legalBalls} balls (Target: ${target})`;
    }
  }

  return (
    <div className="flex flex-col space-y-4 pb-20">
      {targetingInfo && (
        <div className="bg-amber-100 border border-amber-200 py-3 rounded-2xl flex justify-center items-center px-6">
           <span className="text-[10px] font-black uppercase tracking-widest text-amber-800">{targetingInfo}</span>
        </div>
      )}

      {/* Test Match Day/Session Management */}
      {isTest && onUpdateDaySession && (
        <div className="flex gap-2">
          <select 
            value={match.currentDay} 
            onChange={(e) => onUpdateDaySession(parseInt(e.target.value), match.currentSession)}
            className="flex-1 bg-white border border-slate-200 p-3 rounded-2xl text-[10px] font-black uppercase tracking-widest outline-none"
          >
            {[1,2,3,4,5].map(d => <option key={d} value={d}>Day {d}</option>)}
          </select>
          <select 
            value={match.currentSession} 
            onChange={(e) => onUpdateDaySession(match.currentDay, e.target.value as SessionType)}
            className="flex-1 bg-white border border-slate-200 p-3 rounded-2xl text-[10px] font-black uppercase tracking-widest outline-none"
          >
            {Object.values(SessionType).map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      )}

      <div className="bg-slate-950 text-white p-6 rounded-[40px] shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-full -mr-16 -mt-16 blur-3xl"></div>
        <div className="relative z-10 space-y-6">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-500 mb-1">{currentInnings.battingTeam}</h2>
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-black italic tracking-tighter">{runs}-{wickets}</span>
                <span className="text-lg font-bold text-slate-500">({overs})</span>
              </div>
            </div>
            <div className="bg-white/10 px-4 py-2 rounded-2xl text-[8px] font-black tracking-widest uppercase text-green-400 border border-white/5">
              {isTest ? `Innings ${match.currentInningsIndex + 1}` : 'Live'}
            </div>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className={`flex justify-between items-center p-3 px-4 rounded-2xl border transition-all ${strikerId ? 'bg-green-500/10 border-green-500/30' : 'bg-white/5 border-white/5'}`}>
                <div className="flex flex-col max-w-[60%]">
                  <span className="text-xs font-black truncate">{strikerId} ★</span>
                  <span className="text-[8px] font-bold text-slate-500 uppercase">Striker</span>
                </div>
                <div className="text-right">
                  <div className="text-sm font-black text-green-400">{strikerStats.runs} <span className="text-[10px] text-slate-500">({strikerStats.balls})</span></div>
                </div>
              </div>
              <div className="flex justify-between items-center p-3 px-4 rounded-2xl border border-white/5 bg-white/5">
                <div className="flex flex-col max-w-[60%]">
                  <span className="text-xs font-bold text-slate-400 truncate">{nonStrikerId}</span>
                  <span className="text-[8px] font-bold text-slate-500 uppercase">Runner</span>
                </div>
                <div className="text-right">
                  <div className="text-sm font-black text-slate-400">{nonStrikerStats.runs}</div>
                </div>
              </div>
            </div>

            <div className="bg-white/5 p-4 rounded-3xl border border-white/5 flex justify-between items-center">
              <div>
                <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest block">Current Bowler</span>
                <span className="text-xs font-black text-white italic truncate block max-w-[120px]">{bowlerId}</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-black text-green-400">{bowlerStats.overs}-{bowlerStats.runsConceded}-{bowlerStats.wickets}</span>
                <div className="text-[8px] font-bold text-slate-500 uppercase">O - R - W</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100 flex items-center justify-between">
        <div className="flex gap-1.5 flex-wrap flex-1">
          {currentOverEvents.map((e, i) => (
            <div key={i} className={`w-7 h-7 rounded-lg flex items-center justify-center font-black text-[9px] shadow-sm shrink-0 ${e.extra ? 'bg-amber-100 text-amber-700' : e.wicket ? 'bg-red-600 text-white' : 'bg-slate-50 text-slate-600'}`}>
              {e.extra ? (e.extra.type === ExtraType.WIDE ? 'Wd' : e.extra.type === ExtraType.NO_BALL ? 'Nb' : e.extra.type === ExtraType.BYE ? 'By' : 'Lb') : (e.wicket ? 'W' : e.runs)}
            </div>
          ))}
          {currentOverEvents.length === 0 && <span className="text-slate-300 italic text-[10px] py-1">Ready...</span>}
        </div>
        <div className="text-right ml-4 shrink-0">
          <span className="text-[8px] font-black text-slate-400 uppercase block tracking-tighter">Partnership</span>
          <div className="text-sm font-black text-slate-800">{partnership.runs} <span className="text-[10px] text-slate-400">({partnership.balls})</span></div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {[0, 1, 2, 3].map(r => <button key={r} onClick={() => handleRun(r)} className={btnStyle}>{r}</button>)}
        {[4, 6].map(r => <button key={r} onClick={() => handleRun(r)} className={btnStyle}>{r}</button>)}
        <button onClick={() => handleExtra(ExtraType.WIDE)} className={`${extraBtn} bg-amber-50 border-amber-200 text-amber-800`}>WD</button>
        <button onClick={() => handleExtra(ExtraType.NO_BALL)} className={`${extraBtn} bg-sky-50 border-sky-200 text-sky-800`}>NB</button>
        <button onClick={() => setExtraPrompt(ExtraType.BYE)} className={`${extraBtn} bg-slate-50 border-slate-200 text-slate-700`}>BYE</button>
        <button onClick={() => setExtraPrompt(ExtraType.LEG_BYE)} className={`${extraBtn} bg-slate-50 border-slate-200 text-slate-700`}>L.BYE</button>
        <button onClick={() => setShowWicketModal(true)} className="col-span-2 h-16 bg-red-600 text-white rounded-3xl font-black text-lg active:scale-95 shadow-lg shadow-red-200 uppercase tracking-widest flex items-center justify-center">OUT</button>
      </div>

      <div className="grid grid-cols-3 gap-2 pt-2">
        <button onClick={onUndo} className="bg-slate-100 text-slate-600 py-4 rounded-3xl font-black uppercase text-[8px] tracking-widest active:scale-95">Undo</button>
        {isTest && (
          <button onClick={() => onFinishInnings(true)} className="bg-amber-500 text-white py-4 rounded-3xl font-black uppercase text-[8px] tracking-widest active:scale-95">Declare</button>
        )}
        <button onClick={() => onFinishInnings(false)} className={`py-4 rounded-3xl font-black uppercase text-[8px] tracking-widest active:scale-95 ${isTest ? 'bg-slate-900 text-white' : 'col-span-2 bg-slate-900 text-white'}`}>End Inning</button>
      </div>

      {showWicketModal && (
        <DismissalModal 
          striker={strikerId} nonStriker={nonStrikerId} 
          onCancel={() => setShowWicketModal(false)}
          onConfirm={(d) => { setShowWicketModal(false); onAddEvent({
            timestamp: Date.now(), over: Math.floor(legalBalls/6), ballInOver: legalBalls%6,
            batsmanId: strikerId, nonStrikerId: nonStrikerId, bowlerId, runs: 0, wicket: d
          }) }} 
        />
      )}

      {extraPrompt && (
        <RunsPromptModal 
          title={`${extraPrompt.replace('_', ' ')} Runs`}
          onSelect={(r) => { handleExtra(extraPrompt, r); setExtraPrompt(null); }}
          onCancel={() => setExtraPrompt(null)}
        />
      )}
    </div>
  );
};

export default ScoringInterface;
