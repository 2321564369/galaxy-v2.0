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
