export { parsePlayer } from "./player.js"
export { parseScores } from "./scores.js"
export type {
  Player,
  PlayerBase,
  PlayerWithGrade,
  PlayerWithRanks,
  Chart,
  ChartWithScore,
  ChartEntry,
  ParseScoresOptions,
} from "./types.js"

// Keep the original names available to existing consumers.
export type {
  PlayerWithGrade as PlayerParseResultLegacy,
  PlayerWithRanks as PlayerParseResultNew,
  PlayerBase as PlayerParseResultBase,
  Player as PlayerParseResult,
  Chart as ScoresParseEntryWithoutScore,
  ChartWithScore as ScoresParseEntryWithScore,
  ChartEntry as ScoresParseEntry,
} from "./types.js"
