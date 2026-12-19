// The decks a Ranked Cocktail can mix: the keys the mod's Cocktail knows
// (vanilla decks and the PvP mod's own). The mod refuses a key a player's game
// lacks, so only these are offered.
export const COCKTAIL_DECKS: { key: string; label: string }[] = [
  { key: 'b_red', label: 'Red Deck' },
  { key: 'b_blue', label: 'Blue Deck' },
  { key: 'b_yellow', label: 'Yellow Deck' },
  { key: 'b_green', label: 'Green Deck' },
  { key: 'b_black', label: 'Black Deck' },
  { key: 'b_magic', label: 'Magic Deck' },
  { key: 'b_nebula', label: 'Nebula Deck' },
  { key: 'b_ghost', label: 'Ghost Deck' },
  { key: 'b_abandoned', label: 'Abandoned Deck' },
  { key: 'b_checkered', label: 'Checkered Deck' },
  { key: 'b_zodiac', label: 'Zodiac Deck' },
  { key: 'b_painted', label: 'Painted Deck' },
  { key: 'b_anaglyph', label: 'Anaglyph Deck' },
  { key: 'b_plasma', label: 'Plasma Deck' },
  { key: 'b_erratic', label: 'Erratic Deck' },
  { key: 'b_mp_orange', label: 'Orange Deck' },
  { key: 'b_mp_indigo', label: 'Indigo Deck' },
  { key: 'b_mp_violet', label: 'Violet Deck' },
  { key: 'b_mp_white', label: 'White Deck' },
  { key: 'b_mp_oracle', label: 'Oracle Deck' },
  { key: 'b_mp_gradient', label: 'Gradient Deck' },
  { key: 'b_mp_heidelberg', label: 'Heidelberg Deck' },
  { key: 'b_mp_echodeck', label: 'Echo Deck' },
]

// The challenges a Ranked Cocktail can start from: vanilla's and the PvP mod's.
// The challenge is the run's base and the decks build on top of it. The mod
// refuses an id a player's game lacks, so only these are offered.
export const COCKTAIL_CHALLENGES: { id: string; label: string }[] = [
  { id: 'c_omelette_1', label: 'The Omelette' },
  { id: 'c_city_1', label: '15 Minute City' },
  { id: 'c_rich_1', label: 'Rich get Richer' },
  { id: 'c_knife_1', label: "On a Knife's Edge" },
  { id: 'c_xray_1', label: 'X-ray Vision' },
  { id: 'c_mad_world_1', label: 'Mad World' },
  { id: 'c_luxury_1', label: 'Luxury Tax' },
  { id: 'c_non_perishable_1', label: 'Non-Perishable' },
  { id: 'c_medusa_1', label: 'Medusa' },
  { id: 'c_double_nothing_1', label: 'Double or Nothing' },
  { id: 'c_typecast_1', label: 'Typecast' },
  { id: 'c_inflation_1', label: 'Inflation' },
  { id: 'c_bram_poker_1', label: 'Bram Poker' },
  { id: 'c_fragile_1', label: 'Fragile' },
  { id: 'c_monolith_1', label: 'Monolith' },
  { id: 'c_blast_off_1', label: 'Blast Off' },
  { id: 'c_five_card_1', label: 'Five-Card Draw' },
  { id: 'c_golden_needle_1', label: 'Golden Needle' },
  { id: 'c_cruelty_1', label: 'Cruelty' },
  { id: 'c_jokerless_1', label: 'Jokerless' },
  { id: 'c_mp_all_must_go', label: 'All Must Go (PvP)' },
  { id: 'c_mp_bacon', label: 'Blue Ice (PvP)' },
  { id: 'c_mp_balancing_act', label: 'Balancing Act (PvP)' },
  { id: 'c_mp_chore_list', label: 'Chore List (PvP)' },
  { id: 'c_mp_divination', label: 'Divination (PvP)' },
  { id: 'c_mp_eeeee', label: 'EEEEE (PvP)' },
  { id: 'c_mp_high_hand', label: 'High Hand (PvP)' },
  { id: 'c_mp_in_the_red', label: 'In the Red (PvP)' },
  { id: 'c_mp_legendaries', label: 'Legendaries (PvP)' },
  { id: 'c_mp_lets_go_gambling', label: "Let's Go Gambling (PvP)" },
  { id: 'c_mp_misprint_deck', label: 'Misprint Deck (PvP)' },
  { id: 'c_mp_oops_all_jokers', label: 'Oops! All Jokers (PvP)' },
  { id: 'c_mp_planet_tycoon', label: 'Planet Tycoon (PvP)' },
  { id: 'c_mp_polymorph_spam', label: 'Polymorph Spam (PvP)' },
  { id: 'c_mp_psychosis', label: 'Psychosis (PvP)' },
  { id: 'c_mp_salvaged_sibyl', label: 'Salvaged Sibyl (PvP)' },
  { id: 'c_mp_scratch', label: 'From Scratch (PvP)' },
  { id: 'c_mp_shared_pockets', label: 'Shared Pockets (PvP)' },
  { id: 'c_mp_skip_off', label: 'Skip-Off (PvP)' },
  { id: 'c_mp_speed', label: 'Speed (PvP)' },
  { id: 'c_mp_twin_towers', label: 'Twin Towers (PvP)' },
  { id: 'c_mp_vantablack', label: 'Vantablack (PvP)' },
]

export const MAX_DECKS = 3
export const MAX_NAME = 64

// A fixed mix, or random: the game rolls three decks for every Cocktail tile
// of a game's Draft, under this name (sameEveryTile: one roll per game, for
// every tile). A fixed one may start from a challenge, with zero to three
// decks on top.
export type Recipe =
  | { name: string; decks: string[]; challenge?: string }
  | { name: string; random: true; sameEveryTile?: true }

export const isRandom = (
  r: Recipe
): r is { name: string; random: true; sameEveryTile?: true } =>
  'random' in r && r.random === true

export const isSameEveryTile = (r: Recipe) =>
  isRandom(r) && r.sameEveryTile === true

export const decksOf = (r: Recipe): string[] => (isRandom(r) ? [] : r.decks)

export const challengeOf = (r: Recipe): string =>
  isRandom(r) ? '' : (r.challenge ?? '')

export const deckLabel = (key: string) =>
  COCKTAIL_DECKS.find((d) => d.key === key)?.label ?? key

export const challengeLabel = (id: string) =>
  COCKTAIL_CHALLENGES.find((c) => c.id === id)?.label ?? id

// The recipe a draft makes, or why it is not one yet. Empty slots are skipped;
// a random one ignores them, and its challenge. With a challenge, no deck is
// needed.
export function recipeOf(
  name: string,
  slots: string[],
  random = false,
  sameEveryTile = false,
  challenge = ''
): { recipe: Recipe } | { error: string } {
  const decks = slots.filter((k) => k !== '')
  if (!name.trim()) return { error: 'A name is required' }
  if (name.trim().length > MAX_NAME)
    return { error: `The name is over ${MAX_NAME} characters` }
  if (random)
    return {
      recipe: sameEveryTile
        ? { name: name.trim(), random: true, sameEveryTile: true }
        : { name: name.trim(), random: true },
    }
  if (decks.length < 1 && !challenge)
    return { error: 'Pick at least one deck, or a challenge' }
  if (new Set(decks).size !== decks.length)
    return { error: 'Each deck can be picked once' }
  return challenge
    ? { recipe: { name: name.trim(), decks, challenge } }
    : { recipe: { name: name.trim(), decks } }
}

export function sameRecipe(a: Recipe | null, b: Recipe): boolean {
  if (
    a === null ||
    a.name !== b.name ||
    isRandom(a) !== isRandom(b) ||
    isSameEveryTile(a) !== isSameEveryTile(b) ||
    challengeOf(a) !== challengeOf(b)
  )
    return false
  const da = decksOf(a)
  const db = decksOf(b)
  return da.length === db.length && da.every((d, i) => d === db[i])
}
