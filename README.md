# Bellah Family HQ – phone app

The installable phone app for the family dashboard. It opens at **https://salem-bell.github.io/Family-app/**.

- **This repo** holds only the app's shell (the page, code and icons). Nothing private lives here.
- **The data** stays in the *Family Dashboard* Google Sheet, behind each person's first name and 4-digit code.
- **backend/** has the matching Code.gs and App.html for the sheet's Apps Script (v3.0). App.html is the same app served by Google at the older script.google.com address, so that address keeps working.
- **config.js** points the app at the sheet's Apps Script web app.

## Updating
1. Change the app, then bump VERSION in sw.js so phones pick it up.
2. If Code.gs changed: paste it over the one in Apps Script, then Deploy › Manage deployments › pencil › **New version** › Deploy.

## Games
The **Games** tab has two daily games with one weekly leaderboard:
- **Word-go** – a five-letter word in six tries (6 points for 1 guess … 1 for 6). Guesses save to the *Game* tab.
- **Geo-go** – five places a day; tap where each one is (up to 100 each; the day's total ÷ 100 goes on the leaderboard). Plays save to *Map plays*. Organizers add their own places in the app (or the *Map places* tab – a name Google Maps can find, or "lat, lng"); *Settings › Family places per day* says how many go into each day, and the rest come from a built-in list of ~300 cities. With no places added, every place is random. The day's five are fixed once worked out, so edits show up the next day. The map drawing is `map.js` (Natural Earth, public domain).

Each Monday the week's results go to the *Game weeks* tab and show in the Games tab ("Last week's results"), and everyone with notifications on gets one that opens Games. Nothing goes to the chat, and results can't be shared to chat (Copy result still works). The Monday 8 AM trigger is made by Dashboard › 1. Set up, or the first app visit that Monday; Dashboard › Send last week's game results sends it by hand.

## The new look
`look.js` and `look.css`, on for everyone; each phone can go back in My view › Design. Read DESIGN.md before changing a screen.

## Navigation (v3.95)
Phones: a bottom bar (Today, Messages, Gatherings, Games – or the person's next sections if any of those are off) with the family crown in the middle. The crown opens a compass with up to 12 more of the person's sections, in their My view order; turn the bezel or tap an icon, and All features lists everything. The compass takes its metal, face and pointer from the look. Desktop (1000 px and wider): the sections are a sidebar, like the Peregrine Team app.

## Only what changed (v3.95)
Each sheet tab has a change counter (script properties). A save or a hand edit bumps the counters of the tabs it touched, and each section of the app's data has a version made from the tabs it reads – so a section the phone already holds isn't rebuilt or sent. Setup and People changes rebuild everything, and everything rebuilds once every 3 hours as a safety net. Something just added can be edited right away: the server swaps its temporary id for the real one.

## Fast loading
The phone app can load from a ready-made copy on Cloudflare instead of waiting on Google (a fraction of a second instead of 5–30 s). It's the `team-data` Worker in the Peregrine-App repo (`data-service/`), "family" space. The sheet sends each person's data there every minute when something changed (Dashboard › *Fast loading: turn on / check* starts that); saves still go to the sheet. Settings needs *Data service address* and *Data service secret* (the same value as the Worker's `DATA_SECRET_FAMILY`). If the Worker is down or behind, the app loads from the sheet as before. The ↻ button always asks the sheet.

## Notifications
They use the same Cloudflare Worker as the Peregrine Team app. The sheet's Settings tab needs Push service address, Push service secret and Push public key (copy them from the Peregrine sheet's Settings).
