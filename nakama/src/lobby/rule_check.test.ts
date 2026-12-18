import { describe, expect, it } from 'vitest'
import { ruleBreaks } from './rule_check'
import type { LogEvent } from '../shared/replay/events'

function log(...events: [string, unknown][]): LogEvent[] {
	return events.map(([opcode, args], t) => ({ t, opcode, args }))
}

const positions = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i)
const discard = (...at: number[]): [string, unknown] => ['discard', [at, []]]
const handOf = (cards: number): [string, unknown] => ['reorder', [6, positions(1, cards), []]]
const tarot = (slot: number, ...tags: string[]): [string, unknown] => ['use', [slot, [], [-1, 'Tarot', 'c_fool', ...tags], []]]
const pack = (key: string, cost: number): [string, unknown] => ['open_pack', [2, 1, [-1, 'Booster', key], cost, false]]

describe('rule breaks in a replay log', () => {
	it('finds none in a normal game', () => {
		const events = log(
			['select_blind', [0, 'bl_small']],
			discard(4, 5, 6, 7, 8),
			['play', [[1, 2, 3], [], ['j_joker']]],
			tarot(2),
			['use', [4, [], [-2, 'Voucher', 'v_grabber'], []]],
			pack('p_arcana_normal_1', 4),
		)
		expect(ruleBreaks(events)).toEqual([])
	})

	// What the match that prompted these checks showed: a 17 card hand, 17
	// consumables and every shop pack free, with no card that gives any of it.
	it('finds a hand, a consumable count and free packs nothing in the log gives', () => {
		const events = log(
			['select_blind', [0, 'bl_big']],
			discard(13, 14, 15, 16, 17),
			tarot(17),
			pack('p_buffoon_normal_2', 0),
			pack('p_arcana_mega_2', 0),
		)
		expect(ruleBreaks(events)).toEqual([
			{ rule: 'hand_size', seen: 17, allowed: 13 },
			{ rule: 'consumable_slots', seen: 17, allowed: 3 },
			{ rule: 'free_packs', seen: 2, allowed: 0 },
		])
	})

	it('reads the hand and the consumables from a reorder too', () => {
		const events = log(handOf(14), ['reorder', [5, positions(1, 4), []]])
		expect(ruleBreaks(events).map((b) => b.rule)).toEqual(['hand_size', 'consumable_slots'])
	})

	it('allows the hand a joker, a skipped blind or a Spectral card gives', () => {
		expect(ruleBreaks(log(['play', [[18], [], ['j_turtle_bean|foil']]]))).toEqual([])
		expect(ruleBreaks(log(['skip_blind', [0, 'bl_small']], handOf(16)))).toEqual([])
		expect(ruleBreaks(log(['use', [1, [], [-1, 'Spectral', 'c_cryptid'], []]], handOf(17)))).toEqual([])
		expect(ruleBreaks(log(['pack_pick', [1, [], [-1, 'Spectral', 'c_aura'], []]], handOf(17)))).toHaveLength(1)
	})

	it('does not measure the hand against The Serpent', () => {
		const events = log(['select_blind', [0, 'bl_serpent']], handOf(20), ['select_blind', [0, 'bl_small']], handOf(8))
		expect(ruleBreaks(events)).toEqual([])
	})

	it('allows more consumables with Perkeo or a Negative card', () => {
		expect(ruleBreaks(log(['play', [[1], [], ['j_perkeo']]], tarot(6)))).toEqual([])
		expect(ruleBreaks(log(tarot(6, 'ed:negative')))).toEqual([])
	})

	it('allows free packs after a skipped blind, with Coupon Sheet or with Astronomer', () => {
		const free = pack('p_celestial_normal_1', 0)
		expect(ruleBreaks(log(['skip_blind', [0, 'bl_small']], free))).toEqual([])
		expect(ruleBreaks(log(['buy', [1, 1, [-1, 'Joker', 'j_astronomer'], 8, false]], free))).toEqual([])
		expect(ruleBreaks(log(['buy', [1, 1, [-1, 'Joker', 'j_mp_couponsheet_sandbox'], 6, false]], free))).toEqual([])
	})

	it('reads no log whose lobby had a challenge or a modifier layer', () => {
		const lobby = (options: object): [string, unknown] => ['lobby_info', { gamemode: 'g', ruleset: 'r', options }]
		expect(ruleBreaks(log(lobby({ challenge: '', modifier_layers: '' }), handOf(17)))).toHaveLength(1)
		expect(ruleBreaks(log(lobby({ challenge: 'c_mp_high_hand' }), handOf(17)))).toEqual([])
		expect(ruleBreaks(log(lobby({ modifier_layers: 'shared_pockets' }), handOf(17)))).toEqual([])
	})

	it('does not count a free pack outside the shop', () => {
		expect(ruleBreaks(log(['open_pack', [null, 1, [-1, 'Booster', 'p_mp_standard_giga'], 0, false]]))).toEqual([])
	})
})
