import { expect, expectTypeOf, test } from "vitest"

import {
  parsePlayer,
  parseScores,
  type ScoresParseEntry,
  type ScoresParseEntryWithScore,
} from "../src/dx_intl/index.js"

const playerContentOldGrade = `
<div class="basic_block p_10 p_b_5 f_0">
  <div class="p_l_10 f_l">
    <div class="trophy_block trophy_Gold p_3 t_c f_0">
      <div class="trophy_inner_block f_13">
        <span>Test Title</span>
      </div>
    </div>
    <div>
      <div class="name_block f_l f_14">ＴＥＳＴ</div>
      <div class="f_r t_r f_0">
        <div class="p_r p_3">
          <img src="https://maimaidx-eng.com/maimai-mobile/img/rating_base_rainbow.png" class="h_30 f_r" />
          <div class="rating_block f_11">8500</div>
        </div>
    </div>
  </div>
  <img src="https://maimaidx-eng.com/maimai-mobile/img/grade_13e4SAdtXj.png">
  </div>
</div>
`
const playerContentOldGradeWithMarquee = `
<div class="basic_block p_10 p_b_5 f_0">
  <div class="p_l_10 f_l">
    <div class="trophy_block trophy_Bronze p_3 t_c f_0">
      <div class="trophy_inner_block f_13">
        <div style="display: block-inline; width: 260px; height: 24px; overflow: hidden;"><div style="float: left; white-space: nowrap; padding: 0px 260px;">打打打打打打打打打打打打打打打打打打打打打打打打</div></div>
      </div>
    </div>
    <div>
      <div class="name_block f_l f_14">ＴＥＳＴ</div>
      <div class="f_r t_r f_0">
        <div class="p_r p_3">
          <img src="https://maimaidx-eng.com/maimai-mobile/img/rating_base_rainbow.png" class="h_30 f_r" />
          <div class="rating_block f_11">10100</div>
        </div>
    </div>
  </div>
  <img src="https://maimaidx-eng.com/maimai-mobile/img/grade_21mE7PnCYg.png">
  </div>
</div>
`
const playerContentLegacyRating = `
<div class="see_through_block m_15 m_t_0 p_10 p_r t_l f_0">
	<div class="basic_block p_10 f_0">
		<img src="https://maimaidx.jp/maimai-mobile/img/Icon/513dc5cb9f0ca1c7.png" class="w_112 f_l"/>
		<div class="p_l_10 f_l">
			<div class="trophy_block trophy_Bronze p_3 t_c f_0">
				<div class="trophy_inner_block f_13">
					<span>京都府勢</span>
				</div>
			</div>
		<div class="m_b_5">
			<div class="name_block f_l f_16">ＫＯＩＮＵ</div>
			<div class="f_r t_r f_0">
				<div class="p_r p_3">
					<img src="https://maimaidx.jp/maimai-mobile/img/rating_base_purple.png?ver=1.17" class="h_30 f_r"/>
					<div class="rating_block f_11">5316</div>
				</div>
			</div>
			<div class="clearfix"></div>
		</div>
		<img src="https://maimaidx.jp/maimai-mobile/img/line_01.png" class="user_data_block_line" />
		<div class="clearfix"></div>
		<img src="https://maimaidx.jp/maimai-mobile/img/course/course_rank_01T7GHJvGe.png" class="h_35 f_l"/>
		<img src="https://maimaidx.jp/maimai-mobile/img/class/class_rank_s_04ZqZmdpb8.png" class="p_l_10 h_35 f_l">
		<div class="p_l_10 f_l f_14"><img src="https://maimaidx.jp/maimai-mobile/img/icon_star.png" class="h_30 m_3 v_m"/>×3</div>
		</div>
		<div class="clearfix"></div>
	</div>
	<img src="https://maimaidx.jp/maimai-mobile/img/Chara/a58681dff962bf96.png" class="w_120 m_t_10 f_r"/>
		<div class="comment_block f_l f_12">
		
	</div>
	<div class="clearfix"></div>
</div>
`

const playerContent = `
<div class="see_through_block m_15 m_t_0 p_10 p_r t_l f_0">
	<div class="basic_block p_10 f_0">
		<img src="https://maimaidx.jp/maimai-mobile/img/Icon/513dc5cb9f0ca1c7.png" class="w_112 f_l"/>
		<div class="p_l_10 f_l">
			<div class="trophy_block trophy_Bronze p_3 t_c f_0">
				<div class="trophy_inner_block f_13">
					<span>京都府勢</span>
				</div>
			</div>
		<div class="m_b_5">
			<div class="name_block f_l f_16">ＫＯＩＮＵ</div>
			<div class="f_r t_r f_0">
				<div class="p_r p_3">
					<img src="https://maimaidx.jp/maimai-mobile/img/rating_base_gold.png?ver=1.17" class="h_30 f_r"/>
					<div class="rating_block f_11">14323</div>
				</div>
			</div>
			<div class="clearfix"></div>
		</div>
		<img src="https://maimaidx.jp/maimai-mobile/img/line_01.png" class="user_data_block_line" />
		<div class="clearfix"></div>
		<img src="https://maimaidx.jp/maimai-mobile/img/course/course_rank_01T7GHJvGe.png" class="h_35 f_l"/>
		<img src="https://maimaidx.jp/maimai-mobile/img/class/class_rank_s_04ZqZmdpb8.png" class="p_l_10 h_35 f_l">
		<div class="p_l_10 f_l f_14"><img src="https://maimaidx.jp/maimai-mobile/img/icon_star.png" class="h_30 m_3 v_m"/>×3</div>
		</div>
		<div class="clearfix"></div>
	</div>
	<img src="https://maimaidx.jp/maimai-mobile/img/Chara/a58681dff962bf96.png" class="w_120 m_t_10 f_r"/>
		<div class="comment_block f_l f_12">
		
	</div>
	<div class="clearfix"></div>
</div>
`

const playerContentWithFriendCode = `
<img src="https://maimaidx-eng.com/maimai-mobile/img/title_friend_code.png" class="title m_10"/>
<div class="town_block p_r m_15 m_t_0 p_10 t_l f_0">
	<img src="https://maimaidx-eng.com/maimai-mobile/img/icon_rand_dolly.png" class="friend_code_icon"/>
	<div class="see_through_block m_t_5 m_b_5 p_5 t_c f_15">1234567890123</div>
</div>
<div class="see_through_block m_15 m_t_0 p_10 t_l f_0 p_r">
	<div class="basic_block p_10 f_0">
				<img loading="lazy" src="https://maimaidx-eng.com/maimai-mobile/img/Icon/b945461ff5d69b7f.png" class="w_112 f_l"/>
		<div class="p_l_10 f_l">
		<div class="trophy_block trophy_Gold p_3 t_c f_0">
			<div class="trophy_inner_block f_13">
				<span>奥義コネコネ習得中！</span>
			</div>
		</div>
		<div class="m_b_5">
			<div class="name_block f_l f_16">ＫＯＩＮＵ</div>
			<div class="f_r t_r f_0">
				<div class="p_r p_3">
					<img src="https://maimaidx-eng.com/maimai-mobile/img/rating_base_rainbow.png?ver=1.65" class="h_30 f_r"/>
					<div class="rating_block">15389</div>
				</div>
			</div>
			<div class="clearfix"></div>
		</div>
		<img src="https://maimaidx-eng.com/maimai-mobile/img/line_01.png" class="user_data_block_line" />
		<div class="clearfix"></div>
		<img src="https://maimaidx-eng.com/maimai-mobile/img/course/course_rank_10hvsSHd90.png" class="h_35 f_l"/>
		<img src="https://maimaidx-eng.com/maimai-mobile/img/class/class_rank_s_16Oub4astv.png" class="p_l_10 h_35 f_l">
		<div class="p_l_10 f_l f_14"><img src="https://maimaidx-eng.com/maimai-mobile/img/icon_star.png" class="h_30 m_3 v_m"/>×1,634</div>
		</div>
		<div class="clearfix"></div>
	</div>
	<div class="friend_comment_block break f_12">
					
			</div>
	<div class="clearfix"></div>
</div>
`

const scoresContent = `
<div class="wrapper main_wrapper t_c">
  <div class="screw_block m_15 f_15">POPS &amp; ANIME</div>
  <div class="w_450 m_15 p_r f_0">
    <div class="music_master_score_back pointer p_3">
      <form>
        <div class="music_lv_block f_r t_c f_14">12</div>
        <div class="music_name_block t_l f_13 break">Test song 1</div>
        <div class="music_score_block w_120 t_r f_l f_12">99.4738%</div>
        <div class="music_score_block w_190 t_r f_l f_12">
          <img src="https://maimaidx-eng.com/maimai-mobile/img/deluxscore.png" class="v_b f_l"/>
          1,343 / 1,479
        </div>
        <img src="https://maimaidx-eng.com/maimai-mobile/img/music_icon_back.png" class="h_30 f_r">
        <img src="https://maimaidx-eng.com/maimai-mobile/img/music_icon_fc.png" class="h_30 f_r">
        <img src="https://maimaidx-eng.com/maimai-mobile/img/music_icon_ss.png" class="h_30 f_r">
      </form>
  </div>
  <img src="https://maimaidx-eng.com/maimai-mobile/img/music_standard.png" class="music_kind_icon">
  </div>
  <div class="w_450 m_15 p_r f_0" id="dx_1" style="margin-top:30px">
    <div class="music_master_score_back pointer p_3">
      <form>
        <div class="music_lv_block f_r t_c f_14">13</div>
        <div class="music_name_block t_l f_13 break">Test song 2</div>
        <div class="music_score_block w_120 t_r f_l f_12">100.0208%</div>
        <div class="music_score_block w_190 t_r f_l f_12">
          <img src="https://maimaidx-eng.com/maimai-mobile/img/deluxscore.png" class="v_b f_l"/>
          2,000 / 2,100
        </div>
        <img src="https://maimaidx-eng.com/maimai-mobile/img/music_icon_fs.png" class="h_30 f_r">
        <img src="https://maimaidx-eng.com/maimai-mobile/img/music_icon_fcp.png" class="h_30 f_r">
        <img src="https://maimaidx-eng.com/maimai-mobile/img/music_icon_sss.png" class="h_30 f_r">
      </form>
    </div>
  </div>
  <div class="w_450 m_15 p_r f_0" id="sta_1" style="margin-top:30px">
    <div class="music_master_score_back pointer p_3">
      <form>
        <div class="music_lv_block f_r t_c f_14">11</div>
        <div class="music_name_block t_l f_13 break">Test song 2</div>
        <div class="music_score_block w_120 t_r f_l f_12">99.1234%</div>
        <div class="music_score_block w_190 t_r f_l f_12">
          <img src="https://maimaidx-eng.com/maimai-mobile/img/deluxscore.png" class="v_b f_l"/>
          0 / 1,620
        </div>
        <img src="https://maimaidx-eng.com/maimai-mobile/img/music_icon_back.png" class="h_30 f_r">
        <img src="https://maimaidx-eng.com/maimai-mobile/img/music_icon_back.png" class="h_30 f_r">
        <img src="https://maimaidx-eng.com/maimai-mobile/img/music_icon_back.png" class="h_30 f_r">
      </form>
    </div>
  </div>
  <div class="w_450 m_15 p_r f_0">
    <div class="music_master_score_back pointer p_3">
      <form>
        <div class="music_lv_block f_r t_c f_14">12+</div>
        <div class="music_name_block t_l f_13 break">Test song 3</div>
        <div class="clearfix"></div>
      </form>
    </div>
    <img src="https://maimaidx-eng.com/maimai-mobile/img/music_dx.png" class="music_kind_icon">
  </div>
  <div class="screw_block m_15 f_15">niconico ＆ VOCALOID™</div>
</div>
`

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
