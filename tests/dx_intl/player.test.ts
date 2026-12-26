import { expect, test } from "vitest"

import { parsePlayer } from "../../src/dx_intl/index.js"
import {
  playerContentOldGrade,
  playerContentOldGradeWithMarquee,
  playerContentLegacyRating,
  playerContent,
  playerContentWithFriendCode,
} from "./fixtures/player.js"

test("Player with legacy rating and grade should parse successfully", () => {
  expect(parsePlayer(playerContentOldGrade, "home")).toEqual({
    card_name: "ＴＥＳＴ",
    title: "Test Title",
    trophy: "gold",
    rating: 8500,
    rating_legacy: true,
    grade: 13,
  })
})
test("Player with legacy rating and grade should parse successfully if title is a marquee", () => {
  expect(parsePlayer(playerContentOldGradeWithMarquee)).toEqual({
    card_name: "ＴＥＳＴ",
    title: "打打打打打打打打打打打打打打打打打打打打打打打打",
    trophy: "bronze",
    rating: 10100,
    rating_legacy: true,
    grade: 21,
  })
})
test("Player with legacy rating should parse successfully", () => {
  expect(parsePlayer(playerContentLegacyRating)).toEqual({
    card_name: "ＫＯＩＮＵ",
    title: "京都府勢",
    trophy: "bronze",
    rating: 5316,
    rating_legacy: true,
    course_rank: 1,
    class_rank: 4,
  })
})
test("Player should parse successfully", () => {
  expect(parsePlayer(playerContent)).toEqual({
    card_name: "ＫＯＩＮＵ",
    title: "京都府勢",
    trophy: "bronze",
    rating: 14323,
    rating_legacy: false,
    course_rank: 1,
    class_rank: 4,
  })
})
test("Player title should keep full-width spaces", () => {
  expect(
    parsePlayer(
      playerContent.replace("<span>京都府勢</span>", "<span>\u3000</span>"),
      "home",
    ).title,
  ).toBe("\u3000")
})
test("Player and friend code should parse successfully with friend code page", () => {
  expect(parsePlayer(playerContentWithFriendCode, "friend_code")).toEqual({
    card_name: "ＫＯＩＮＵ",
    title: "奥義コネコネ習得中！",
    trophy: "gold",
    rating: 15389,
    rating_legacy: false,
    course_rank: 10,
    class_rank: 16,
    friend_code: "1234567890123",
  })
})
test("Friend code should be required on the friend code page", () => {
  expect(() => parsePlayer(playerContent, "friend_code")).toThrow("friend_code")
})

test("rank validation identifies the result field", () => {
  expect(() =>
    parsePlayer(playerContent.replace("course_rank_01", "course_rank_99")),
  ).toThrow(/course_rank/)
  expect(() =>
    parsePlayer(playerContent.replace("class_rank_s_04", "class_rank_s_99")),
  ).toThrow(/class_rank/)
})
