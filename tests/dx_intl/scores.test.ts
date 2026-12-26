import { describe, expect, expectTypeOf, test } from "vitest"

import {
  parseScores,
  type Chart,
  type ChartEntry,
  type ChartWithScore,
  type ScoresParseEntry,
  type ScoresParseEntryWithoutScore,
  type ScoresParseEntryWithScore,
} from "../../src/dx_intl/index.js"
import { scoresContent } from "./fixtures/scores.js"
import { replaceOnce } from "./helpers.js"

test("reads played charts", () => {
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

test("includes unplayed charts when includeUnplayed is set", () => {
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

test("rejects a page without any entries", () => {
  expect(() => parseScores("<div></div>")).toThrow("Cannot read scores!")
})

describe("category", () => {
  test("counts category headers and validates the configured limit", () => {
    const document = new DOMParser().parseFromString(scoresContent, "text/html")
    const header = document.querySelector(".screw_block")!
    header.after(header.cloneNode(true))
    expect(parseScores(document)[0].category).toBe(2)
    expect(() => parseScores(document, { categoryCount: 1 })).toThrow(
      /category/,
    )
  })

  test("accepts 6 categories by default", () => {
    const document = new DOMParser().parseFromString(scoresContent, "text/html")
    const header = document.querySelector(".screw_block")!
    for (let i = 0; i < 5; i++) header.after(header.cloneNode(true))
    expect(parseScores(document)[0].category).toBe(6)
    header.after(header.cloneNode(true))
    expect(() => parseScores(document)).toThrow("Assert failed for category")
  })
})

describe("chart details", () => {
  test("keeps full-width spaces in the chart title", () => {
    expect(
      parseScores(replaceOnce(scoresContent, "Test song 1", "\u3000"))[0].title,
    ).toBe("\u3000")
  })

  test.each([
    ["basic", 0],
    ["advanced", 1],
    ["expert", 2],
    ["master", 3],
    ["remaster", 4],
  ])("reads the %s difficulty", (name, expected) => {
    const html = replaceOnce(scoresContent, "music_master_", `music_${name}_`)
    expect(parseScores(html)[0].difficulty).toBe(expected)
  })

  test("rejects an unknown level", () => {
    expect(() =>
      parseScores(replaceOnce(scoresContent, ">12<", ">12?<")),
    ).toThrow("Level is not matched!")
  })
})

const withScore = (score: string) =>
  replaceOnce(scoresContent, "99.4738%", score)

describe("score", () => {
  test("accepts a score up to 101", () => {
    expect(parseScores(withScore("101.0000%"))[0].score).toBe(101)
    expect(() => parseScores(withScore("101.0001%"))).toThrow(
      "Assert failed for score",
    )
  })
})

describe("DX score", () => {
  test("requires a DX score for a played chart", () => {
    expect(() =>
      parseScores(replaceOnce(scoresContent, "1,343 / 1,479", "")),
    ).toThrow("Cannot get the value of dx_score")
  })

  test("rejects a DX score above the max DX score", () => {
    expect(() =>
      parseScores(replaceOnce(scoresContent, "1,343 / 1,479", "1,482 / 1,479")),
    ).toThrow("Assert failed for dx_score")
  })

  test("rejects a max DX score that is not a multiple of 3", () => {
    expect(() =>
      parseScores(replaceOnce(scoresContent, "1,343 / 1,479", "1,343 / 1,480")),
    ).toThrow("max_dx_score should be a positive multiple of 3")
  })

  test("rejects a max DX score of 0", () => {
    expect(() =>
      parseScores(replaceOnce(scoresContent, "1,343 / 1,479", "0 / 0")),
    ).toThrow("max_dx_score should be a positive multiple of 3")
  })
})

describe("combo and sync flags", () => {
  test.each([
    ["fc", "fc"],
    ["fcp", "fc+"],
    ["ap", "ap"],
    ["app", "ap+"],
  ])("reads the %s combo icon", (icon, expected) => {
    const html = replaceOnce(scoresContent, "icon_fc.png", `icon_${icon}.png`)
    expect(parseScores(html)[0]).toMatchObject({
      combo_flag: expected,
      sync_flag: "",
    })
  })

  test.each([
    ["sync", "s"],
    ["fs", "fs"],
    ["fsp", "fs+"],
    ["fsd", "fdx"],
    ["fdx", "fdx"],
    ["fsdp", "fdx+"],
    ["fdxp", "fdx+"],
  ])("reads the %s sync icon alongside a combo flag", (icon, expected) => {
    const html = replaceOnce(
      replaceOnce(scoresContent, "icon_back.png", `icon_${icon}.png`),
      "icon_fc.png",
      "icon_app.png",
    )
    expect(parseScores(html)[0]).toMatchObject({
      combo_flag: "ap+",
      sync_flag: expected,
    })
  })
})

const parseWithOption = (includeUnplayed: boolean) =>
  parseScores(scoresContent, { includeUnplayed })

describe("types", () => {
  test("narrows the return type based on includeUnplayed", () => {
    expectTypeOf(parseScores(scoresContent)).toEqualTypeOf<ChartWithScore[]>()
    expectTypeOf(
      parseScores(scoresContent, { includeUnplayed: true }),
    ).toEqualTypeOf<ChartEntry[]>()
    expectTypeOf(parseWithOption).returns.toEqualTypeOf<ChartEntry[]>()
  })

  test("keeps the original type names as aliases", () => {
    expectTypeOf<ScoresParseEntry>().toEqualTypeOf<ChartEntry>()
    expectTypeOf<ScoresParseEntryWithoutScore>().toEqualTypeOf<Chart>()
    expectTypeOf<ScoresParseEntryWithScore>().toEqualTypeOf<ChartWithScore>()
  })
})
