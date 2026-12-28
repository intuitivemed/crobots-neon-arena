# CROBOTS Neon League

Vercel-hosted, local-browser fictional arena, derived from the private Neon Arena. Public game spec in `public/PROGRAMMING.md`, machine-readable rules in `public/game-spec.json`. Original simulator and bounded interpreter in `public/engine.js`; no untrusted program is executed by the backend. The backend compiles only to validate private saved robot source. User-created versions live in an account-scoped private Blob. A 256-bit server-generated bearer access key enables sign-in without emails or a password database. Secure 7-day signed HTTP-only session cookies. Keys are shown once, never stored plaintext server-side, and cannot be recovered. A lost key means lost access. Users may delete their workspace using the key, and export their code privately. No external AI API.

Vercel required environment: `BLOB_READ_WRITE_TOKEN` (private store) and `LEAGUE_SESSION_SECRET` (sensitive random signing key). Never commit either. The game tests run in the browser. No public leaderboard or server-side competition service is claimed. Test using `npm test`.

## Play and contribute

Play the hosted game at https://crobots-neon-league.vercel.app/.

Requires Node.js 24. Clone the source, run `npm ci`, `npm test`, and `npm run build`. The generated `public/` site can be served locally for guest play. Private workspace sign-in requires an independently configured Vercel deployment and private Blob store; do not reuse production credentials.

To propose changes, fork this repository, make a feature branch, test your changes, and open a pull request against `main`. Only the repository owner or explicitly authorized maintainers merge changes. Public access to the source is not permission to access player workspaces. Never commit keys, private programs, secrets, or production data.

## Custom lineups

Open **Settings** from the arena to customize a lineup of 2–1,000 virtual bots, or open the robot workshop. Enter any integer total to mix presets evenly, or set each program’s copy count independently. Add more copies of a preset at any time, including after clearing the lineup. Every copy is a separate virtual competitor with independent game state and a unique numbered display name within its program name. The seven-slot workshop includes Metronome, Pinwheel, and Cornerman as built-in presets alongside the original four. PeriZoom uses a steady 100% five-unit perimeter route with adaptive inward virtual board sectors. Cornerman uses a full-speed local corner loop and two overlapping 50-degree inward game scans covering the 90-degree corner quadrant. The custom arena defaults to six starters (Shark, Phantom, PeriZoom, Metronome, Pinwheel and Cornerman) and uses the overhead view at all sizes. SharpShooter remains selectable as an optional legacy preset. The rocket-style visual exhaust scales with the virtual drive percentage in both views; it does not alter the game rules. Toggle Names and Scans, turn arcade sound effects on/off, or select a robot in Follow to center the view. Fit board returns to the full arena. Crowded name badges are automatically moved or suppressed to keep models visible.

## Large-arena benchmark

Run `node benchmarks/scaling.mjs` using Node 24 to reproduce mixed-preset full matches and a 25-tick, all-alive scan-only stress workload. CPU-only timings exclude browser drawing and messaging. On the development cloud machine, 1,000 mixed competitors finished a seeded match in roughly 0.4 seconds of simulation, with early ticks averaging 38 ms (peak 135 ms). Sustained 1,000-competitor scan-only testing averaged about 124 ms/tick (95th percentile 160 ms). The normal playback interval is 72 ms, so the latter cannot sustain nominal 1× on this machine. This is not a performance guarantee on every device or arbitrary valid program. A Worker keeps the interface separate from simulation; the arena uses compact Canvas rendering rather than 1,000 detailed 3D models.

### Custom arena display
The main arena is overhead-only at every size, with premium Three.js models, studio-like metallic reflections, arena geometry and lighting on matches of up to 16 bots, plus automatic Canvas 2D fallback for larger matches or missing WebGL. The lightweight view is selectable in Settings. Both views retain illuminated hovering models, compact color-matched roster cards, live health and drive meters, bright impact bursts, progressive armor wear and smoke, and a game-event feed. Zoom/pan reveals detailed markers for dense lineups. The Large graphics toggle only changes rendering, not the game rules. Damage cosmetics read remaining integrity and hit/impact events; detailed effects are limited to small matches or focused bots for large matches.

### Unlimited movement (neon-1.4)
Movement is not penalized by fuel. A piece can request any throttle from 0 to 100 throughout a match; speed and turning limits are unchanged, and stopping still decelerates gradually. The legacy fuel() call and exported fuel field remain 100 for compatibility. The arena displays current drive power instead of a depleting fuel gauge. All seven stock programs now request 100% drive, while customized programs can choose any throttle. The fuel-related early-stalemate finish is no longer needed; a match ends with one survivor or at the existing 2,200-tick limit. Highest remaining integrity alone wins at the limit, with a draw if tied. Match exports identify the ruleset and finish reason.

The home page opens directly to a six-preset free-for-all. A fresh seed is selected at each new match by default; fixed seeds, lineup, display options, and the workshop are available behind Settings. The original workshop and its classic test arena are at [workshop.html](public/workshop.html).

### Code organization
- `public/bot-programs.js`: seven independent toy-language stock programs and exact saved-preset migration rules.
- `public/simulation.js`: renderer-independent virtual machine, match rules, and state transitions; takes any supplied lineup.
- `public/bot-catalog.js`: names, colors, and character descriptions for the UI, derived from the program catalog.
- `public/mass-worker.js`: worker adapter that runs the simulation; the arena UI consumes snapshots.
- `public/mass.js`, `public/app.js`, and presentation helpers: browser UI and game visualization.
- `public/engine.js`: compatibility facade retaining existing imports for local scripts.
Changing a stock program cannot directly change presentation or engine rules. The UI builds preset selectors from the catalog; custom saved program storage is separate.
