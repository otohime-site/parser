import { describe, expect, expectTypeOf, test } from "vitest"

import { parsePlayer, type Player } from "../../src/dx_intl/index.js"
import {
  playerContentOldGrade,
  playerContentWithMarquee,
  playerContentLegacyRating,
  playerContent,
  playerContentWithFriendCode,
} from "./fixtures/player.js"
import { replaceOnce } from "./helpers.js"

test("requires the player block", () => {
  expect(() => parsePlayer("<div></div>")).toThrow(
    "Cannot find the player data",
  )
})

test("reads a player with a current rating and ranks", () => {
  expect(parsePlayer(playerContent)).toEqual({
    card_name: "ＫＯＩＮＵ",
    title: "京都府勢",
    trophy: "bronze",
    rating: 14323,
    rating_legacy: false,
    course_rank: 1,
    class_rank: 4,
    icon: "513dc5cb9f0ca1c7",
  })
})

describe("title", () => {
  test("reads a long title before it becomes a marquee", () => {
    expect(parsePlayer(playerContentWithMarquee)).toEqual({
      card_name: "ＫＯＩＮＵ",
      title: "【速報】100万人目のマイマイマー誕生！【やったぜ☆】",
      trophy: "silver",
      rating: 15389,
      rating_legacy: false,
      course_rank: 10,
      class_rank: 16,
      icon: "b945461ff5d69b7f",
    })
  })

  // DXNET's JavaScript replaces the <span> of a long title with nested <div>s
  test("still accepts a marquee title from the live DOM (legacy)", () => {
    const title = "【速報】100万人目のマイマイマー誕生！【やったぜ☆】"
    const html = replaceOnce(
      playerContentWithMarquee,
      `<span>${title}</span>`,
      `<div style="display: block-inline; width: 336px; height: 24px; overflow: hidden;"><div style="float: left; white-space: nowrap; padding: 0px 336px;">${title}</div></div>`,
    )
    const document = new DOMParser().parseFromString(html, "text/html")
    expect(parsePlayer(document)).toEqual(parsePlayer(playerContentWithMarquee))
  })

  test("keeps full-width spaces in the player title", () => {
    expect(
      parsePlayer(replaceOnce(playerContent, "京都府勢", "\u3000"), "home")
        .title,
    ).toBe("\u3000")
  })
})

const withRating = (color: string, rating: number) =>
  replaceOnce(
    replaceOnce(playerContent, "rating_base_gold", `rating_base_${color}`),
    ">14323<",
    `>${rating}<`,
  )

describe("rating", () => {
  test.each([
    ["green", 3000],
    ["orange", 4000],
    ["red", 7000],
    ["purple", 10000],
    ["bronze", 12000],
    ["silver", 13000],
    ["gold", 14000],
    ["rainbow", 15000],
  ])("treats a %s rating below %i as legacy", (color, threshold) => {
    expect(parsePlayer(withRating(color, threshold - 1)).rating_legacy).toBe(
      true,
    )
    expect(parsePlayer(withRating(color, threshold)).rating_legacy).toBe(false)
  })

  test("accepts a rating up to 17000", () => {
    expect(parsePlayer(withRating("rainbow", 17000)).rating).toBe(17000)
    expect(() => parsePlayer(withRating("rainbow", 17001))).toThrow(
      "Assert failed for rating",
    )
  })
})

describe("course and class ranks", () => {
  test("names the result field when a rank is out of range", () => {
    expect(() =>
      parsePlayer(
        replaceOnce(playerContent, "course_rank_01", "course_rank_99"),
      ),
    ).toThrow(/course_rank/)
    expect(() =>
      parsePlayer(
        replaceOnce(playerContent, "class_rank_s_04", "class_rank_s_99"),
      ),
    ).toThrow(/class_rank/)
  })

  test("rejects the unused course rank 11", () => {
    expect(() =>
      parsePlayer(
        replaceOnce(playerContent, "course_rank_01", "course_rank_11"),
      ),
    ).toThrow("11 is not a expected course rank value")
  })
})

describe("icon", () => {
  test("requires an icon", () => {
    expect(() =>
      parsePlayer(replaceOnce(playerContent, "/img/Icon/", "/img/Other/")),
    ).toThrow("Cannot get the value of icon")
  })

  test.each([
    ["15 characters", "513dc5cb9f0ca1c"],
    ["17 characters", "513dc5cb9f0ca1c70"],
  ])("rejects an icon with %s", (_, icon) => {
    expect(() =>
      parsePlayer(replaceOnce(playerContent, "513dc5cb9f0ca1c7", icon)),
    ).toThrow("Cannot get the value of icon")
  })

  test("rejects an icon with another extension after .png", () => {
    expect(() =>
      parsePlayer(
        replaceOnce(
          playerContent,
          "513dc5cb9f0ca1c7.png",
          "513dc5cb9f0ca1c7.png.bak",
        ),
      ),
    ).toThrow("Cannot get the value of icon")
  })
})

describe("friend code", () => {
  test("reads the friend code on the friend code page", () => {
    expect(parsePlayer(playerContentWithFriendCode, "friend_code")).toEqual({
      card_name: "ＫＯＩＮＵ",
      title: "奥義コネコネ習得中！",
      trophy: "gold",
      rating: 15389,
      rating_legacy: false,
      course_rank: 10,
      class_rank: 16,
      friend_code: "1234567890123",
      icon: "b945461ff5d69b7f",
    })
  })

  test("keeps leading zeros in the friend code", () => {
    const html = replaceOnce(
      playerContentWithFriendCode,
      "1234567890123",
      "0034567890123",
    )
    expect(parsePlayer(html, "friend_code").friend_code).toBe("0034567890123")
  })

  test("requires a friend code on the friend code page", () => {
    expect(() => parsePlayer(playerContent, "friend_code")).toThrow(
      "friend_code",
    )
  })

  test.each([
    ["12 digits", "123456789012"],
    ["14 digits", "12345678901234"],
    ["letters", "123456789012a"],
  ])("rejects a friend code with %s", (_, friendCode) => {
    const html = replaceOnce(
      playerContentWithFriendCode,
      "1234567890123",
      friendCode,
    )
    expect(() => parsePlayer(html, "friend_code")).toThrow(
      "Cannot get the value of friend_code",
    )
  })
})

const withGrade = (grade: string) =>
  replaceOnce(playerContentOldGrade, "grade_13", `grade_${grade}`)

describe("older versions", () => {
  test("reads a player with a legacy rating and ranks", () => {
    expect(parsePlayer(playerContentLegacyRating)).toEqual({
      card_name: "ＫＯＩＮＵ",
      title: "京都府勢",
      trophy: "bronze",
      rating: 5316,
      rating_legacy: true,
      course_rank: 1,
      class_rank: 4,
      icon: "513dc5cb9f0ca1c7",
    })
  })

  test("reads a player with a legacy rating and grade", () => {
    expect(parsePlayer(playerContentOldGrade, "home")).toEqual({
      card_name: "ＴＥＳＴ",
      title: "Test Title",
      trophy: "gold",
      rating: 8500,
      rating_legacy: true,
      grade: 13,
      icon: "513dc5cb9f0ca1c7",
    })
  })

  test("accepts a grade from 1 to 25", () => {
    expect(parsePlayer(withGrade("01"))).toMatchObject({ grade: 1 })
    expect(parsePlayer(withGrade("25"))).toMatchObject({ grade: 25 })
    expect(() => parsePlayer(withGrade("00"))).toThrow(
      "Assert failed for grade",
    )
    expect(() => parsePlayer(withGrade("26"))).toThrow(
      "Assert failed for grade",
    )
  })
})

const parsePage = (page: "home" | "friend_code") =>
  parsePlayer(playerContentWithFriendCode, page)

describe("types", () => {
  test("narrows the return type based on page", () => {
    expectTypeOf(parsePlayer(playerContent)).toEqualTypeOf<Player>()
    expectTypeOf(parsePlayer(playerContent, "home")).toEqualTypeOf<Player>()
    expectTypeOf(
      parsePlayer(playerContentWithFriendCode, "friend_code"),
    ).toEqualTypeOf<Player & { friend_code: string }>()
  })

  test("accepts a page known only at runtime", () => {
    expectTypeOf(parsePage).returns.toEqualTypeOf<
      Player & { friend_code?: string }
    >()
  })

  test("allows a home page result as the general return type", () => {
    expectTypeOf<Player>().toExtend<ReturnType<typeof parsePlayer>>()
  })
})
