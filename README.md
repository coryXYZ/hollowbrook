# Hollowbrook

A first-person fishing and village life sim by Kairova Dev, packaged as a Windows game.

## Build the .exe

1. Install Node.js (LTS) from https://nodejs.org if you don't have it.
2. Download this repository and double-click `build.bat`.
3. When it finishes, a window opens on `dist\Hollowbrook-win32-x64`. Run `Hollowbrook.exe` from there.

To share the game, zip that whole folder. F11 toggles fullscreen. Saves are kept on that PC.

## What's here

| Path | What it is |
|---|---|
| `build.bat` | Builds `Hollowbrook.exe` (downloads the 3D engine and build tools the first time) |
| `main.js`, `package.json`, `icon.ico` | The Windows app wrapper |
| `index.html` | The game the .exe loads |
| `src/` | The game's source code |
| `build-game.sh` | Rebuilds `index.html` from `src/` |

## Source files

| File | Contents |
|---|---|
| `a.html` | Page, styles, HUD, title screen |
| `b.js` | Core helpers and world generation (terrain, lakes, rivers, ravines) |
| `c.js` | Rendering: chunks, sky, sun, clouds, water, effects |
| `d.js` | Simulation: villages, villagers, pathfinding, weather, saving |
| `f.js` | Items, inventory, crafting, building, cooking |
| `g.js` | Animals, birds, enemy tiers |
| `h.js` | Village society: elections, economy, shops, diplomacy, war, bridges, boats |
| `q.js` | Village requests (quests) and your standing |
| `s.js` | Sound and music |
| `t.js` | Title screen scene |
| `e.js` | Player, controls, panels, main loop |
