
import React, { useState, useEffect } from 'react';
import { MatchState, MatchSettings, BallEvent, WicketType, ExtraType, MatchType, SessionType } from './types';
import MatchSetup from './components/MatchSetup';
import ScoringInterface from './components/ScoringInterface';
import Scorecard from './components/Scorecard';
import Analytics from './components/Analytics';
import PlayerPromptModal from './components/PlayerPromptModal';
import MatchSummary from './components/MatchSummary';
import WinnerPopup from './components/WinnerPopup';
import { calculateInningsTotal } from './logic/engine';

const App: React.FC = () => {
  const [match, setMatch] = useState<MatchState>({
    status: 'HOME', 
    settings: {} as MatchSettings, 
    innings: [], 
    currentInningsIndex: 0,
    currentDay: 1,
    currentSession: SessionType.MORNING
  });
  const [activeTab, setActiveTab] = useState<'SCORING' | 'SCORECARD' | 'ANALYTICS'>('SCORING');
  const [pendingPrompt, setPendingPrompt] = useState<'BATTER' | 'BOWLER' | null>(null);
  const [playerRegistry, setPlayerRegistry] = useState<string[]>([]);
  const [showInningsTransition, setShowInningsTransition] = useState(false);
  const [showWinnerPopup, setShowWinnerPopup] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('krishna_player_registry');
    if (saved) setPlayerRegistry(JSON.parse(saved));
  }, []);

  const saveToRegistry = (names: string[]) => {
    const updated = Array.from(new Set([...playerRegistry, ...names.filter(n => n.trim())]));
    setPlayerRegistry(updated);
    localStorage.setItem('krishna_player_registry', JSON.stringify(updated));
  };

  const startMatch = (settings: MatchSettings) => {
    setMatch({ ...match, status: 'TOSS_RESULT', settings });
    saveToRegistry([settings.teamAName, settings.teamBName]);
  };

  const resetToHome = () => {
    setMatch({
      status: 'HOME', settings: {} as MatchSettings, innings: [], currentInningsIndex: 0,
      currentDay: 1, currentSession: SessionType.MORNING
    });
    setActiveTab('SCORING');
    setShowWinnerPopup(false);
  };

  const initPlayers = (b1: string, b2: string, bowler: string) => {
    saveToRegistry([b1, b2, bowler]);
    setMatch(prev => {
      const isFirstInnings = prev.innings.length === 0;
      
      if (isFirstInnings) {
        const firstBatTeam = prev.settings.tossWinner === 'A' 
          ? (prev.settings.tossDecision === 'BAT' ? prev.settings.teamAName : prev.settings.teamBName)
          : (prev.settings.tossDecision === 'BAT' ? prev.settings.teamBName : prev.settings.teamAName);
        const firstBowlTeam = firstBatTeam === prev.settings.teamAName ? prev.settings.teamBName : prev.settings.teamAName;

        return {
          ...prev, status: 'LIVE', currentInningsIndex: 0,
          innings: [{
            battingTeam: firstBatTeam, bowlingTeam: firstBowlTeam,
            events: [], isCompleted: false, batter1: b1, batter2: b2, strikerId: b1, currentBowlerId: bowler
          }]
        };
      } else {
        const nextIndex = prev.currentInningsIndex;
        const newInnings = [...prev.innings];
        const prevInn = prev.innings[nextIndex - 1];
        
        newInnings[nextIndex] = {
           battingTeam: prevInn.bowlingTeam, bowlingTeam: prevInn.battingTeam,
           events: [], isCompleted: false, batter1: b1, batter2: b2, strikerId: b1, currentBowlerId: bowler
        };
        return { ...prev, status: 'LIVE', innings: newInnings, currentInningsIndex: nextIndex };
      }
    });
  };

  const addEvent = (event: BallEvent) => {
    setMatch(prev => {
      const current = prev.innings[prev.currentInningsIndex];
      let newStrikerId = current.strikerId;
      const nonStrikerId = current.strikerId === current.batter1 ? current.batter2 : current.batter1;

      let runsForRotation = event.runs;
      if (event.extra) runsForRotation += event.extra.runs;
      if (runsForRotation % 2 !== 0) newStrikerId = nonStrikerId;

      if (event.wicket) {
        if (event.wicket.type !== WicketType.RUN_OUT) {
          newStrikerId = "NEW_BATTER_TOKEN";
        }
      }

      const isLegal = !event.extra || (event.extra.type !== ExtraType.WIDE && event.extra.type !== ExtraType.NO_BALL);
      const legalBallsSoFar = current.events.filter(e => !e.extra || (e.extra.type !== ExtraType.WIDE && e.extra.type !== ExtraType.NO_BALL)).length;
      const isOverEnd = isLegal && (legalBallsSoFar + 1) % 6 === 0;

      if (isOverEnd && newStrikerId !== "NEW_BATTER_TOKEN") {
        newStrikerId = newStrikerId === current.batter1 ? current.batter2 : current.batter1;
      }

      const newInnings = [...prev.innings];
      newInnings[prev.currentInningsIndex] = { ...current, events: [...current.events, event], strikerId: newStrikerId };
      return { ...prev, innings: newInnings };
    });

    checkInningsCompletion(event);
  };

  const checkInningsCompletion = (lastEvent: BallEvent) => {
    setMatch(prev => {
      const current = prev.innings[prev.currentInningsIndex];
      const stats = calculateInningsTotal(current.events, prev.settings);
      const isTest = prev.settings.matchType === MatchType.TEST_MATCH;
      
      const isAllOut = stats.wickets >= prev.settings.playersPerTeam - 1;
      const isOversFinished = !isTest && stats.legalBalls >= prev.settings.totalOvers * 6;
      
      let isFinalResult = false;
      if (isTest) {
        if (prev.currentInningsIndex === 3) {
          const inn1A = calculateInningsTotal(prev.innings[0].events, prev.settings).runs;
          const inn1B = calculateInningsTotal(prev.innings[1].events, prev.settings).runs;
          const inn2A = calculateInningsTotal(prev.innings[2].events, prev.settings).runs;
          const target = (inn1A + inn2A) - inn1B + 1;
          if (stats.runs >= target || isAllOut) isFinalResult = true;
        }
      } else {
        if (prev.currentInningsIndex === 1) {
          const inn1 = calculateInningsTotal(prev.innings[0].events, prev.settings);
          if (stats.runs > inn1.runs || isAllOut || isOversFinished) isFinalResult = true;
        }
      }

      if (isAllOut || isOversFinished || isFinalResult) {
        handleInningsEnd(false); 
      } else {
        if (lastEvent.wicket) setPendingPrompt('BATTER');
        else {
          const isLegal = !lastEvent.extra || (lastEvent.extra.type !== ExtraType.WIDE && lastEvent.extra.type !== ExtraType.NO_BALL);
          if (isLegal && stats.legalBalls % 6 === 0) setPendingPrompt('BOWLER');
        }
      }
      return prev;
    });
  };

  const handleInningsEnd = (declared: boolean = false) => {
    setMatch(prev => {
      const currentIdx = prev.currentInningsIndex;
      const isTest = prev.settings.matchType === MatchType.TEST_MATCH;
      const isMatchOver = isTest ? currentIdx === 3 : currentIdx === 1;

      if (isMatchOver) {
        setShowWinnerPopup(true);
        return { ...prev, status: 'FINISHED' };
      } else {
        setShowInningsTransition(true);
        const updatedInnings = [...prev.innings];
        updatedInnings[currentIdx] = { ...updatedInnings[currentIdx], isCompleted: true, isDeclared: declared };
        return { ...prev, innings: updatedInnings };
      }
    });
  };

  const handleNewPlayer = (name: string) => {
    saveToRegistry([name]);
    setMatch(prev => {
      const current = prev.innings[prev.currentInningsIndex];
      const newInnings = [...prev.innings];
      const lastEvent = current.events[current.events.length - 1];
      
      if (pendingPrompt === 'BATTER') {
        const outId = lastEvent.wicket?.playerOutId;
        const b1 = current.batter1 === outId ? name : current.batter1;
        const b2 = current.batter2 === outId ? name : current.batter2;
        const sId = (current.strikerId === "NEW_BATTER_TOKEN" || current.strikerId === outId) ? name : current.strikerId;
        newInnings[prev.currentInningsIndex] = { ...current, batter1: b1, batter2: b2, strikerId: sId };
      } else {
        newInnings[prev.currentInningsIndex] = { ...current, currentBowlerId: name };
      }
      return { ...prev, innings: newInnings };
    });
    setPendingPrompt(null);
  };

  if (match.status === 'HOME') return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center safe-area-inset">
      <div className="absolute inset-0 bg-green-500/10 blur-[120px] rounded-full"></div>
      <div className="relative z-10 space-y-12 w-full max-w-[320px]">
        <div className="text-8xl mb-2 drop-shadow-2xl animate-pulse">🏏</div>
        <div className="space-y-2">
          <h1 className="text-4xl font-black text-white italic tracking-tighter uppercase leading-none">
            KRISHNA<br/><span className="text-green-500">MATCHTRACKER</span>
          </h1>
          <p className="text-slate-500 font-bold uppercase tracking-[0.2em] text-[10px]">The Professional Cricket Engine</p>
        </div>
        <div className="pt-12 space-y-4">
          <button 
            onClick={() => setMatch({...match, status: 'SETUP'})}
            className="w-full bg-green-600 text-white py-6 rounded-[32px] font-black uppercase tracking-widest shadow-2xl shadow-green-900/40 active:scale-95 transition-all touch-manipulation"
          >
            Start New Match
          </button>
          <div className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">Test & Limited Overs Support</div>
        </div>
      </div>
    </div>
  );

  if (match.status === 'SETUP') return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center safe-area-inset pb-20">
      <div className="w-full bg-white px-6 py-8 border-b border-slate-200">
        <h1 className="text-2xl font-black text-slate-900 italic tracking-tighter uppercase text-center">
          KRISHNA<span className="text-green-600">MATCHTRACKER</span>
        </h1>
      </div>
      <div className="w-full px-4 mt-4">
        <MatchSetup onStart={startMatch} />
      </div>
    </div>
  );

  if (match.status === 'TOSS_RESULT') return (
    <div className="min-h-screen bg-green-700 flex flex-col items-center justify-center p-8 text-center text-white safe-area-inset">
      <div className="bg-white/10 w-24 h-24 rounded-full flex items-center justify-center mb-10 animate-bounce text-5xl">🏏</div>
      <div className="space-y-4 mb-12">
        <h2 className="text-3xl font-black uppercase tracking-tight">Toss Won By<br/>{match.settings.tossWinner === 'A' ? match.settings.teamAName : match.settings.teamBName}</h2>
        <p className="text-xl font-medium opacity-80 italic">Opted to {match.settings.tossDecision === 'BAT' ? 'Bat First' : 'Bowl First'}</p>
      </div>
      <button 
        onClick={() => setMatch({...match, status: 'PLAYER_INIT'})} 
        className="w-full max-w-[280px] bg-white text-green-700 py-6 rounded-[32px] font-black uppercase tracking-widest shadow-2xl active:scale-95 transition touch-manipulation"
      >
        Select Players
      </button>
    </div>
  );

  if (match.status === 'PLAYER_INIT') return (
    <div className="min-h-screen bg-slate-100 flex flex-col items-center p-4 safe-area-inset">
      <div className="max-w-md w-full bg-white rounded-[40px] shadow-2xl p-8 mt-10">
        <h2 className="text-2xl font-black text-slate-900 mb-8 italic uppercase text-center">
          Innings {match.currentInningsIndex + 1} Openers
        </h2>
        <form onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); initPlayers(fd.get('b1') as string, fd.get('b2') as string, fd.get('bw') as string); }} className="space-y-6">
          <div className="space-y-4">
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase ml-2 mb-1 block tracking-widest">Batter 1 (Striker)</label>
              <input list="players" name="b1" required placeholder="Enter name" className="w-full bg-slate-50 border border-slate-100 p-5 rounded-3xl font-bold text-slate-800 outline-none" />
            </div>
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase ml-2 mb-1 block tracking-widest">Batter 2</label>
              <input list="players" name="b2" required placeholder="Enter name" className="w-full bg-slate-50 border border-slate-100 p-5 rounded-3xl font-bold text-slate-800 outline-none" />
            </div>
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase ml-2 mb-1 block tracking-widest">Opening Bowler</label>
              <input list="players" name="bw" required placeholder="Enter name" className="w-full bg-slate-50 border border-slate-100 p-5 rounded-3xl font-bold text-slate-800 outline-none" />
            </div>
          </div>
          <button type="submit" className="w-full bg-green-600 text-white py-6 rounded-[32px] font-black uppercase tracking-widest shadow-xl active:scale-95 transition touch-manipulation">
            Start Inning
          </button>
        </form>
      </div>
      <datalist id="players">{playerRegistry.map(p => <option key={p} value={p}/>)}</datalist>
    </div>
  );

  if (showInningsTransition) {
    const innIdx = match.currentInningsIndex;
    const stats = calculateInningsTotal(match.innings[innIdx].events, match.settings);
    const isTest = match.settings.matchType === MatchType.TEST_MATCH;

    let transitionMessage = "";
    if (isTest && innIdx === 1) {
      const inn1Runs = calculateInningsTotal(match.innings[0].events, match.settings).runs;
      const diff = inn1Runs - stats.runs;
      transitionMessage = diff > 0 ? `${match.innings[1].battingTeam} trails by ${diff} runs` : `${match.innings[1].battingTeam} leads by ${Math.abs(diff)} runs`;
    } else if (isTest && innIdx === 2) {
       const totalA = calculateInningsTotal(match.innings[0].events, match.settings).runs + stats.runs;
       const totalB = calculateInningsTotal(match.innings[1].events, match.settings).runs;
       transitionMessage = `Target for ${match.innings[1].battingTeam}: ${totalA - totalB + 1} runs`;
    }

    return (
      <div className="fixed inset-0 bg-slate-950 flex items-center justify-center p-6 z-[300] safe-area-inset">
        <div className="max-w-sm w-full text-center space-y-8 animate-in fade-in zoom-in">
          <div className="text-green-500 font-black text-xs uppercase tracking-[0.4em]">Innings {innIdx + 1} Completed</div>
          <h2 className="text-7xl font-black text-white italic tracking-tighter">{stats.runs}/{stats.wickets}</h2>
          {transitionMessage && (
            <div className="bg-white/10 p-6 rounded-[32px] text-white space-y-1 border border-white/5">
              <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Match Status</p>
              <p className="text-xl font-black">{transitionMessage}</p>
            </div>
          )}
          <button onClick={() => { setShowInningsTransition(false); setMatch(prev => ({...prev, status: 'PLAYER_INIT', currentInningsIndex: prev.currentInningsIndex + 1})); }} className="w-full bg-green-600 text-white py-6 rounded-[32px] font-black uppercase tracking-widest shadow-2xl active:scale-95 transition touch-manipulation">
            Continue Match
          </button>
        </div>
      </div>
    );
  }

  if (match.status === 'FINISHED') {
    return (
      <>
        {showWinnerPopup && <WinnerPopup match={match} onClose={() => setShowWinnerPopup(false)} />}
        <MatchSummary match={match} onReset={resetToHome} />
      </>
    );
  }

  const updateDaySession = (day: number, session: SessionType) => {
    setMatch(prev => ({ ...prev, currentDay: day, currentSession: session }));
  };

  return (
    <div className="h-screen bg-slate-50 flex flex-col safe-area-inset overflow-hidden">
      <header className="bg-white border-b border-slate-100 px-6 py-5 flex justify-between items-center z-50 shrink-0">
        <div className="flex flex-col">
          <h2 className="font-black text-slate-900 text-xs tracking-tight uppercase">
            {match.innings[match.currentInningsIndex]?.battingTeam} <span className="text-slate-300 mx-1">vs</span> {match.innings[match.currentInningsIndex]?.bowlingTeam}
          </h2>
          <span className="text-[8px] font-black text-green-600 uppercase tracking-widest">
            {match.settings.matchType === MatchType.TEST_MATCH ? `Day ${match.currentDay} • ${match.currentSession}` : 'Live Scoring'}
          </span>
        </div>
        <div className="bg-slate-950 text-white text-[9px] font-black px-4 py-2 rounded-full uppercase tracking-[0.1em]">
          Inn {match.currentInningsIndex + 1}
        </div>
      </header>
      
      <main className="flex-1 overflow-y-auto overflow-x-hidden p-4">
        <div className="max-w-md mx-auto w-full h-full">
          {activeTab === 'SCORING' && (
            <ScoringInterface 
              match={match} 
              onAddEvent={addEvent} 
              onUndo={() => setMatch(prev => ({...prev, innings: prev.innings.map((inn, i) => i === prev.currentInningsIndex ? {...inn, events: inn.events.slice(0, -1)} : inn)}))} 
              onFinishInnings={handleInningsEnd}
              onUpdateDaySession={updateDaySession}
            />
          )}
          {activeTab === 'SCORECARD' && <Scorecard match={match} />}
          {activeTab === 'ANALYTICS' && <div className="space-y-6"><Analytics events={match.innings[match.currentInningsIndex].events} settings={match.settings} /></div>}
        </div>
      </main>

      {pendingPrompt && <PlayerPromptModal title={pendingPrompt === 'BATTER' ? "Next Batter" : "Change Bowler"} placeholder="Name" onConfirm={handleNewPlayer} registry={playerRegistry} />}

      <nav className="bg-white/95 backdrop-blur-xl border-t border-slate-100 flex h-24 shrink-0 shadow-[0_-8px_30px_rgb(0,0,0,0.04)] z-50 rounded-t-[40px] px-6">
        {[
          { id: 'SCORING', label: 'Score', icon: 'M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14z' },
          { id: 'SCORECARD', label: 'Board', icon: 'M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6z' },
          { id: 'ANALYTICS', label: 'Stats', icon: 'M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6z' }
        ].map(tab => (
          <button 
            key={tab.id} 
            onClick={() => setActiveTab(tab.id as any)} 
            className={`flex-1 flex flex-col items-center justify-center transition-all touch-manipulation ${activeTab === tab.id ? 'text-green-600' : 'text-slate-400'}`}
          >
            <svg className={`w-6 h-6 mb-1.5 transition-transform ${activeTab === tab.id ? 'scale-125' : ''}`} fill="currentColor" viewBox="0 0 24 24"><path d={tab.icon}/></svg>
            <span className="text-[8px] font-black uppercase tracking-[0.2em]">{tab.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default App;
