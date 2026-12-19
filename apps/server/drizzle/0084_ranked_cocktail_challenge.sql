-- A Ranked Cocktail may name one challenge (a challenge id such as c_omelette_1).
-- The challenge is the base of the run and the recipe's decks build on top of it;
-- a recipe with a challenge may have no decks. Null: no challenge.
ALTER TABLE "ranked_cocktail" ADD COLUMN IF NOT EXISTS "challenge" varchar(64);
