// What a finished replay log shows that the game's rules cannot give: more
// cards in hand or more consumables held than the player had room for, or
// shop booster packs that cost nothing. The log is the player's own client's
// record, so a client playing by other rules writes them down itself.
// Every limit is the most a player could have, so an honest log stays under
// it. Only for a game on its ruleset's own rules: a challenge or a modifier
// layer can change any of these, so a log that names one is not read. Pure.
import type { LogEvent } from '../shared/replay/events'

export interface RuleBreak {
	rule: 'hand_size' | 'consumable_slots' | 'free_packs'
	seen: number
	allowed: number
}

// MPAPI.replay.AREA (BalatroMultiplayerAPI api/replay/area_utils.lua).
const AREA_SHOP_BOOSTER = 2
const AREA_CONSUMABLES = 5
const AREA_HAND = 6

// 8 cards, the Painted Deck's 2, Paint Brush and Palette, and one card a joker
// adds to a full hand (Certificate, DNA).
const HAND_LIMIT = 8 + 2 + 2 + 1
// What each joker adds at most, under any ruleset. One that is only named in
// the log (offered in a pack, say) counts as owned.
const HAND_JOKERS: [RegExp, number][] = [
	[/"j_(mp_)?turtle_bean/, 5],
	[/"j_(mp_)?juggler/, 3],
	[/"j_troubadour/, 2],
]
const JUGGLE_TAG_HAND = 3
// The Spectral cards that add cards to the hand, and the most one adds
// (Incantation). A log names each card once, so each one named counts.
const HAND_SPECTRALS = /"c_(cryptid|incantation|familiar|grim)"/g
const SPECTRAL_HAND = 4
// Always draws 3 cards, so the hand grows past its size.
const SERPENT = 'bl_serpent'

// 2 slots and Crystal Ball.
const CONSUMABLE_LIMIT = 2 + 1
// Perkeo's Negative copies each bring their own slot.
const EXTRA_CONSUMABLES = /"j_perkeo|"ed:negative"/

// Coupon Tags (from a skipped blind or Coupon Sheet) and Astronomer.
const FREE_PACKS = /"j_(mp_)?couponsheet|"j_astronomer/

// The log's lobby_info names the challenge and the modifier layers in its
// options (PvP's networking/action_handlers.lua); the server holds neither.
function changedRules(events: LogEvent[]): boolean {
	const args = events.find((event) => event.opcode === 'lobby_info')?.args
	const options = (Array.isArray(args) ? undefined : (args as { options?: unknown } | null)?.options) ?? {}
	const { challenge, modifier_layers } = options as { challenge?: unknown; modifier_layers?: unknown }
	return Boolean(challenge || modifier_layers)
}

export function ruleBreaks(events: LogEvent[]): RuleBreak[] {
	if (changedRules(events)) return []
	const text = JSON.stringify(events.map((event) => event.args))
	const skips = events.filter((event) => event.opcode === 'skip_blind').length

	let handAllowed = HAND_LIMIT + skips * JUGGLE_TAG_HAND
	for (const [joker, cards] of HAND_JOKERS) if (joker.test(text)) handAllowed += cards
	handAllowed += SPECTRAL_HAND * (text.match(HAND_SPECTRALS)?.length ?? 0)

	let hand = 0
	let consumables = 0
	let freePacks = 0
	let serpent = false
	for (const { opcode, args } of events) {
		if (!Array.isArray(args)) continue
		const ref: unknown[] = Array.isArray(args[2]) ? args[2] : []
		if (opcode === 'select_blind') serpent = args[1] === SERPENT
		if ((opcode === 'play' || opcode === 'discard') && Array.isArray(args[0]) && !serpent) {
			hand = Math.max(hand, ...args[0].filter((n): n is number => typeof n === 'number'))
		} else if (opcode === 'reorder' && Array.isArray(args[1])) {
			if (args[0] === AREA_HAND && !serpent) hand = Math.max(hand, args[1].length)
			if (args[0] === AREA_CONSUMABLES) consumables = Math.max(consumables, args[1].length)
		} else if (opcode === 'use' && typeof args[0] === 'number' && ref[1] !== 'Voucher' && ref[1] !== 'Booster') {
			consumables = Math.max(consumables, args[0])
		} else if (opcode === 'open_pack' && args[0] === AREA_SHOP_BOOSTER && args[3] === 0) {
			freePacks++
		}
	}

	const breaks: RuleBreak[] = []
	if (hand > handAllowed) breaks.push({ rule: 'hand_size', seen: hand, allowed: handAllowed })
	if (consumables > CONSUMABLE_LIMIT && !EXTRA_CONSUMABLES.test(text)) {
		breaks.push({ rule: 'consumable_slots', seen: consumables, allowed: CONSUMABLE_LIMIT })
	}
	if (freePacks > 0 && skips === 0 && !FREE_PACKS.test(text)) breaks.push({ rule: 'free_packs', seen: freePacks, allowed: 0 })
	return breaks
}
