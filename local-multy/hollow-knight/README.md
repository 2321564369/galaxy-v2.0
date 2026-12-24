# Hollow Knight (local WebGL build)

This folder contains a lightweight launcher only. It does **not** contain Hollow Knight's proprietary game data.

## Install your own WebGL build

Use a WebGL build that you are authorized to use. Expected layout:

```
hollow-knight/
├── index.html
├── setup-assets.ps1
├── README.md
├── Build/
│   ├── hktruffled.loader.js
│   ├── hktruffled.framework.js
│   ├── hktruffled.data.part1 ... hktruffled.data.part45
│   └── hktruffled.wasm.part1 ... hktruffled.wasm.part2
├── StreamingAssets/
└── sharedassets*.resource (if included)
```

### Windows PowerShell

1. Put the original WebGL build in a folder, e.g. `D:\HollowKnight-WebGL`.
2. Open PowerShell in this `hollow-knight` folder.
3. Run:

```powershell
.\setup-assets.ps1 -Source "D:\HollowKnight-WebGL"
```

The script copies the `Build` and `StreamingAssets` folders and root-level `sharedassets*.resource` files. It checks the expected split data/WASM files before copying.

If your build uses different names or layout, compare its loader configuration and adjust the launcher paths; don't rename files blindly.

## Chromebook / 4 GB RAM

The supplied loader indicates about 913 MB of data before Unity's runtime, graphics resources, browser overhead, and game. This launcher fetches parts sequentially and combines Blob parts directly, avoiding the original extra fetch-and-reblob pass. It also disables antialiasing, uses a 1× render scale, and leaves FPS monitoring off unless requested.

These changes reduce avoidable overhead but cannot guarantee 30 FPS or make an oversized Unity build fit in 4 GB RAM.

For local testing, serve this folder over HTTP rather than opening it as a `file://` URL.
