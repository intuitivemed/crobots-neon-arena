# CROBOTS Neon League

Vercel-hosted, local-browser fictional arena, derived from the private Neon Arena. Public game spec in `public/PROGRAMMING.md`, machine-readable rules in `public/game-spec.json`. Original simulator and bounded interpreter in `public/engine.js`; no untrusted program is executed by the backend. The backend compiles only to validate private saved robot source. User-created versions live in an account-scoped private Blob. A 256-bit server-generated bearer access key enables sign-in without emails or a password database. Secure 7-day signed HTTP-only session cookies. Keys are shown once, never stored plaintext server-side, and cannot be recovered. A lost key means lost access. Users may delete their workspace using the key, and export their code privately. No external AI API.

Vercel required environment: `BLOB_READ_WRITE_TOKEN` (private store) and `LEAGUE_SESSION_SECRET` (sensitive random signing key). Never commit either. The game tests run in the browser. No public leaderboard or server-side competition service is claimed. Test using `npm test`.

## Play and contribute

Play the hosted game at https://crobots-neon-league.vercel.app/.

Requires Node.js 24. Clone the source, run `npm ci`, `npm test`, and `npm run build`. The generated `public/` site can be served locally for guest play. Private workspace sign-in requires an independently configured Vercel deployment and private Blob store; do not reuse production credentials.

To propose changes, fork this repository, make a feature branch, test your changes, and open a pull request against `main`. Only the repository owner or explicitly authorized maintainers merge changes. Public access to the source is not permission to access player workspaces. Never commit keys, private programs, secrets, or production data.

## Custom lineups

Open **Settings** from the arena to customize a lineup of 2–1,000 virtual bots, or open the robot workshop. Enter any integer total to mix presets evenly, or set each program’s copy count independently. Add more copies of a preset at any time, including after clearing the lineup. Every copy is a separate virtual competitor with independent game state and a unique numbered display name within its program name. The seven-slot workshop includes Metronome, Pinwheel, and Cornerman as built-in presets alongside the original four. PeriZoom uses a steady 50% five-unit perimeter route with adaptive inward virtual board sectors. Cornerman uses a full-speed local corner loop and a 90-degree inward game scan. The custom arena defaults to one copy of each and uses the overhead view by default; optional classic 3D is available for small matches. The rocket-style visual exhaust scales with the virtual drive percentage in both views; it does not alter the game rules. Toggle Names and Scans, turn arcade sound effects on/off, or select a robot in Follow to center the view. Fit board returns to the full arena. Crowded name badges are automatically moved or suppressed to keep models visible.

## Large-arena benchmark

Run `node benchmarks/scaling.mjs` using Node 24 to reproduce mixed-preset full matches and a 25-tick, all-alive scan-only stress workload. CPU-only timings exclude browser drawing and messaging. On the development cloud machine, 1,000 mixed competitors finished a seeded match in roughly 0.4 seconds of simulation, with early ticks averaging 38 ms (peak 135 ms). Sustained 1,000-competitor scan-only testing averaged about 124 ms/tick (95th percentile 160 ms). The normal playback interval is 72 ms, so the latter cannot sustain nominal 1× on this machine. This is not a performance guarantee on every device or arbitrary valid program. A Worker keeps the interface separate from simulation; the arena uses compact Canvas rendering rather than 1,000 detailed 3D models.

### Custom arena display
Overhead is the default at every size; optional classic 3D is available for up to 32 virtual bots, with enlarged hovering models and integrity labels. Zoom/pan reveals detailed markers for dense lineups. The Large graphics toggle only changes rendering, not the game rules.

### Finite fuel (neon-1.3)
All fictional game pieces start with 100 fuel. Fuel never regenerates. Movement cost per world tick is linear in paid throttle fraction; when empty, a requested drive is capped at 5% without consuming fuel; a 0% request still stops movement gradually. The gauge and `fuel()` report remaining reserve. No other game action consumes fuel. If every remaining piece is empty and no integrity is lost for 100 ticks, the match ends early. At a stalemate or the 2,200-tick limit, highest remaining integrity wins; equal highest integrity is a draw regardless of game score. Match exports identify the ruleset and finish reason.

The home page opens directly to a seven-preset free-for-all. A fresh seed is selected at each new match by default; fixed seeds, lineup, view, and the workshop are available behind Settings. The original workshop and its classic test arena are at [workshop.html](public/workshop.html).

### Code organization
- `public/bot-programs.js`: seven independent toy-language stock programs and exact saved-preset migration rules.
- `public/simulation.js`: renderer-independent virtual machine, match rules, and state transitions; takes any supplied lineup.
- `public/bot-catalog.js`: names, colors, and character descriptions for the UI, derived from the program catalog.
- `public/mass-worker.js`: worker adapter that runs the simulation; the arena UI consumes snapshots.
- `public/mass.js`, `public/app.js`, and presentation helpers: browser UI and game visualization.
- `public/engine.js`: compatibility facade retaining existing imports for local scripts.
Changing a stock program cannot directly change presentation or engine rules. The UI builds preset selectors from the catalog; custom saved program storage is separate.
