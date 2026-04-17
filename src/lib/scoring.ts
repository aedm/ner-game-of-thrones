import type { Bet, BetChoice, LeaderboardEntry, UserProfile } from "./types";

export const POINTS_PER_CORRECT_BET = 1;

export function pointsForBet(choice: BetChoice, outcome: BetChoice): number {
  return choice === outcome ? POINTS_PER_CORRECT_BET : 0;
}

export function countBetSplit(bets: Bet[]): { yes: number; no: number } {
  let yes = 0;
  let no = 0;
  for (const bet of bets) {
    if (bet.choice === "yes") yes += 1;
    else if (bet.choice === "no") no += 1;
  }
  return { yes, no };
}

export function validateEventInput(input: {
  title: string;
  description: string;
}): { ok: true } | { ok: false; error: string } {
  const title = input.title.trim();
  const description = input.description.trim();
  if (title.length === 0) {
    return { ok: false, error: "A cím nem lehet üres." };
  }
  if (title.length > 140) {
    return { ok: false, error: "A cím legfeljebb 140 karakter lehet." };
  }
  if (description.length > 1000) {
    return { ok: false, error: "A leírás legfeljebb 1000 karakter lehet." };
  }
  return { ok: true };
}

export function buildLeaderboard(users: UserProfile[]): LeaderboardEntry[] {
  const sorted = [...users].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.totalBets !== a.totalBets) return b.totalBets - a.totalBets;
    return a.displayName.localeCompare(b.displayName, "hu");
  });

  const entries: LeaderboardEntry[] = [];
  let lastScore = Number.NaN;
  let lastTotalBets = Number.NaN;
  let lastRank = 0;
  sorted.forEach((user, index) => {
    const tied =
      user.score === lastScore && user.totalBets === lastTotalBets;
    const rank = tied ? lastRank : index + 1;
    lastScore = user.score;
    lastTotalBets = user.totalBets;
    lastRank = rank;
    entries.push({
      uid: user.uid,
      displayName: user.displayName,
      photoURL: user.photoURL,
      score: user.score,
      totalBets: user.totalBets,
      rank,
    });
  });
  return entries;
}
