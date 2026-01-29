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
    time: string | null;
    dayOfWeek: number | null; // Cambiado a null para evitar bloqueos
    startDate?: string;       // Formato ISO "YYYY-MM-DD"
    endDate?: string;         // Formato ISO "YYYY-MM-DD"
    excludedDates?: string[]; // Array de fechas festivas
    additionalDates?: string[]; // Array de cambios de día o recuperaciones
  };
  rounds: LeagueRound[];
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