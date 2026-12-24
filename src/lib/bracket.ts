import { shuffle } from './wheel'

export const MAX_PLAYERS = 64

/** First-round slots in pairs. null is a bye, and no match ever gets two. */
export function makeSlots(names: string[]): (string | null)[] {
  if (names.length < 2) return []
  const players = shuffle(names).slice(0, MAX_PLAYERS)
  const matches = 2 ** Math.ceil(Math.log2(players.length)) / 2
  const byes = matches * 2 - players.length
  return Array.from({ length: matches }, (_, i) =>
    i < byes ? [players.shift()!, null] : [players.shift()!, players.shift()!]).flat()
}

export interface Match {
  /** undefined means the earlier match hasn't been decided yet. */
  players: (string | null | undefined)[]
  winner: string | undefined
}

/** Works out every round. A pick counts only while that name is still in the match. */
export function playBracket(slots: (string | null)[], picks: Record<string, string>): Match[][] {
  const rounds: Match[][] = []
  let entering: (string | null | undefined)[] = slots
  while (entering.length > 1) {
    const round: Match[] = []
    for (let i = 0; i < entering.length; i += 2) {
      const players = [entering[i], entering[i + 1]]
      const pick = picks[`${rounds.length}-${i / 2}`]
      const winner = players[1] === null ? players[0] ?? undefined : players.includes(pick) ? pick : undefined
      round.push({ players, winner })
    }
    rounds.push(round)
    entering = round.map((match) => match.winner)
  }
  return rounds
}
