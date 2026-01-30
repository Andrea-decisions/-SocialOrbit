
export enum Frequency {
  ALWAYS = 'Always',
  OFTEN = 'Often',
  SOMETIMES = 'Sometimes',
  OCCASIONALLY = 'Occasionally',
  RARELY = 'Rarely'
}

export interface Visit {
  id: string;
  startDate: string; // ISO Date String
  endDate: string;   // ISO Date String
}

export interface Person {
  id: string;
  nickname: string;
  isFriend: boolean;
  visits: Visit[];
}

export interface WeeklyData {
  weekNumber: number;
  weekLabel: string;
  // Totals
  always: number;
  often: number;
  sometimes: number;
  occasionally: number;
  rarely: number;
  // Friend specific
  alwaysFriends: number;
  oftenFriends: number;
  sometimesFriends: number;
  occasionallyFriends: number;
  rarelyFriends: number;
  // Others specific
  alwaysOthers: number;
  oftenOthers: number;
  sometimesOthers: number;
  occasionallyOthers: number;
  rarelyOthers: number;
  
  total: number;
  visitors: Array<{
    personId: string;
    nickname: string;
    isFriend: boolean;
    frequency: Frequency;
    visit: Visit;
  }>;
}

export interface PredictionInsight {
  bestWeek: number;
  insight: string;
  vibeSummary: string;
}
