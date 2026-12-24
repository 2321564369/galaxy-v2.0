# Unbanned Galaxy

Unbanned Galaxy is a browser-based game and app hub.

## Main pages
- Primary homepage: `apps/indexV2.html`
- Backup homepage: `galaxy.html`
- Other pages and data: `other/index.html`

## Repository layout
- `apps/` — main hub and standalone web apps.
- `local-singe/` — single-file HTML games and `flash/` for standalone SWF entries.
- `local-multy/` — multi-file games; each game's directory stays together.
- `other/` — chat, helper pages, data files, and miscellaneous non-game content.
- `ruffle/` — Ruffle runtime files.
- `_unused-review/` — items set aside for review.

## Preservation
Game assets were moved only as complete directory trees. Their contents were not edited, recompressed, or deleted. The Cookie Clicker folder was renamed from `cookie cliker` to `cookie-clicker`; its internal files and relative structure are unchanged. The two SWF files are only 2 bytes each and are therefore placeholders, not playable games. They are included in the Flash catalog with that status clearly shown.

## Link-check notes
- The backup homepage's internal game links now point to the matching files in this repository.
- Chat now points to this repository for its background and message-storage file.
- The legacy Cookie Clicker launcher now loads its XML file from its new folder.
- Sandboxels still references missing support files: `index.html`, `style.css`, `controls.txt`, and `changelog.txt`.
- Doom still lacks `emulator/data/loader.js` and `doom/doom.zip`.
- Some Cookie Clicker dependencies continue to load from their original external CDN URLs.

## Deployment
Configure hosting to serve `apps/indexV2.html` as the primary page, or set the document root to `apps/` if required. Do not flatten game folders or move individual game assets.
