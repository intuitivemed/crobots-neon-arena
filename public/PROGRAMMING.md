# CROBOTS Neon League — virtual game programming specification v1.3

This is a fictional, local browser programming game with a bounded, original C-like interpreter. It does not control real robots or hardware; quantities are arbitrary game units. Programs have no network, file, OS, or JavaScript access. The game is inspired by Tom Poindexter's 1985 CROBOTS, not a compatible implementation of its original compiler.

## Workflow for humans and coding assistants

1. Open **Settings → Robot workshop** and start a new robot or load a saved program. Paste or import code, name it, select **Check code**, then **Save robot** or **Save changes**. Use **Save as copy** to keep the original. Apply it to a seven-slot test arena, or add it to the Large arena.
2. Sign in to a personal workspace to save up to 24 distinct versions. Your robots remain saved after signing out or after the seven-day browser session expires. The account uses a long randomly generated access key, not an email address. Store the key privately. Never share it with an AI or put it in source code.
3. Run a seeded one-on-one round robin (both starting orders per opponent pair and seed) or all-roster game tournament. Export the JSON results for analysis in an AI chat; it contains program snapshots. Tests happen on your own browser, so no AI API service is called.
4. Revise one change at a time, keep prior versions, and compare the same base seeds. A tournament result measures only this toy game's rules. Share robot JSON voluntarily with other players; private libraries are not publicly listed.

## Large arena (neon-1.3)

Open [the arena](./mass.html), choose Settings, and customize the lineup for 2–1,000 simultaneous virtual competitors. Choose from presets, load private saved programs, or import multiple portable robot JSON files. Enter copies per program; every copy has independent VM state. The 100 × 100 board is deliberately unchanged, so a 1,000-robot match is much more crowded than a four-robot game. For more than four pieces, unique initial positions come from a seed-shuffled grid of cell centers; the original two-to-four-player starts and rules remain unchanged. The virtual instruction budget stays 60 per living robot per tick, regardless of playback speed. A Web Worker runs the simulation and the display uses lightweight overhead drawing. Scan-heavy full-roster workloads can run slower than real time; the page shows engine milliseconds per tick. The standings show the top 50 for readability; exported results include all competitors and full program snapshots. Export only what you intend to share. Private libraries remain capped at 24 saved programs; 1,000 is the match capacity, not cloud storage capacity. Multiple imported files allow larger distinct lineups.

## Interpreter

- Use `int main() { ... }` or a top-level sequence of statements. Integer variables, assignment, `if` / `else`, `while`, `break`, `continue`, `return`, line and block comments are supported.
- Operators: `+ - * / %`, relational `< <= > >=`, equality `== !=`, boolean `&& || !`. Boolean expressions produce 0 or 1; both operands are evaluated. Arithmetic truncates toward zero, division or modulo by zero returns 0, and VM values are bounded to signed 32-bit integer limits. No arrays, user functions, pointers, `for` loops, strings, floating-point variables, external JavaScript or standard library.
- 24,000 source characters and 4,000 compiled instructions per program; stack bounded at 256 entries. Every living robot gets exactly 60 virtual instruction slots in turn per world tick. Loads, stores, arithmetic, branches, calls and bookkeeping all consume slots. One source statement may compile to several instructions. Built-ins are single VM call instructions plus argument/return bookkeeping.
- The world moves once after the 60 rounds. Several calls in one tick can observe the same unchanged board. Last movement command in a tick determines movement intent. Custom programs can be deterministic or use the seeded game random function.

## Toy board rules

| Setting | Value |
|---|---|
| Board | 100 × 100 game units; coordinates x and y |
| Initial places | (18,18), (82,18), (82,82), (18,82), rotated by seed |
| Game degrees | 0 +x, 90 +y, 180 −x, 270 −y; normalize modulo 360 |
| Start integrity | 100 per virtual piece |
| Movement | 0–100% throttle; speed capped at 0.72 game units/tick; 18-degree turn limit per tick; speed approaches fuel-limited speed gradually. Fuel reserve 100, never regenerates, movement costs paid throttle/100 per tick (linear); the emergency crawl is free. If short of fuel, effective throttle falls automatically; at zero fuel, requested drive is capped at 5% (0% still stops); existing game friction gradually adjusts speed. Other game actions do not consume fuel. |
| Boundary | Positions stay between 3 and 97; edge contact reduces speed and changes game heading, but doesn't remove integrity |
| Virtual pulse maximum range | 90 game units; at most two active tokens; 15-world-tick cooldown |
| Pulse effect | Game token arrives at its selected board location; affected pieces within 7 game units lose up to 30 integrity, with a smaller effect farther from the center |
| Match cap | 2,200 world ticks |
| Win | Last active robot; otherwise, highest remaining integrity alone wins. Equal highest integrity is a draw. End early if all remaining robots are out of fuel and no integrity is lost for 100 consecutive ticks (including while crawling). |

There is no real projectile dynamics model, line-of-sight obstacle simulation, or collision damage between pieces. The animation is fictional. Game timing, movement, and cooldown are independent of the renderer's playback speed.

## VM built-ins

| Function | Meaning |
|---|---|
| `scan(direction,width)` | Observe the nearest echo in a virtual board sector. Width is half-angle in game degrees clamped 1–45; nearest range rounded in game units, or 0 for none (100-unit detection cutoff). |
| `drive(direction,throttle)` | Set movement intent. Requested throttle is 0–100; returns 1. Fuel may limit effective throttle. |
| `cannon(direction,range)` | Request an in-game energy token; returns 1 when accepted, 0 when blocked by game cooldown or token limit. |
| `forecast_pulse()` | Optional toy game board hint from two recent narrow successful scans, available to all programs. Returns 1 when accepted, otherwise 0. |
| `loc_x()`, `loc_y()` | Own board position, rounded to integer. |
| `heading()` | Own game heading, rounded. |
| `speed()` | Own current game velocity × 100, rounded. |
| `fuel()` | Remaining game fuel, 0–100, rounded down. Updates once per world tick. |
| `damage()` | Own lost integrity (100 − remaining integrity). |
| `rand(n)` | Seeded integer from 0 to n−1 (absolute n, clamped to 1–1,000,000). |
| `abs(n)`, `sqrt(n)` | Integer magnitude and nonnegative integer square root. |

These are fictional game actions and data only. See `game-spec.json` for a machine-readable summary. The exact executable simulator is the source of truth; historical standings only apply to the tested version and seeds.

## Minimal example

A simple demonstration of loops, integer state and game movement (no energy pulses):

```c
int main() {
  int direction = 0;
  while (1) {
    drive(direction, 50);
    direction = (direction + 45) % 360;
  }
}
```

## Robot interchange

One robot JSON file: `{ "format": "neon-robot-v1", "name": "Sample", "code": "int main(){ while(1){} }", "description": "Optional notes" }`. Name 1–18 characters; description up to 500. Only insert toy VM source code into `code`. Never put credentials or other private information in a shared program. No arbitrary JS, network or filesystem access is available.

Round-robin results JSON: `format: neon-tournament-v1`, `specVersion`, `mode`, `seedBase`, `instructionsPerTick`, `gameTicksLimit`, `programs`, ranked `totals`, and individual `games` with seed, starting slots, winning slot or null, tick, result reason, and game counters. `programs` includes full code; export selectively. Scores are generated locally, not an authoritative public leaderboard.

## Suggested prompt for an AI coding assistant

"Read this Neon League virtual game specification. Return a single valid program in the supported C-like toy language for a distinctive game character. Use only the documented built-ins, make it deterministic or seeded, and keep it within the limits. Do not use real-world devices or external APIs. Explain its style in two sentences. I will paste or import the program and run my own seeded matches; do not assume capabilities outside the game specification."
