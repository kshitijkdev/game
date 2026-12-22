# LEVEL TROLLERS

A brutal, minimalist *Level Devil*–inspired deceptive 2D platformer built with **Vite + Vanilla JavaScript + HTML5 Canvas + Web Audio API** (zero external assets).

## 3 Extreme Modes × 10 Stages = 30 Total Levels

- **NORMAL** (`N-1` to `N-10`) — Already extreme! Chained sliding pits, hidden spikes, spinning sawblades, wall darts, collapsing bridges, crushers, runaway/fake doors, gravity flips, and reverse controls.
- **MEDIUM** (`M-1` to `M-10`) — Faster chained traps, wall pushers, double fake doors, oscillating saw mills, hydraulic crush halls, double gravity flips, and zero probe pebble.
- **HARD** (`H-1` to `H-10`) — Nightmare precision: triple fake doors, dart storms, blinking ascents, vanishing sprint bridges, full-room mirror maze, and the `H-10` Final Boss gauntlet.

All hidden traps (**fake tiles**, **sliding floors**, **hidden spikes**, **hidden saws**, **fake doors**, **push walls**) look **100% identical** to real solid ground/doors until they spring!

## Controls & Navigation

- **Home Icon (`⌂`)** — Top-left inside every level, in the Levels Hub, and on the Victory screen.
- **Levels Icon (`⊞` / `Esc` / `Tab`)** — Open the 10-door hub for the active mode.
- **Move:** `A`/`D` or `←`/`→`
- **Jump:** `Space`, `W`, or `↑`
- **Retry:** `R` (or click `↻`)
- **Mute:** `M` (or click `♪`)
- **Optional Probe Pebble (`NORMAL` only):** `E`, `Shift`, or `F`

## Custom Quotes

All quote slots live cleanly in [troll.js](src/game/troll.js) (`QUOTES`, `CLEAR_QUOTES`, `LEVEL_INTRO_QUOTES`) — ready for custom dialogue anytime.

## Run Locally

```bash
npm install
npm run dev
```
