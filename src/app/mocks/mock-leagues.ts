import { League, LeagueDetail } from '../models/league-model';

// 1. Data for the Splash Screen (Grid)
// export const MOCK_LEAGUES_LIST: League[] = [
//   { 
//     id: 1, 
//     name: 'Sultai Stompy Invitational', 
//     city: 'Lleida', 
//     store: 'Lleida Game Center', 
//     format: 'Modern',
//     player_count: 4,
//     is_active: true
//   },
//   { 
//     id: 2, 
//     name: 'Commander Chaos Night', 
//     city: 'Barcelona', 
//     store: 'The Mana Vault', 
//     format: 'EDH',
//     player_count: 3,
//     is_active: true
//   }
// ];

// // 2. Data for the Detail Page
export const MOCK_LEAGUES_DETAILS: LeagueDetail[] = [
  {
    id: 1,
    name: 'Sultai Stompy Invitational',
    format: 'Modern',
    city: 'Lleida',
    store: 'Lleida Game Center',
    location: 'Carrer de la Vall, 12',
    responsible: '', 
    entry_fee: 5, 
    is_active: true,
    schedule: {
      dayOfWeek: 4, 
      time: '18:30'
    },
    rounds: [
      {
        roundNumber: 1,
        date: '2026-01-08',
        results: [
          { playerName: 'Aleix', deck: 'Sultai Midrange', points: 3 },
          { playerName: 'Joan', deck: 'Mono Red Burn', points: 3 },
          { playerName: 'Marta', deck: 'Azorius Control', points: 0 },
          { playerName: 'Carles', deck: 'Goblins', points: 0 }
        ]
      },
      {
        roundNumber: 2,
        date: '2026-01-15',
        results: [
          { playerName: 'Aleix', deck: 'Sultai Midrange', points: 3 },
          { playerName: 'Marta', deck: 'Azorius Control', points: 3 },
          { playerName: 'Joan', deck: 'Mono Red Burn', points: 0 },
          { playerName: 'Carles', deck: 'Goblins', points: 0 }
        ]
      }
    ]
  },
  {
    id: 2,
    name: 'Commander Chaos Night',
    format: 'EDH',
    city: 'Barcelona',
    store: 'The Mana Vault',
    location: 'Carrer de Sepúlveda, 45',
    responsible: 'Sofia Dragonlord',
    entry_fee: 0, 
    is_active: true,
    schedule: {
      dayOfWeek: 4,
      time: '18:30'
    },
    rounds: [
      {
        roundNumber: 1,
        date: '2026-01-22',
        results: [
          { playerName: 'Sofia', deck: 'Atraxa', points: 40 },
          { playerName: 'Marc', deck: 'The Ur-Dragon', points: 30 },
          { playerName: 'Elena', deck: 'Lathril', points: 10 }
        ]
      }
    ]
  }
];