# Design rules: the new look (Dec 2026)

Read this before changing any screen. It follows the Peregrine Team app's redesign, in the family's own colors.
It's off unless a phone turns it on: My view › New look (organizers see the switch), or open the app with `?look=new` (`?look=old` goes back).

## Where it lives
- `look.js`: the screens. `NL()` says whether it's on. Day Line `nlDay`, Family Table `nlFamily`, `nlGatherings`, Find `nlFind`, flat compass `nlCompass`, and `nlPage`, which puts a titled panel on every other page.
- `dev/look.src.css`: the styles. Change them there, then run `python3 dev/build-look.py`, which writes `look.css`. Never edit `look.css` by hand.
- `app.js`: only small `NLK()` checks. The current look must stay exactly as it is until everyone has moved.
- `backend/App.html` (the old Google address) doesn't have the new look.

## Two Today screens
- **Day Line:** organizers, and anyone in the same Household as an organizer.
- **Family Table:** everyone else. It opens on the next gathering.
- Anyone on the new look can choose their own in My view; the choice stays on that phone. The rule is `nlTable()`.

## Rules
1. Phone bar: Today, Messages, the crown, Gatherings, Games. The crown opens the compass; the compass always has Find anything.
2. One main action per screen gets the solid button. Everything else is outlined.
3. Tap targets are at least 44px. A list row ticks from anywhere on the row.
4. No text under 13px. Text contrast is at least 4.5 to 1 in all five looks, light and dark.
5. Sentence case. Corners 6px. No shadows, gradients or metal effects.
6. Gold (`--mark`) means "now" or "the open tab". Never use it for text.
7. Section icons are the engraved set in `NAV_P`. No emoji in new screens.
8. Colors come from the ten blocks at the top of `look.src.css`. Never type a color into a screen.

## Turning it on for everyone
Make `NL()` return true unless `dash-nl` is `'0'`, and do the same in the small script at the top of `index.html`. Bump VERSION in `sw.js`.
