# Unbanned Galaxy

Unbanned Galaxy is a browser-based game and app hub.

## Main page

- Main homepage: `apps/indexV2.html`
- Backup homepage: `galaxy.html` (kept as a backup; it is not the primary entry point)
- Apps: `apps/`

## Project layout

- `apps/` — main hub page and standalone web apps.
- Game folders and root-level game pages — game content and supporting files. Keep their paths unchanged; many pages depend on relative paths.
- `ruffle/` — local Ruffle player files.

## Deployment notes

This repository is a static website. Configure the hosting provider to serve `apps/indexV2.html` as the homepage if the site is deployed from the repository root. If the host only supports a root `index.html`, configure the document root to `apps/` or add a deliberate redirect rather than moving game files.

## Migration

This repository was migrated from [galaxy-test](https://github.com/2321564369/galaxy-test). Existing game and asset paths are intentionally preserved to avoid breaking game loaders and relative references.

## Local game groups

- `local-singe/` — catalog of games with one local HTML entry file. Some entries still load their original dependencies from external hosts.
- `local-multy/` — catalog of games that use multiple local files. The actual game folders remain in their original locations so relative asset paths keep working.
- The main homepage links to both catalogs. `apps/indexV2.html` remains the primary homepage, and `galaxy.html` remains an untouched backup.

## Static link-check findings

The following issues were identified without changing game files:

- `gsandbloxels.html` references `index.html`, `style.css`, `controls.txt`, and `changelog.txt` as relative resources, but those files are not present at the referenced repository-root paths.
- `doom/index.html` references `doom/emulator/data/loader.js` and `doom/doom.zip`; neither path exists in the current repository tree, so Doom is not included in the playable multi-file catalog.
- `cookie cliker/cookie3.html` still loads some scripts and styles from the older `galaxy-test` repository. Those references were left unchanged to avoid altering the game.
- `balatro/balatro.html` points to an external CDN version. The multi-file catalog links to the repository's local bundle at `balatro/web-balatro-2.0.2/index.html`.

No game assets or existing game files were modified in this organization pass.
