// league-model.ts

export interface League {
  id: number;
  name: string;
  format: string;
  city: string;
  store: string;
  location: string;      // Add this
  is_active: boolean;    // Add this (snake_case)
  image_url?: string;
  player_count?:number;
}

export interface LeagueDetail extends League {
  location: string;
  responsible?: string;
  entry_fee?: number | string;
  schedule?: {
    time: string;
    dayOfWeek: number;
  };
  rounds: LeagueRound[]; // Renombrado a LeagueRound para coincidir con el Componente
}

export interface LeagueRound {
  roundNumber: number;
  date: string;
  results: RoundResult[];
}

export interface RoundResult {
  playerName: string;
  deck: string;
  points: number; 
}