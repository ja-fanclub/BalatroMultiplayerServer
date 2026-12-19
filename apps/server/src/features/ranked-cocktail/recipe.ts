// The Cocktail deck Ranked plays: a name and one to three distinct deck keys
// (the mod's PVP.receive_cocktail_recipe accepts the same shape, and refuses a
// key the player's game does not know), or random: the mod rolls three decks
// for every Cocktail tile of a game's Draft, under this name (sameEveryTile:
// one roll per game, for every tile). A mod from before random falls back to
// its built-in recipe (it needs decks). A fixed recipe may name one challenge:
// the run's base, with its decks (zero to three) built on top.
export type CocktailRecipe =
	| { name: string; decks: string[]; challenge?: string }
	| { name: string; random: true; sameEveryTile?: true }

export const MAX_COCKTAIL_DECKS = 3
export const MAX_COCKTAIL_NAME = 64
const DECK_KEY = /^b_[a-z0-9_]{1,60}$/
const CHALLENGE_ID = /^c_[a-z0-9_]{1,60}$/

export type RecipeCheck =
	| { ok: true; recipe: CocktailRecipe }
	| { ok: false; message: string }

export function parseRecipe(body: unknown): RecipeCheck {
	const { name, decks, random, sameEveryTile, challenge } = (body ?? {}) as {
		name?: unknown
		decks?: unknown
		random?: unknown
		sameEveryTile?: unknown
		challenge?: unknown
	}
	if (typeof name !== 'string' || !name.trim())
		return { ok: false, message: 'A name is required' }
	if (name.trim().length > MAX_COCKTAIL_NAME)
		return {
			ok: false,
			message: `The name is over ${MAX_COCKTAIL_NAME} characters`,
		}
	if (random !== undefined && typeof random !== 'boolean')
		return { ok: false, message: 'random must be true or false' }
	if (sameEveryTile !== undefined && typeof sameEveryTile !== 'boolean')
		return { ok: false, message: 'sameEveryTile must be true or false' }
	if (
		challenge !== undefined &&
		challenge !== null &&
		(typeof challenge !== 'string' || !CHALLENGE_ID.test(challenge))
	)
		return { ok: false, message: 'Not a challenge id' }
	const hasChallenge = typeof challenge === 'string'
	if (random === true) {
		if (hasChallenge)
			return { ok: false, message: 'A random Cocktail has no challenge' }
		if (decks !== undefined && !(Array.isArray(decks) && decks.length === 0))
			return { ok: false, message: 'A random Cocktail has no decks' }
		return {
			ok: true,
			recipe: sameEveryTile
				? { name: name.trim(), random: true, sameEveryTile: true }
				: { name: name.trim(), random: true },
		}
	}
	if (sameEveryTile === true)
		return { ok: false, message: 'Only a random Cocktail rolls per tile' }
	const minDecks = hasChallenge ? 0 : 1
	if (
		!Array.isArray(decks) ||
		decks.length < minDecks ||
		decks.length > MAX_COCKTAIL_DECKS
	)
		return {
			ok: false,
			message: hasChallenge
				? `Pick up to ${MAX_COCKTAIL_DECKS} decks`
				: `Pick one to ${MAX_COCKTAIL_DECKS} decks, or a challenge`,
		}
	if (!decks.every((d) => typeof d === 'string' && DECK_KEY.test(d)))
		return { ok: false, message: 'Not a deck key' }
	if (new Set(decks).size !== decks.length)
		return { ok: false, message: 'Each deck can be picked once' }
	if (decks.includes('b_mp_cocktail'))
		return { ok: false, message: 'The Cocktail deck cannot be in a Cocktail' }
	const recipe: CocktailRecipe = { name: name.trim(), decks: decks as string[] }
	if (hasChallenge) recipe.challenge = challenge
	return { ok: true, recipe }
}
