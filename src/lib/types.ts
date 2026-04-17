export type BetChoice = "yes" | "no";

export type EventStatus = "open" | "resolved";

export type EventOutcome = BetChoice | null;

export interface BettingEvent {
  id: string;
  title: string;
  description: string;
  createdAt: number;
  createdBy: string;
  status: EventStatus;
  outcome: EventOutcome;
  resolvedAt: number | null;
  resolvedBy: string | null;
}

export interface Bet {
  eventId: string;
  userId: string;
  choice: BetChoice;
  createdAt: number;
  awardedPoints: number | null;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string | null;
  score: number;
  totalBets: number;
  createdAt: number;
}

export interface LeaderboardEntry {
  uid: string;
  displayName: string;
  photoURL: string | null;
  score: number;
  totalBets: number;
  rank: number;
}
