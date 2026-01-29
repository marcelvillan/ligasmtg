
export interface UserProfile {
  uid: string;
  username: string;
  email: string;
  role: 'player' | 'admin';
  joinedLeagues: number[]; // Array de números para IDs autoincrementales
}