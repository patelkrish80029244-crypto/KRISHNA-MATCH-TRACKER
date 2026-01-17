
export enum WideRule {
  RUN = 'RUN',
  NO_RUN = 'NO_RUN'
}

export enum NoBallRule {
  RUN = 'RUN',
  NO_RUN = 'NO_RUN'
}

export enum ExtraType {
  WIDE = 'WIDE',
  NO_BALL = 'NO_BALL',
  BYE = 'BYE',
  LEG_BYE = 'LEG_BYE'
}

export enum WicketType {
  BOWLED = 'BOWLED',
  CAUGHT = 'CAUGHT',
  LBW = 'LBW',
  RUN_OUT = 'RUN_OUT',
  STUMPED = 'STUMPED',
  HIT_WICKET = 'HIT_WICKET',
  RETIRED_HURT = 'RETIRED_HURT',
  OBSTRUCTING_FIELD = 'OBSTRUCTING_FIELD',
  OTHER = 'OTHER'
}

export enum MatchType {
  LIMITED_OVERS = 'LIMITED_OVERS',
  TEST_MATCH = 'TEST_MATCH'
}

export enum SessionType {
  MORNING = 'MORNING',
  AFTERNOON = 'AFTERNOON',
  EVENING = 'EVENING'
}

export interface BallEvent {
  timestamp: number;
  over: number;
  ballInOver: number;
  batsmanId: string;
  nonStrikerId: string;
  bowlerId: string;
  runs: number;
  extra?: {
    type: ExtraType;
    runs: number;
  };
  wicket?: {
    type: WicketType;
    playerOutId: string;
    fielderId?: string;
    isCrossed?: boolean;
    effectedById?: string;
  };
  isFreeHit?: boolean;
}

export interface MatchSettings {
  teamAName: string;
  teamBName: string;
  matchType: MatchType;
  totalOvers: number; // For limited overs or overs per day
  playersPerTeam: number;
  tossWinner: 'A' | 'B';
  tossDecision: 'BAT' | 'BOWL';
  wideRule: WideRule;
  noBallRule: NoBallRule;
  numDays?: number;
}

export interface InningsState {
  battingTeam: string;
  bowlingTeam: string;
  events: BallEvent[];
  isCompleted: boolean;
  isDeclared?: boolean;
  batter1: string;
  batter2: string;
  strikerId: string;
  currentBowlerId: string;
}

export interface MatchState {
  settings: MatchSettings;
  innings: InningsState[];
  currentInningsIndex: number;
  status: 'HOME' | 'SETUP' | 'TOSS_RESULT' | 'PLAYER_INIT' | 'LIVE' | 'FINISHED';
  currentDay: number;
  currentSession: SessionType;
}

export interface PlayerStats {
  id: string;
  name: string;
  batting: {
    runs: number;
    balls: number;
    fours: number;
    sixes: number;
    isOut: boolean;
    wicketType?: WicketType;
  };
  bowling: {
    overs: number;
    legalBalls: number;
    runsConceded: number;
    wickets: number;
    wides: number;
    noBalls: number;
  };
}
