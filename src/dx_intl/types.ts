export interface PlayerBase {
  card_name: string
  rating: number
  /** True until the player updates their rating by playing the new version. */
  rating_legacy: boolean
  title: string
  trophy: "normal" | "bronze" | "silver" | "gold" | "rainbow"
  icon: string
}

export interface PlayerWithGrade extends PlayerBase {
  grade: number
}

export interface PlayerWithRanks extends PlayerBase {
  course_rank: number
  class_rank: number
}

export type Player = PlayerWithGrade | PlayerWithRanks

export const LEVELS = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "7+",
  "8",
  "8+",
  "9",
  "9+",
  "10",
  "10+",
  "11",
  "11+",
  "12",
  "12+",
  "13",
  "13+",
  "14",
  "14+",
  "15",
] as const

export interface Chart {
  category: number
  title: string
  deluxe: boolean
  difficulty: number
  level: (typeof LEVELS)[number]
}
export interface ChartWithScore extends Chart {
  score: number
  /** Can be 0 if the chart was only played before maimai DX */
  dx_score: number
  /** Always a multiple of 3 (3 * total notes) */
  max_dx_score: number
  combo_flag: "" | "fc" | "fc+" | "ap" | "ap+"
  sync_flag: "" | "s" | "fs" | "fs+" | "fdx" | "fdx+"
}

export type ChartEntry = Chart | ChartWithScore

export interface ParseScoresOptions {
  /** Number of categories (genres) expected on the page, default 6 */
  categoryCount?: number
  /** Also return charts that are not played yet, default false */
  includeUnplayed?: boolean
}
