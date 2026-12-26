import { assertNonEmpty, assertBetween } from "../assert.js"
import { toDocument } from "../dom.js"
import {
  LEVELS,
  type Chart,
  type ChartWithScore,
  type ChartEntry,
  type ParseScoresOptions,
} from "./types.js"

const DIFFICULTIES = ["basic", "advanced", "expert", "master", "remaster"]
const DIFFICULTY_PATTERN = new RegExp(`_(${DIFFICULTIES.join("|")})`)

function parseChart(
  element: Element,
  category: number,
  categoryCount: number,
): Chart {
  const difficultyName =
    element.className.match(DIFFICULTY_PATTERN)?.[1] ??
    element.querySelector("div")?.className.match(DIFFICULTY_PATTERN)?.[1] ??
    ""
  const difficulty = DIFFICULTIES.indexOf(difficultyName)
  const title = element.querySelector(".music_name_block")?.textContent ?? ""
  const rawLevel = element.querySelector(".music_lv_block")?.textContent ?? ""
  // If only one type: determine by .music_kind_icon (standard.png vs dx.png)
  // Two types: determine by id (sta_xx vs dx_xx)
  const chartTypeSource =
    element.querySelector(".music_kind_icon")?.getAttribute("src") ??
    (element.id.match(/sta|dx/) ?? [""])[0]
  assertBetween(category, 1, categoryCount, "category")
  assertNonEmpty(title, "title")
  assertBetween(difficulty, 0, DIFFICULTIES.length - 1, "difficulty")
  assertNonEmpty(chartTypeSource, "deluxe")
  assertNonEmpty(rawLevel, "level")

  const isDeluxe =
    chartTypeSource === "dx" || chartTypeSource.includes("dx.png")
  const levelIndex = (LEVELS as readonly string[]).indexOf(rawLevel)
  if (levelIndex < 0) {
    throw new Error("Level is not matched!")
  }
  const level = LEVELS[levelIndex]

  return { category, title, deluxe: isDeluxe, difficulty, level }
}

function parseDxScore(rawDxScore: string) {
  const dxScoreMatches = rawDxScore
    .replace(/,/g, "")
    .match(/^(\d+)\s*\/\s*(\d+)$/)
  if (dxScoreMatches === null) {
    throw new Error("Cannot get the value of dx_score")
  }
  const dxScore = parseInt(dxScoreMatches[1], 10)
  const maxDxScore = parseInt(dxScoreMatches[2], 10)
  if (maxDxScore <= 0 || maxDxScore % 3 !== 0) {
    throw new Error(
      `max_dx_score should be a positive multiple of 3, received: ${maxDxScore}`,
    )
  }
  // dx_score can be 0 if the chart was only played before maimai DX
  assertBetween(dxScore, 0, maxDxScore, "dx_score")

  return { dx_score: dxScore, max_dx_score: maxDxScore }
}

const COMBO_FLAGS = new Map<string, ChartWithScore["combo_flag"]>([
  ["fc", "fc"],
  ["fcp", "fc+"],
  ["ap", "ap"],
  ["app", "ap+"],
])
const SYNC_FLAGS = new Map<string, ChartWithScore["sync_flag"]>([
  ["sync", "s"],
  ["fs", "fs"],
  ["fsp", "fs+"],
  ["fsd", "fdx"],
  ["fdx", "fdx"],
  ["fsdp", "fdx+"],
  ["fdxp", "fdx+"],
])

const FLAG_PATTERN = new RegExp(
  `(${[...COMBO_FLAGS.keys(), ...SYNC_FLAGS.keys()].join("|")})[.]png`,
)

function parseFlags(element: Element) {
  let comboFlag: ChartWithScore["combo_flag"] = ""
  let syncFlag: ChartWithScore["sync_flag"] = ""
  for (const flagImage of element.querySelectorAll("img.f_r")) {
    const icon = flagImage.getAttribute("src")?.match(FLAG_PATTERN)?.[1]
    if (!icon) continue
    comboFlag = COMBO_FLAGS.get(icon) ?? comboFlag
    syncFlag = SYNC_FLAGS.get(icon) ?? syncFlag
  }
  return { combo_flag: comboFlag, sync_flag: syncFlag }
}

function parseScore(
  element: Element,
  chart: Chart,
): ChartWithScore | undefined {
  // First block: score (e.g. 100.5000%), second block: DX score (e.g. 1,343 / 1,479)
  // Both blocks are absent if the chart is not played yet
  const [scoreElement, dxScoreElement] =
    element.querySelectorAll(".music_score_block")
  const rawScore = (scoreElement?.textContent ?? "").replace("%", "").trim()
  const rawDxScore = dxScoreElement?.textContent?.trim() ?? ""
  if (!rawScore && !rawDxScore) return undefined

  const score = parseFloat(rawScore)
  assertBetween(score, 0, 101, "score")
  return {
    ...chart,
    score,
    ...parseDxScore(rawDxScore),
    ...parseFlags(element),
  }
}

export function parseScores(
  content: string | Document,
  options?: ParseScoresOptions & { includeUnplayed?: false },
): ChartWithScore[]
export function parseScores(
  content: string | Document,
  options: ParseScoresOptions & { includeUnplayed: true },
): ChartEntry[]
export function parseScores(
  content: string | Document,
  options?: ParseScoresOptions,
): ChartEntry[]
export function parseScores(
  content: string | Document,
  { categoryCount = 6, includeUnplayed = false }: ParseScoresOptions = {},
): ChartEntry[] {
  const document = toDocument(content)
  const elements = document.querySelectorAll(
    ".main_wrapper > .screw_block, .main_wrapper > .w_450",
  )
  if (elements.length === 0) throw new Error("Cannot read scores!")

  const entries: ChartEntry[] = []
  let category = 0
  for (const element of elements) {
    // We assume DXNET includes every category header in order. A missing
    // header would silently shift all subsequent category numbers.
    if (element.className.includes("screw_block")) {
      category++
      continue
    }
    const chart = parseChart(element, category, categoryCount)
    const playedChart = parseScore(element, chart)
    if (playedChart) entries.push(playedChart)
    else if (includeUnplayed) entries.push(chart)
  }
  return entries
}
