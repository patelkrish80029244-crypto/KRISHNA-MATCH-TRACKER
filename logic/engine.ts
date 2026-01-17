
import { BallEvent, ExtraType, MatchSettings, WideRule, NoBallRule, PlayerStats, InningsState, WicketType, MatchType } from '../types';

export interface EnhancedPlayerStats extends PlayerStats {
  batting: PlayerStats['batting'] & {
    dismissalText?: string;
  };
}

export const calculateInningsTotal = (events: BallEvent[], settings: MatchSettings) => {
  let totalRuns = 0;
  let totalWickets = 0;
  let legalBalls = 0;
  let extras = { wides: 0, noBalls: 0, byes: 0, legByes: 0, wideRuns: 0, noBallRuns: 0 };

  events.forEach(event => {
    totalRuns += event.runs;
    if (event.extra) {
      totalRuns += event.extra.runs;
      if (event.extra.type === ExtraType.WIDE) {
        extras.wides++;
        if (settings.wideRule === WideRule.RUN) { totalRuns += 1; extras.wideRuns += 1; }
      } else if (event.extra.type === ExtraType.NO_BALL) {
        extras.noBalls++;
        if (settings.noBallRule === NoBallRule.RUN) { totalRuns += 1; extras.noBallRuns += 1; }
      } else if (event.extra.type === ExtraType.BYE) {
        extras.byes += event.extra.runs;
      } else if (event.extra.type === ExtraType.LEG_BYE) {
        extras.legByes += event.extra.runs;
      }
    }
    const isLegal = !event.extra || (event.extra.type !== ExtraType.WIDE && event.extra.type !== ExtraType.NO_BALL);
    if (isLegal) legalBalls++;
    if (event.wicket && event.wicket.type !== WicketType.RETIRED_HURT) totalWickets++;
  });

  const overs = Math.floor(legalBalls / 6);
  const remainderBalls = legalBalls % 6;
  return { runs: totalRuns, wickets: totalWickets, overs: `${overs}.${remainderBalls}`, legalBalls, extras };
};

export const getPlayerStats = (innings: InningsState, settings: MatchSettings): EnhancedPlayerStats[] => {
  const statsMap: { [id: string]: EnhancedPlayerStats } = {};
  
  const ensurePlayer = (id: string) => {
    if (!statsMap[id]) {
      statsMap[id] = {
        id, name: id,
        batting: { runs: 0, balls: 0, fours: 0, sixes: 0, isOut: false },
        bowling: { overs: 0, legalBalls: 0, runsConceded: 0, wickets: 0, wides: 0, noBalls: 0 }
      };
    }
  };

  innings.events.forEach(event => {
    ensurePlayer(event.batsmanId);
    ensurePlayer(event.nonStrikerId);
    ensurePlayer(event.bowlerId);

    const batsman = statsMap[event.batsmanId];
    const bowler = statsMap[event.bowlerId];

    if (batsman) {
      if (!event.extra || event.extra.type !== ExtraType.WIDE) batsman.batting.balls++;
      batsman.batting.runs += event.runs;
      if (event.runs === 4) batsman.batting.fours++;
      if (event.runs === 6) batsman.batting.sixes++;
    }

    if (bowler) {
      const isLegal = !event.extra || (event.extra.type !== ExtraType.WIDE && event.extra.type !== ExtraType.NO_BALL);
      if (isLegal) bowler.bowling.legalBalls++;
      let runsConceded = event.runs;
      if (event.extra) {
        if (event.extra.type === ExtraType.WIDE) {
          bowler.bowling.wides++;
          runsConceded += (settings.wideRule === WideRule.RUN ? 1 : 0) + event.extra.runs;
        } else if (event.extra.type === ExtraType.NO_BALL) {
          bowler.bowling.noBalls++;
          runsConceded += (settings.noBallRule === NoBallRule.RUN ? 1 : 0) + event.extra.runs;
        }
      }
      bowler.bowling.runsConceded += runsConceded;
      if (event.wicket && (event.wicket.type !== WicketType.RUN_OUT && event.wicket.type !== WicketType.RETIRED_HURT)) {
        bowler.bowling.wickets++;
      }
    }

    if (event.wicket) {
      const outPlayerId = event.wicket.playerOutId;
      ensurePlayer(outPlayerId);
      const outPlayer = statsMap[outPlayerId];
      outPlayer.batting.isOut = true;
      outPlayer.batting.wicketType = event.wicket.type;

      let text = "";
      const f = event.wicket.fielderId;
      const b = event.bowlerId;

      switch (event.wicket.type) {
        case WicketType.BOWLED: text = `b ${b}`; break;
        case WicketType.CAUGHT: text = f ? `c ${f} b ${b}` : `c & b ${b}`; break;
        case WicketType.LBW: text = `lbw b ${b}`; break;
        case WicketType.STUMPED: text = `st ${f || 'Keeper'} b ${b}`; break;
        case WicketType.RUN_OUT: text = `run out (${f || 'Fielder'})`; break;
        case WicketType.HIT_WICKET: text = `hit wicket b ${b}`; break;
        case WicketType.RETIRED_HURT: text = `retired hurt`; break;
        case WicketType.OBSTRUCTING_FIELD: text = `obstructing field`; break;
        default: text = `out`; break;
      }
      outPlayer.batting.dismissalText = text;
    }
  });

  return Object.values(statsMap).map(s => {
    const overs = Math.floor(s.bowling.legalBalls / 6);
    const balls = s.bowling.legalBalls % 6;
    return { ...s, bowling: { ...s.bowling, overs: parseFloat(`${overs}.${balls}`) } };
  });
};

export const getCurrentPartnership = (events: BallEvent[], settings: MatchSettings) => {
  let pRuns = 0; let pBalls = 0;
  for (let i = events.length - 1; i >= 0; i--) {
    const e = events[i];
    if (e.wicket && e.wicket.type !== WicketType.RETIRED_HURT) break;
    pRuns += e.runs;
    if (e.extra) {
      pRuns += e.extra.runs;
      if (e.extra.type === ExtraType.WIDE && settings.wideRule === WideRule.RUN) pRuns += 1;
      if (e.extra.type === ExtraType.NO_BALL && settings.noBallRule === NoBallRule.RUN) pRuns += 1;
    }
    const isLegal = !e.extra || (e.extra.type !== ExtraType.WIDE && e.extra.type !== ExtraType.NO_BALL);
    if (isLegal) pBalls++;
  }
  return { runs: pRuns, balls: pBalls };
};
