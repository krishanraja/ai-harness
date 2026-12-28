# TrapCard

A dark card that names something AI does to a person who has no brain of their own. Pressing it lifts the front and shows the picture and the cost.

- Closed: the claim in two short rows, over ink that has filled with mint, and the word “Lift”.
- Open: the picture, the claim again, and what it costs you in one line.
- The five claims: AI amplifies your indecision. AI eats your time proactively. AI takes your IP. AI guesses with confidence. AI thinks for you.
- The pictures are the five `trap` files in Imagery. They are dark and show no people.
- It is a real button, so it opens from the keyboard and says whether it is pressed. For anyone who has asked for less motion the front fades and does not slide.
- Its corners are 6px (`--hs-radius-card`).
- The word “Lift” is 13px, in sentence case. The live site still needs the same change.
- It sits on the cream sheet, over a `Rail`.

The site draws this with its own code, which is not bundled here. The preview is plain markup on the site’s real CSS, copied into `components/bundle.css`. The preview adds a few lines of script so the cards can be pressed.
