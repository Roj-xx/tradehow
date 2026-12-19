# TradeHow

A personal beginner trading guide (plain HTML/CSS/JS, no build).

## Opening it
- **Main copy:** the private claude.ai artifact, in the Claude app on iPhone or in a browser. Progress and the journal are saved to your Claude account and show up on all your devices.
- **Offline copy (optional):** this folder on GitHub Pages. Open it in Safari, then Share → Add to Home Screen. It works offline but has no AI tools and saves on that device only.

## Backing up
Tools → Trade journal → "Back up your data". **Back up** saves one file with everything (trades, lessons, guide steps, quiz mistakes, plan, drill best). **Restore** adds a backup back in and never deletes anything. Use it now and then, and to move data between the claude.ai copy and the offline copy.

## Updating the offline copy
Push the changed files and bump `V` in `sw.js` (for example `tradehow-v7` → `tradehow-v8`). Phones pick up the new version on the launch after next.

## Tests
`node tests/unit.js`, then `node tests/smoke.js`, `tools-shot.js`, `journal-shot.js`, `practice-shot.js`, `book-shot.js`, `data-shot.js` (Playwright).
