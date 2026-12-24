# Unbanned Galaxy

Unbanned Galaxy is a browser-based game and app hub.

## Main page

- Main homepage: `apps/indexV2.html`
- Backup homepage: `galaxy.html` (kept untouched as a backup; it is not the primary entry point)
- Apps: `apps/`

## Project layout

- `apps/` — main hub page and standalone web apps.
- `local-singe/` — single-HTML-entry games.
- `local-multy/` — games made from multiple local files, with each game's complete existing folder kept together.
- `ruffle/` — local Ruffle player files.
- `_unused-review/` — items set aside for review; nothing from the game asset folders was put here.

## Game-file preservation

The game entry files and multi-file game folders were grouped without editing, recompressing, renaming, or deleting game assets. Multi-file folders were moved intact so their internal relative paths remain the same. The homepage now links to both game groups, and the Cookie Clicker homepage entry points to its new folder.

## Deployment notes

This repository is a static website. Configure the hosting provider to serve `apps/indexV2.html` as the homepage if the site is deployed from the repository root. If the host only supports a root `index.html`, configure the document root to `apps/` or add a deliberate redirect rather than moving game files.

## Static link-check findings

The following issues remain and were not silently hidden:

- `local-singe/gsandbloxels.html` refers to `index.html`, `style.css`, `controls.txt`, and `changelog.txt` as relative resources, but those files are not present at those paths.
- `local-multy/doom/index.html` refers to `emulator/data/loader.js` and `doom/doom.zip`; neither exists in the current repository. Doom is listed with an incomplete status.
- `local-multy/cookie cliker/cookie3.html` still loads some scripts and styles from the older `galaxy-test` repository. Those game references were left unchanged.
- `local-multy/balatro/balatro.html` points to an external CDN version. The catalog uses the local bundle at `local-multy/balatro/web-balatro-2.0.2/index.html`.

## Migration

This repository was migrated from [galaxy-test](https://github.com/2321564369/galaxy-test). The backup homepage `galaxy.html` remains unchanged.
