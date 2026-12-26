import { expect, test, expectTypeOf } from "vitest"

import {
  parseScores,
  type ScoresParseEntry,
  type ScoresParseEntryWithScore,
} from "../../src/dx_intl/index.js"
import { scoresContent } from "./fixtures/scores.js"

test("Score should parse successfully", () => {
  expect(parseScores(scoresContent)).toEqual([
    {
      category: 1,
      title: "Test song 1",
      deluxe: false,
      difficulty: 3,
      score: 99.4738,
      dx_score: 1343,
      max_dx_score: 1479,
      combo_flag: "fc",
      sync_flag: "",
      level: "12",
    },
    {
      category: 1,
      title: "Test song 2",
      deluxe: true,
      difficulty: 3,
      score: 100.0208,
      dx_score: 2000,
      max_dx_score: 2100,
      combo_flag: "fc+",
      sync_flag: "fs",
      level: "13",
    },
    {
      category: 1,
      title: "Test song 2",
      deluxe: false,
      difficulty: 3,
      score: 99.1234,
      dx_score: 0,
      max_dx_score: 1620,
      combo_flag: "",
      sync_flag: "",
      level: "11",
    },
  ])
})
test("Score should include unplayed charts when includeUnplayed is set", () => {
  const scores = parseScores(scoresContent, { includeUnplayed: true })
  expect(scores).toHaveLength(4)
  expect(scores[3]).toEqual({
    category: 1,
    title: "Test song 3",
    deluxe: true,
    difficulty: 3,
    level: "12+",
  })
})
test("Score should fail if max DX score is not a multiple of 3", () => {
  expect(() =>
    parseScores(scoresContent.replace("1,343 / 1,479", "1,343 / 1,480")),
  ).toThrow(/max_dx_score/)
})
test("Score should fail if DX score exceeds max DX score", () => {
  expect(() =>
    parseScores(scoresContent.replace("1,343 / 1,479", "1,482 / 1,479")),
  ).toThrow(/dx_score/)
})
test("Score should fail if DX score is missing for a played chart", () => {
  expect(() => parseScores(scoresContent.replace("1,343 / 1,479", ""))).toThrow(
    /dx_score/,
  )
})
test("Score return type should follow includeUnplayed", () => {
  expectTypeOf(parseScores(scoresContent)).toEqualTypeOf<
    ScoresParseEntryWithScore[]
  >()
  expectTypeOf(
    parseScores(scoresContent, { includeUnplayed: true }),
  ).toEqualTypeOf<ScoresParseEntry[]>()
  const includeUnplayed = Math.random() > 2
  expectTypeOf(parseScores(scoresContent, { includeUnplayed })).toEqualTypeOf<
    ScoresParseEntry[]
  >()
})

test("Score title should keep full-width spaces", () => {
  expect(
    parseScores(scoresContent.replace("Test song 1", "\u3000"))[0].title,
  ).toBe("\u3000")
})

test.each([
  ["sync", "s"],
  ["fsp", "fs+"],
  ["fsd", "fdx"],
  ["fdx", "fdx"],
  ["fsdp", "fdx+"],
  ["fdxp", "fdx+"],
])("reads the %s sync icon alongside a combo flag", (icon, expected) => {
  const html = scoresContent
    .replace("icon_back.png", "icon_" + icon + ".png")
    .replace("music_icon_fc.png", "music_icon_app.png")
  expect(parseScores(html)[0]).toMatchObject({
    combo_flag: "ap+",
    sync_flag: expected,
  })
})

test("counts category headers and validates the configured limit", () => {
  const document = new DOMParser().parseFromString(scoresContent, "text/html")
  const header = document.querySelector(".screw_block")!
  header.after(header.cloneNode(true))
  expect(parseScores(document)[0].category).toBe(2)
  expect(() => parseScores(document, { categoryCount: 1 })).toThrow(/category/)
})
