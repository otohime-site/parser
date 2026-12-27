import { assertNonEmpty, assertBetween } from "../assert.js"
import { toDocument } from "../dom.js"
import type { Player, PlayerBase } from "./types.js"

const isLegacyRating = (rating: number, ratingColor: string): boolean =>
  (ratingColor === "green" && rating < 3000) ||
  (ratingColor === "orange" && rating < 4000) ||
  (ratingColor === "red" && rating < 7000) ||
  (ratingColor === "purple" && rating < 10000) ||
  (ratingColor === "bronze" && rating < 12000) ||
  (ratingColor === "silver" && rating < 13000) ||
  (ratingColor === "gold" && rating < 14000) ||
  (ratingColor === "rainbow" && rating < 15000)

// Three DXNET pages share the same player data. Home also shows the comment
// and selected character, Friend Code shows the friend code, and Player Data
// shows play counts for the current version and since DX.
// Of these extras, we currently parse only the friend code.
// For play counts, try document.querySelector(".basic_block ~ div:not(.clearfix)")
export function parsePlayer(content: string | Document, page?: "home"): Player
export function parsePlayer(
  content: string | Document,
  page: "friend_code",
): Player & { friend_code: string }
export function parsePlayer(
  content: string | Document,
  page?: "home" | "friend_code",
): Player & { friend_code?: string }
export function parsePlayer(
  content: string | Document,
  page: "home" | "friend_code" = "home",
): Player & {
  friend_code?: string // avoid number issue like missing leading zero
} {
  const document = toDocument(content)
  // For all supported pages, the player block will be the only `.basic_block`.
  const playerElement = document.querySelector(".basic_block")
  if (!playerElement) {
    throw new Error("Cannot find the player data")
  }

  const cardName = playerElement.querySelector(".name_block")?.textContent ?? ""
  // On marquee mode, the title will use another HTML structure...
  // Do not trim: a gold title consists of full-width spaces (U+3000), the
  // officially listed name of the song by x0o0x_ known as "Kisaragi Station"
  const title =
    playerElement.querySelector(
      ".trophy_inner_block > span, .trophy_inner_block > div > div",
    )?.textContent ?? ""
  const trophy = (
    playerElement
      .querySelector(".trophy_block")
      ?.className.match(/Normal|Bronze|Silver|Gold|Rainbow/) ?? [""]
  )[0].toLowerCase()
  const rawRating =
    playerElement.querySelector(".rating_block")?.textContent ?? ""
  const ratingColor = (
    playerElement
      .querySelector('img[src *= "/img/rating_base_"]')
      ?.getAttribute("src")
      ?.match(/_([a-z]+)\.png/) ?? ["", ""]
  )[1]
  const rawCourseRank = (
    playerElement
      .querySelector('img[src *= "/img/course/"]')
      ?.getAttribute("src")
      ?.match(/course_rank_([0-9]{2})/) ?? ["", ""]
  )[1]
  const rawClassRank = (
    playerElement
      .querySelector('img[src *= "/img/class/"]')
      ?.getAttribute("src")
      ?.match(/_([0-9]{2})/) ?? ["", ""]
  )[1]
  const rawGrade = (
    playerElement
      .querySelector('img[src *= "/img/grade_"]')
      ?.getAttribute("src")
      ?.match(/grade_([0-9]{2})/) ?? ["", ""]
  )[1]
  const icon = (
    playerElement
      .querySelector('img[src *= "/img/Icon/"]')
      ?.getAttribute("src")
      ?.match(/\/([0-9a-z]{16})\.png$/) ?? ["", ""]
  )[1]
  assertNonEmpty(cardName, "card_name")
  assertNonEmpty(title, "title")
  assertNonEmpty(trophy, "trophy")
  assertNonEmpty(rawRating, "rating")
  assertNonEmpty(ratingColor, "rating_color")
  assertNonEmpty(icon, "icon")

  // To make TypeScript happy
  if (
    trophy !== "normal" &&
    trophy !== "bronze" &&
    trophy !== "silver" &&
    trophy !== "gold" &&
    trophy !== "rainbow"
  ) {
    throw new Error("trophy does not provide a valid value")
  }

  const rating = parseInt(rawRating, 10)

  const base: PlayerBase = {
    card_name: cardName,
    title,
    trophy,
    rating,
    rating_legacy: isLegacyRating(rating, ratingColor),
    icon,
  }
  let player: Player

  if (rawGrade.length > 0) {
    // old record, assert rating 14999
    const grade = parseInt(rawGrade, 10)
    assertBetween(rating, 0, 14999, "rating")
    assertBetween(grade, 1, 25, "grade")
    player = {
      ...base,
      grade,
    }
  } else if (rawCourseRank.length > 0 && rawClassRank.length > 0) {
    const courseRank = parseInt(rawCourseRank, 10)
    const classRank = parseInt(rawClassRank, 10)
    assertBetween(rating, 0, 17000, "rating")
    assertBetween(courseRank, 0, 23, "course_rank")
    assertBetween(classRank, 0, 25, "class_rank")
    if (courseRank === 11) {
      throw new Error("11 is not a expected course rank value")
    }
    player = {
      ...base,
      course_rank: courseRank,
      class_rank: classRank,
    }
  } else {
    throw new Error("Cannot get the course/class ranks!")
  }
  if (page === "friend_code") {
    const friendCode =
      document
        .querySelector(".town_block .friend_code_icon + div")
        ?.textContent?.trim() ?? ""
    if (!/^[0-9]{13}$/.test(friendCode)) {
      throw new Error("Cannot get the value of friend_code")
    }
    return { ...player, friend_code: friendCode }
  }
  return player
}
